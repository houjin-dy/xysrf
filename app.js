(() => {
  'use strict';
  const C = ThemeCore, resources = THEME_RESOURCES;
  const $ = id => document.getElementById(id);
  const assignments = new Map(), pending = [], slotVersions = new Map();
  let nextPendingId = 1, busy = 0, toastTimer, page = 0, activeCategory = '';
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const modeName = mode => mode === 'night' ? '深色' : '浅色';
  const paths = (r, mode) => r.locations.filter(dir => C.isNight(dir) === (mode === 'night')).map(dir => dir + '/' + r.fileName);
  function notify(message) { $('toast').textContent = message; $('toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), 5000); }
  function referenced(asset) { return [...assignments.values()].includes(asset) || pending.some(item => item.asset === asset); }
  function release(asset) { if (asset?.url && !referenced(asset)) URL.revokeObjectURL(asset.url); }
  function setBusy(delta) { busy += delta; renderCounts(); $('batchStatus').textContent = busy ? '正在处理文件，请稍候…' : '准备就绪'; }
  function renderCounts() {
    $('totalCount').textContent = resources.length + ' 项';
    $('assignedCount').textContent = assignments.size + ' 个目标目录已分配';
    $('headerCount').textContent = assignments.size ? assignments.size + ' 个文件待打包' : '尚未分配素材';
    $('exportZip').disabled = !assignments.size || busy > 0;
    $('pendingCount').textContent = pending.length;
    $('pendingPanel').hidden = !pending.length;
  }
  function previewCell(r, mode, index) {
    const p = paths(r, mode), filled = p.map(path => assignments.get(path)).filter(Boolean), asset = filled[0];
    if (!p.length) return '';
    const details = filled.length ? `${filled.length} / ${p.length} 个目录已分配` : '尚未上传';
    const thumb = asset?.kind === 'image' ? `<img data-preview="${esc(p.find(path => assignments.get(path) === asset))}" src="${esc(asset.url)}" alt="查看素材">` : '';
    const directoryChoice = p.length > 1 ? `<select data-slot-directory="${index}:${mode}" aria-label="上传到具体目录"><option value="">所有${modeName(mode)}目录</option>${p.map(path => `<option value="${esc(path.slice(0, path.lastIndexOf('/')))}">${esc(path.slice(0, path.lastIndexOf('/')))}</option>`).join('')}</select>` : '';
    return `<div class="slot ${filled.length ? 'filled' : ''}"><div class="slot-title">${mode === 'night' ? '◐' : '☀'} ${modeName(mode)}</div><div class="slot-preview">${thumb}<div class="${filled.length ? 'slot-file' : 'slot-empty'}">${asset ? esc(asset.file.name) : '还没有素材'}<small>${esc(details)}${asset?.width ? ` · ${asset.width}×${asset.height}px` : ''}</small></div></div>${directoryChoice}<div class="slot-actions"><button data-upload="${index}:${mode}">${filled.length ? '更换 / 补全' : '上传素材'}</button>${filled.length ? `<button class="clear" data-clear="${index}:${mode}">取消分配</button>` : ''}</div><input type="file" data-file-input="${index}:${mode}" accept="${r.format === '.9.png' ? '.9.png' : r.format}"></div>`;
  }
  function renderCards() {
    const q = $('search').value.trim().toLowerCase(), category = activeCategory, status = $('filterStatus').value;
    const shown = resources.map((r, i) => ({ r, i })).filter(({ r }) => {
      if (category && category !== r.category) return false;
      if (q && ![r.name, r.fileName, r.category, ...r.locations].join(' ').toLowerCase().includes(q)) return false;
      const used = r.locations.some(dir => assignments.has(dir + '/' + r.fileName));
      return status === 'assigned' ? used : status === 'empty' ? !used : true;
    });
    $('noResults').hidden = !!shown.length;
    const pages = Math.max(1, Math.ceil(shown.length / 24)); page = Math.max(0, Math.min(page, pages - 1));
    $('resourceList').innerHTML = shown.slice(page * 24, (page + 1) * 24).map(({ r, i }) => `<article class="resource-card"><div class="category">${esc(r.category)}${r.required ? '' : ' · 可选'}</div><h3>${esc(r.name)}</h3><div class="filename"><code>${esc(r.fileName)}</code><button data-copy="${i}" aria-label="复制规范文件名">复制</button></div><div class="meta">${esc(r.locations.join(' · '))}${r.size ? ` · ${esc(r.size)}` : ''}${r.note ? `<br>${esc(r.note)}` : ''}</div><div class="slots">${previewCell(r, 'light', i)}${previewCell(r, 'night', i)}</div></article>`).join('');
    $('pager').hidden = !shown.length; $('pageCount').textContent = `筛选到 ${shown.length} 项`;
    $('pageNumber').textContent = `${page + 1} / ${pages}`;
    $('prevPage').disabled = page === 0; $('nextPage').disabled = page + 1 >= pages;
    renderCounts();
  }
  function renderPending() {
    $('pendingList').innerHTML = pending.map(item => {
      const ext = C.extension(item.name), options = resources.map((r, i) => ({ r, i })).filter(({ r }) => r.format === ext);
      const resourceSelect = item.asset ? `<select data-pending-resource="${item.id}" aria-label="选择用途"><option value="">选择资源用途…</option>${options.map(({ r, i }) => `<option value="${i}" ${item.resourceIndex === i ? 'selected' : ''}>${esc(r.category + ' / ' + r.name + ' / ' + r.fileName)}</option>`).join('')}</select>` : '';
      const chosen = resources[item.resourceIndex], mode = item.mode || 'light';
      const dirs = chosen ? chosen.locations.filter(dir => C.isNight(dir) === (mode === 'night')) : [];
      const dirSelect = chosen && dirs.length ? `<select data-pending-dir="${item.id}" aria-label="选择目录"><option value="">该模式所有目录</option>${dirs.map(dir => `<option value="${esc(dir)}" ${item.dir === dir ? 'selected' : ''}>${esc(dir)}</option>`).join('')}</select>` : '';
      return `<div class="pending-item" data-pending="${item.id}"><div><div class="pending-name">${esc(item.name)}</div><div class="pending-reason">${esc(item.reason)}</div></div><div class="pending-controls">${resourceSelect}${item.asset ? `<select data-pending-mode="${item.id}" aria-label="选择深浅色"><option value="light" ${mode === 'light' ? 'selected' : ''}>浅色</option><option value="night" ${mode === 'night' ? 'selected' : ''}>深色</option></select>${dirSelect}` : ''}</div><div class="pending-controls">${item.asset && dirs.length ? `<button data-pending-assign="${item.id}" class="primary">分配</button>` : ''}<button data-pending-remove="${item.id}">移除</button></div></div>`;
    }).join('');
    renderCounts();
  }
  function render() { renderCards(); renderPending(); }
  function assign(asset, r, mode, dir = null, replace = false) {
    const targets = dir ? [dir + '/' + r.fileName] : paths(r, mode);
    if (!targets.length || targets.some(path => !r.locations.includes(path.slice(0, path.lastIndexOf('/'))))) return { error: '所选目录不属于该资源' };
    const occupied = targets.filter(path => assignments.has(path) && assignments.get(path) !== asset);
    if (occupied.length && !replace) return { error: occupied.length + ' 个目标目录已有素材' };
    const old = occupied.map(path => assignments.get(path));
    targets.forEach(path => assignments.set(path, asset));
    old.forEach(release);
    return { count: targets.length, replaced: occupied.length };
  }
  function removePending(id) {
    const i = pending.findIndex(item => item.id === id); if (i < 0) return;
    const [item] = pending.splice(i, 1); release(item.asset); renderPending();
  }
  function pathDirectory(path) {
    return String(path).replace(/\\/g, '/').split('/').slice(0, -1).find(part => /^(?:drawable(?:-[a-z0-9-]+)?|raw(?:-night)?)$/i.test(part)) || null;
  }
  async function inspect(file, format) { return C.inspectFile(file, format); }
  async function addBatch(files) {
    if (busy) { notify('请等待当前处理结束'); return; }
    if (!files.length) return;
    setBusy(1); let matched = 0, unresolved = 0;
    try {
      for (let i = 0; i < files.length; i++) {
        const { file, path } = files[i], ext = C.extension(file.name), candidates = C.findMatches(file.name, resources), mode = C.inferMode(path, $('defaultMode').value);
        if (!['.png', '.9.png', '.svg', '.mp4'].includes(ext)) {
          pending.push({ id: nextPendingId++, name: file.name, reason: '格式不在图片 / 视频资源范围', mode, resourceIndex: -1 }); unresolved++; continue;
        }
        let asset;
        try { asset = await inspect(file, ext); }
        catch (error) { pending.push({ id: nextPendingId++, name: file.name, reason: error.message, mode, resourceIndex: -1 }); unresolved++; continue; }
        const r = candidates.length === 1 ? candidates[0] : null;
        const knownDir = pathDirectory(path), exactDir = r ? C.inferDirectory(path, r) : null;
        let problem = candidates.length > 1 ? '名称对应多个资源，请选择用途' : !r ? '未识别用途，请选择资源' : knownDir && !exactDir ? '文件夹目录与该资源规范不一致' : exactDir && C.isNight(exactDir) !== (mode === 'night') ? '文件夹的深浅色标记与规范目录冲突' : '';
        if (!problem) {
          const result = assign(asset, r, mode, exactDir);
          if (result.error) problem = result.error;
          else matched += result.count;
        }
        if (problem) {
          pending.push({ id: nextPendingId++, name: file.name, reason: problem, asset, mode,
            resourceIndex: r ? resources.indexOf(r) : -1, dir: exactDir, path }); unresolved++;
        }
        if (i % 10 === 0) { $('batchStatus').textContent = `正在检查 ${i + 1} / ${files.length}`; await new Promise(resolve => setTimeout(resolve, 0)); }
      }
      render(); notify(`已处理 ${files.length} 份素材，分配到 ${matched} 个目录；${unresolved} 份待确认`);
    } finally { setBusy(-1); render(); }
  }
  async function addSingle(file, r, mode, dir) {
    if (busy) { notify('请等待当前处理结束'); return; }
    const key = r.fileName + ':' + mode, version = (slotVersions.get(key) || 0) + 1; slotVersions.set(key, version);
    setBusy(1);
    try {
      const asset = await inspect(file, r.format);
      if (slotVersions.get(key) !== version) { release(asset); return; }
      const targetPaths = dir ? [dir + '/' + r.fileName] : paths(r, mode);
      const occupied = targetPaths.some(path => assignments.has(path));
      if (occupied && !confirm(`将更换“${r.name}”的${modeName(mode)}素材，继续吗？`)) { release(asset); return; }
      const result = assign(asset, r, mode, dir, true);
      if (result.error) { release(asset); throw new Error(result.error); }
      render(); notify(`已分配到 ${result.count} 个${modeName(mode)}目录`);
    } catch (error) { notify('文件未加入：' + error.message); }
    finally { setBusy(-1); }
  }
  function clearSlot(r, mode) {
    const key = r.fileName + ':' + mode; slotVersions.set(key, (slotVersions.get(key) || 0) + 1);
    const old = paths(r, mode).map(path => assignments.get(path)); paths(r, mode).forEach(path => assignments.delete(path)); old.forEach(release);
    render(); notify('已取消' + modeName(mode) + '素材');
  }
  function showPreview(path) {
    const asset = assignments.get(path); if (!asset?.url) return;
    $('previewTitle').textContent = asset.file.name;
    $('previewBody').replaceChildren(); const img = document.createElement('img'); img.src = asset.url; img.alt = asset.file.name;
    $('previewBody').appendChild(img); $('previewDialog').showModal();
  }
  async function collectEntries(items) {
    const files = [];
    async function walk(entry, prefix) {
      if (entry.isFile) {
        const file = await new Promise((resolve, reject) => entry.file(resolve, reject));
        files.push({ file, path: prefix + file.name }); return;
      }
      if (entry.isDirectory) {
        const reader = entry.createReader(); let batch;
        do { batch = await new Promise((resolve, reject) => reader.readEntries(resolve, reject)); for (const child of batch) await walk(child, prefix + entry.name + '/'); } while (batch.length);
      }
    }
    const entries = Array.from(items || []).map(item => item.webkitGetAsEntry?.()).filter(Boolean);
    for (const entry of entries) await walk(entry, '');
    return files;
  }
  function fromInput(files) { return Array.from(files).map(file => ({ file, path: file.webkitRelativePath || file.name })); }
  const categories = [...new Set(resources.map(r => r.category))];
  $('moduleTabs').innerHTML = [{ category: '', count: resources.length }, ...categories.map(category => ({ category, count: resources.filter(r => r.category === category).length }))]
    .map(({ category, count }) => `<button type="button" data-category="${esc(category)}" aria-current="${category ? 'false' : 'page'}">${esc(category || '全部模块')} <span>${count}</span></button>`).join('');
  $('moduleTabs').onclick = event => {
    const tab = event.target.closest('[data-category]'); if (!tab) return;
    activeCategory = tab.dataset.category; page = 0;
    $('moduleTabs').querySelectorAll('[data-category]').forEach(button => button.setAttribute('aria-current', button === tab ? 'page' : 'false'));
    renderCards(); document.querySelector('.catalog').scrollIntoView({ block: 'start' });
  };
  $('pickFiles').onclick = () => $('batchFiles').click(); $('pickFolder').onclick = () => $('folderFiles').click();
  $('dropzone').onclick = () => $('batchFiles').click();
  $('dropzone').onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); $('batchFiles').click(); } };
  for (const id of ['batchFiles', 'folderFiles']) $(id).onchange = event => { const files = fromInput(event.target.files); event.target.value = ''; addBatch(files); };
  window.addEventListener('dragover', event => { event.preventDefault(); $('dropzone').classList.add('drag-over'); });
  window.addEventListener('dragleave', event => { if (!event.relatedTarget) $('dropzone').classList.remove('drag-over'); });
  window.addEventListener('drop', async event => {
    event.preventDefault(); $('dropzone').classList.remove('drag-over');
    try { const files = await collectEntries(event.dataTransfer.items); await addBatch(files.length ? files : fromInput(event.dataTransfer.files)); }
    catch (error) { notify('无法读取拖入的文件夹：' + error.message); }
  });
  ['search', 'filterStatus'].forEach(id => $(id).addEventListener(id === 'search' ? 'input' : 'change', () => { page = 0; renderCards(); }));
  $('prevPage').onclick = () => { page--; renderCards(); $('pager').scrollIntoView({ block: 'nearest' }); };
  $('nextPage').onclick = () => { page++; renderCards(); document.querySelector('.catalog').scrollIntoView({ block: 'start' }); };
  $('resourceList').onclick = async event => {
    const copy = event.target.closest('[data-copy]');
    if (copy) {
      const name = resources[Number(copy.dataset.copy)].fileName;
      try { await navigator.clipboard.writeText(name); notify('已复制：' + name); }
      catch { prompt('复制规范文件名：', name); }
      return;
    }
    const preview = event.target.closest('[data-preview]'); if (preview) { showPreview(preview.dataset.preview); return; }
    const upload = event.target.closest('[data-upload]'); if (upload) {
      const card = upload.closest('.resource-card'), input = card.querySelector('[data-file-input="' + upload.dataset.upload + '"]'); input?.click(); return;
    }
    const clear = event.target.closest('[data-clear]'); if (clear) {
      const [i, mode] = clear.dataset.clear.split(':'); clearSlot(resources[Number(i)], mode);
    }
  };
  $('resourceList').onchange = event => {
    const input = event.target.closest('[data-file-input]'); if (!input) return;
    const file = input.files[0]; input.value = ''; if (!file) return;
    const [i, mode] = input.dataset.fileInput.split(':');
    const dir = input.closest('.slot').querySelector('[data-slot-directory]')?.value || null;
    addSingle(file, resources[Number(i)], mode, dir);
  };
  $('pendingList').onchange = event => {
    const row = event.target.closest('[data-pending]'); if (!row) return;
    const item = pending.find(entry => entry.id === Number(row.dataset.pending)); if (!item) return;
    if (event.target.dataset.pendingResource) item.resourceIndex = event.target.value === '' ? -1 : Number(event.target.value);
    if (event.target.dataset.pendingMode) item.mode = event.target.value;
    if (event.target.dataset.pendingDir) item.dir = event.target.value || null;
    if (event.target.dataset.pendingResource || event.target.dataset.pendingMode) item.dir = null;
    renderPending();
  };
  $('pendingList').onclick = event => {
    const remove = event.target.closest('[data-pending-remove]'); if (remove) { removePending(Number(remove.dataset.pendingRemove)); return; }
    const button = event.target.closest('[data-pending-assign]'); if (!button) return;
    const item = pending.find(entry => entry.id === Number(button.dataset.pendingAssign)); if (!item?.asset) return;
    const r = resources[item.resourceIndex]; if (!r) { notify('先选择资源用途'); return; }
    if (r.format !== C.extension(item.name)) { notify('文件格式与资源要求不符'); return; }
    const targets = item.dir ? [item.dir + '/' + r.fileName] : paths(r, item.mode);
    const occupied = targets.filter(path => assignments.has(path));
    if (occupied.length && !confirm(`将替换 ${occupied.length} 个已占用目录中的素材，继续吗？`)) return;
    const result = assign(item.asset, r, item.mode, item.dir, true);
    if (result.error) { notify(result.error); return; }
    removePending(item.id); render(); notify(`已分配 ${result.count} 个目录`);
  };
  $('clearPending').onclick = () => {
    if (busy || !pending.length || !confirm('清空所有待分配文件？')) return;
    const old = pending.splice(0); old.forEach(item => release(item.asset)); renderPending();
  };
  $('clearAll').onclick = () => {
    if (busy || !(assignments.size || pending.length) || !confirm('清空全部已分配和待分配素材？原文件不会改变。')) return;
    const old = new Set([...assignments.values(), ...pending.map(item => item.asset)]);
    assignments.clear(); pending.length = 0; old.forEach(release); slotVersions.clear(); render(); notify('已清空全部素材');
  };
  $('closePreview').onclick = () => $('previewDialog').close();
  $('exportZip').onclick = async () => {
    if (busy || !assignments.size) return;
    setBusy(1); const button = $('exportZip'), old = button.textContent;
    try {
      const files = [...assignments].sort(([a], [b]) => a.localeCompare(b)).map(([path, asset]) => ({ path, file: asset.file }));
      const archive = await C.zip(files, (done, total) => { button.textContent = `打包 ${done} / ${total}`; });
      const url = URL.createObjectURL(archive), link = document.createElement('a'); link.href = url; link.download = C.timestampName(); link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000); notify(`已导出 ${files.length} 个文件`);
    } catch (error) { notify('导出失败：' + error.message); }
    finally { button.textContent = old; setBusy(-1); }
  };
  window.addEventListener('beforeunload', event => { if (assignments.size || pending.length) { event.preventDefault(); event.returnValue = ''; } });
  render();
})();
