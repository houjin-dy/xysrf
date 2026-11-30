const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createRequire } = require('node:module');
const { chromium } = createRequire(path.join(process.argv[2], 'package.json'))('playwright');
const core = require('./core.js');
require('./resources.js');
const resources = global.THEME_RESOURCES;
assert.equal(resources.length, 169);
assert.deepEqual(resources.reduce((out, r) => (out[r.format] = (out[r.format] || 0) + 1, out), {}), { '.9.png': 132, '.svg': 24, '.png': 12, '.mp4': 1 });
assert.ok(resources.every(r => !['色值', 'bool.xml', '.ini'].includes(r.format)));
assert.equal(core.timestampName(new Date('2026-11-30T07:30:45Z')), '20261130153045.zip');
assert.equal(core.inferMode('深色/drawable-xxhdpi/image.png'), 'night');
assert.equal(core.inferMode('drawable-night-xxhdpi/image.png'), 'night');
assert.equal(core.inferMode('drawable-xxhdpi/image.png'), 'light');
assert.equal(core.findMatches('键盘背景图.png', resources)[0].fileName, 'keyboard_background.png');
assert.equal(core.findMatches('keyboard_background.9.png', resources).length, 0);
assert.equal(core.inferDirectory('drawable-night-xxhdpi/bg_float_keyboard_top.9.png', resources.find(r => r.fileName === 'bg_float_keyboard_top.9.png')), 'drawable-night-xxhdpi');
assert.ok(resources.filter(r => /_key_t9_pressed\.9\.png$/.test(r.fileName)).every(r => r.size === 'W68*H52dp' || r.size === 'W59*H41dp'));

