(function (root) {
  'use strict';
  const imageFormats = new Set(['.png', '.9.png', '.svg']);
  function extension(name) {
    const lower = name.toLowerCase();
    if (lower.endsWith('.9.png')) return '.9.png';
    return lower.match(/\.[^.]+$/)?.[0] || '';
  }
  function stem(name) { return name.slice(0, name.length - extension(name).length); }
  function normalize(text) { return String(text).toLowerCase().replace(/[\s_\-—()（）/\\]+/g, ''); }
  function isNight(dir) { return /(?:^|[-/\\])night(?:$|[-/\\])|^(?:dark|深色|暗)$/i.test(dir); }
  function segments(path) { return String(path).replace(/\\/g, '/').split('/').filter(Boolean); }
  function inferMode(path, fallback = 'light') {
    const parents = segments(path).slice(0, -1);
    if (parents.some(isNight)) return 'night';
    for (const part of parents.slice().reverse()) {
      if (/^(?:drawable(?:-[a-z0-9-]+)?|raw|light|base|浅色|亮色)$/i.test(part)) return 'light';
    }
    return fallback;
  }
  function inferDirectory(path, resource) {
    const parents = segments(path).slice(0, -1);
    return resource.locations.find(dir => parents.some(part => part.toLowerCase() === dir.toLowerCase())) || null;
  }
  function findMatches(name, resources) {
    const format = extension(name), base = stem(name), candidates = resources.filter(r => r.format === format);
    const exact = candidates.filter(r => r.fileName.toLowerCase() === name.toLowerCase());
    if (exact.length) return exact;
    const normalizedBase = normalize(base);
    return candidates.filter(r => [r.name, r.category + r.name].some(alias => normalize(alias) === normalizedBase));
  }
  function timestampName(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(date);
    const get = type => parts.find(part => part.type === type).value;
    return ['year', 'month', 'day', 'hour', 'minute', 'second'].map(get).join('') + '.zip';
  }
  function inspectNine(pixels, width, height) {
    if (width < 3 || height < 3 || pixels[3]) throw new Error('点九图必须有完整 1px 标记边框，左上角透明');
    let count = 0;
    for (const [length, at] of [
      [width - 2, i => (i + 1) * 4],
      [height - 2, i => ((i + 1) * width) * 4],
    ]) for (let i = 0; i < length; i++) {
      const offset = at(i), alpha = pixels[offset + 3];
      if (alpha && (alpha !== 255 || pixels[offset] || pixels[offset + 1] || pixels[offset + 2])) throw new Error('点九拉伸标记只能是纯黑或透明');
      if (alpha) count++;
    }
    if (!count) throw new Error('未检测到点九拉伸标记');
  }
  async function inspectFile(file, format) {
    if (!imageFormats.has(format) && format !== '.mp4') throw new Error('只支持 PNG、点九 PNG、SVG 和 MP4');
    const actual = extension(file.name);
    if (actual !== format) throw new Error(`需要 ${format} 文件，当前是 ${actual || '未知格式'}`);
    if (file.size > 32 * 1024 * 1024) throw new Error('单个文件不能超过 32 MB');
    if (format === '.mp4' && file.size > 1024 * 1024) throw new Error('动态背景视频不能超过 1 MB');
    if (!file.size) throw new Error('文件是空的');
    const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    if (format === '.png' || format === '.9.png') {
      if (![137, 80, 78, 71, 13, 10, 26, 10].every((value, i) => head[i] === value)) throw new Error('文件内容不是 PNG');
    } else if (format === '.mp4' && String.fromCharCode(...head.slice(4, 8)) !== 'ftyp') throw new Error('文件内容不是 MP4');
    const url = imageFormats.has(format) ? URL.createObjectURL(file) : null;
    try {
      let width = null, height = null;
      if (format === '.svg') {
        const text = await file.text(), doc = new DOMParser().parseFromString(text, 'image/svg+xml');
        if (doc.querySelector('parsererror') || doc.documentElement.localName !== 'svg' || doc.documentElement.namespaceURI !== 'http://www.w3.org/2000/svg') throw new Error('SVG 文件内容无效');
        const svg = doc.documentElement;
        const dimension = key => /^\d+(?:\.\d+)?(?:px)?$/.test(svg.getAttribute(key) || '') ? Number.parseFloat(svg.getAttribute(key)) : null;
        width = dimension('width'); height = dimension('height');
        const viewBox = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
        if (viewBox.length === 4 && viewBox.every(Number.isFinite)) { width ||= viewBox[2]; height ||= viewBox[3]; }
      }
      if (format === '.png' || format === '.9.png') {
        const image = new Image(); image.src = url;
        try { await image.decode(); } catch { throw new Error('PNG 无法解码'); }
        width = image.naturalWidth; height = image.naturalHeight;
        if (format === '.9.png') {
          const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
          const ctx = canvas.getContext('2d', { willReadFrequently: true }); ctx.drawImage(image, 0, 0);
          inspectNine(ctx.getImageData(0, 0, width, height).data, width, height);
        }
      }
      return { file, url, width, height, kind: imageFormats.has(format) ? 'image' : 'video' };
    } catch (error) { if (url) URL.revokeObjectURL(url); throw error; }
  }
  const crcTable = Array.from({ length: 256 }, (_, value) => {
    for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    return value >>> 0;
  });
  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }
  async function zip(files, progress = () => {}) {
    if (!files.length) throw new Error('没有可导出的文件');
    if (files.length > 65535) throw new Error('文件数量超出 ZIP 上限');
    const names = new Set(), locals = [], centrals = [];
    let offset = 0, centralSize = 0;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!/^[a-z0-9-]+\/[a-zA-Z0-9_.-]+$/.test(file.path) || file.path.includes('..') || names.has(file.path)) throw new Error('导出路径无效或重名：' + file.path);
      names.add(file.path);
      const bytes = file.bytes || new Uint8Array(await file.file.arrayBuffer());
      if (offset + bytes.length > 512 * 1024 * 1024) throw new Error('资源包超过 512 MB，请分批导出');
      const name = new TextEncoder().encode(file.path), size = bytes.length, crc = crc32(bytes);
      const local = new Uint8Array(30 + name.length), lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x800, true);
      lv.setUint32(14, crc, true); lv.setUint32(18, size, true); lv.setUint32(22, size, true); lv.setUint16(26, name.length, true); local.set(name, 30);
      locals.push(local, bytes);
      const central = new Uint8Array(46 + name.length), cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x800, true);
      cv.setUint32(16, crc, true); cv.setUint32(20, size, true); cv.setUint32(24, size, true); cv.setUint16(28, name.length, true);
      cv.setUint32(42, offset, true); central.set(name, 46); centrals.push(central); centralSize += central.length; offset += local.length + size;
      progress(i + 1, files.length);
      if (i % 20 === 0) await new Promise(resolve => setTimeout(resolve, 0));
    }
    const end = new Uint8Array(22), ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true); ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true);
    return new Blob([...locals, ...centrals, end], { type: 'application/zip' });
  }
  root.ThemeCore = { extension, stem, normalize, isNight, inferMode, inferDirectory, findMatches, timestampName, inspectFile, zip };
  if (typeof module !== 'undefined') module.exports = root.ThemeCore;
})(globalThis);