function entries(bytes) {
  const buffer = Buffer.from(bytes), result = new Map();
  for (let i = 0; i + 46 < buffer.length; i++) {
    if (buffer.readUInt32LE(i) !== 0x02014b50) continue;
    const length = buffer.readUInt16LE(i + 28), extra = buffer.readUInt16LE(i + 30), comment = buffer.readUInt16LE(i + 32);
    const name = buffer.toString('utf8', i + 46, i + 46 + length), local = buffer.readUInt32LE(i + 42);
    const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28), size = buffer.readUInt32LE(i + 24);
    result.set(name, buffer.subarray(start, start + size)); i += 45 + length + extra + comment;
  }
  return result;
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
    const errors = []; page.on('pageerror', error => errors.push(error.message)); page.on('dialog', dialog => dialog.accept());
    await page.goto(pathToFileURL(path.resolve(__dirname, 'index.html')).href);
    await page.waitForSelector('.resource-card');
    assert.match(await page.locator('#totalCount').innerText(), /169/);
    assert.equal(await page.locator('#moduleTabs button').count(), 19);
    assert.match(await page.locator('#moduleTabs').innerText(), /键盘区域-按键.*键盘背景/s);
    assert.equal(await page.locator('#moduleTabs').getByText('按键文字颜色').count(), 0);
    await page.locator('#moduleTabs button').filter({ hasText: '键盘背景' }).click();
    assert.equal(await page.locator('.resource-card').count(), 2);
    await page.locator('#moduleTabs button').filter({ hasText: '全部模块' }).click();
    assert.equal(await page.locator('#moduleTabs button[aria-current="page"]').count(), 1);
    assert.equal(await page.locator('input[type="color"]').count(), 0);
    const png = async (nine, shade = '#4268e8') => Buffer.from(await page.evaluate(({ nine, shade }) => {
      const c = document.createElement('canvas'); c.width = c.height = 20;
      const x = c.getContext('2d'); x.fillStyle = shade; x.fillRect(1, 1, 18, 18);
      if (nine) { x.fillStyle = '#000'; x.fillRect(7, 0, 5, 1); x.fillRect(0, 7, 1, 5); x.fillRect(1, 19, 18, 1); x.fillRect(19, 1, 1, 18); x.fillRect(19, 0, 1, 1); }
      return c.toDataURL().split(',')[1];
    }, { nine, shade }), 'base64');
    const plain = await png(false), nine = await png(true), other = await png(true, '#2abf9a'), third = await png(true, '#f08c2e');
    const upload = (name, buffer, type = 'image/png') => ({ name, mimeType: type, buffer });
    await page.locator('#batchFiles').setInputFiles([
      upload('btn_keyboard_key_normal_normal.9.png', nine),
      upload('键盘背景图.png', plain),
      upload('unknown.png', plain),
      upload('broken.9.png', plain),
    ]);
    await page.waitForFunction(() => document.querySelector('#pendingCount').textContent === '2' && document.querySelector('#assignedCount').textContent.includes('2'));
    assert.equal(await page.locator('#pendingCount').innerText(), '2');
    assert.equal(await page.locator('#exportZip').isDisabled(), false);
    await page.locator('#batchFiles').setInputFiles(upload('btn_keyboard_key_normal_normal.9.png', other));
    await page.waitForFunction(() => document.querySelector('#pendingCount').textContent === '3');
    assert.match(await page.locator('#pendingList').innerText(), /已有素材/);
    const darkInput = await page.evaluate(bytes => {
      const bin = Uint8Array.from(atob(bytes), c => c.charCodeAt(0));
      const file = new File([bin], 'keyboard_background.png', { type: '' });
      Object.defineProperty(file, 'webkitRelativePath', { value: 'drawable-night-xxhdpi/keyboard_background.png' });
      const transfer = new DataTransfer(); transfer.items.add(file);
      const input = document.querySelector('#folderFiles'); input.files = transfer.files; input.dispatchEvent(new Event('change', { bubbles: true }));
      return file.webkitRelativePath;
    }, plain.toString('base64'));
    assert.equal(darkInput, 'drawable-night-xxhdpi/keyboard_background.png');
    await page.waitForFunction(() => document.querySelector('#assignedCount').textContent.includes('3'));
    const uploadFolderFile = async (name, dir, bytes) => page.evaluate(({ name, dir, bytes }) => {
      const file = new File([Uint8Array.from(atob(bytes), c => c.charCodeAt(0))], name, { type: 'image/png' });
      Object.defineProperty(file, 'webkitRelativePath', { value: dir + '/' + name });
      const transfer = new DataTransfer(); transfer.items.add(file); const input = document.querySelector('#folderFiles'); input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }, { name, dir, bytes: bytes.toString('base64') });
    await uploadFolderFile('bg_float_keyboard_top.9.png', 'drawable-xhdpi', nine);
    await page.waitForFunction(() => document.querySelector('#assignedCount').textContent.includes('4'));
    await uploadFolderFile('bg_float_keyboard_top.9.png', 'drawable-xxhdpi', other);
    await page.waitForFunction(() => document.querySelector('#assignedCount').textContent.includes('5'));
    assert.equal(await page.locator('#pendingCount').innerText(), '3');
    // Ambiguous/conflicting files can be resolved, invalid files cannot enter the package.
    await page.locator('[data-pending="3"] [data-pending-assign]').click();
    await page.waitForFunction(() => document.querySelector('#pendingCount').textContent === '2');
    await page.locator('#search').fill('keyboard_background.png');
    const backgroundCard = page.locator('.resource-card').filter({ hasText: 'keyboard_background.png' }).first();
    assert.match(await backgroundCard.innerText(), /深色/);
    assert.equal(await backgroundCard.locator('img').count(), 2);
    await page.locator('#search').fill('');
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: path.resolve(__dirname, '..', 'xysrf-upload.png'), fullPage: true });
    const result = page.waitForEvent('download'); await page.locator('#exportZip').click();
    const download = await result; assert.match(download.suggestedFilename(), /^\d{14}\.zip$/);
    const archiveBytes = await fs.readFile(await download.path());
    await fs.writeFile(path.resolve(__dirname, '..', 'xysrf-test.zip'), archiveBytes);
    const zip = entries(archiveBytes);
    assert.equal(zip.size, 5);
    assert.deepEqual([...zip.keys()].sort(), [
      'drawable-xhdpi/bg_float_keyboard_top.9.png',
      'drawable-xhdpi/btn_keyboard_key_normal_normal.9.png',
      'drawable-xxhdpi/bg_float_keyboard_top.9.png',
      'drawable-xxhdpi/keyboard_background.png',
      'drawable-night-xxhdpi/keyboard_background.png',
    ].sort());
    assert.deepEqual(zip.get('drawable-xhdpi/bg_float_keyboard_top.9.png'), nine);
    assert.deepEqual(zip.get('drawable-xxhdpi/bg_float_keyboard_top.9.png'), other);
    assert.deepEqual(zip.get('drawable-night-xxhdpi/keyboard_background.png'), plain);
    assert.ok([...zip.keys()].every(name => !/colors\.xml|bools\.xml|\.ini$/.test(name)));
    await page.locator('#search').fill('bg_float_keyboard_top.9.png');
    const multiDir = page.locator('.resource-card').filter({ hasText: 'bg_float_keyboard_top.9.png' }).first();
    await multiDir.locator('[data-slot-directory]').first().selectOption('drawable-xhdpi');
    await multiDir.locator('[data-file-input]').first().setInputFiles(upload('custom.9.png', third));
    await page.waitForFunction(() => document.querySelector('#toast').textContent.includes('已分配到 1 个'));
    const next = page.waitForEvent('download'); await page.locator('#exportZip').click();
    const updated = entries(await fs.readFile(await (await next).path()));
    assert.deepEqual(updated.get('drawable-xhdpi/bg_float_keyboard_top.9.png'), third);
    assert.deepEqual(updated.get('drawable-xxhdpi/bg_float_keyboard_top.9.png'), other);
    assert.deepEqual(errors, []);
    console.log('PASS: 169 image/video resources, no color/bool/INI UI, batch matching, invalid markers, conflict review, per-density files, dark folders, preview, mobile, timestamp ZIP, original bytes');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
