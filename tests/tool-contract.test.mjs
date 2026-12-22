import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer as createNetServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve, extname } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { after, before, describe, test } from 'node:test';
import vm from 'node:vm';

const root = resolve(import.meta.dirname, '..');
const pages = [
  'public/links/tools/calculators/honor-of-kings-arcana-calculator.html',
  'public/links/tools/developer/code-structure-exporter.html',
  'public/links/tools/developer/random-identity-generator.html',
  'public/links/tools/editors/mermaid-editor.html',
  'public/links/tools/editors/svg-trace-studio.html',
  'public/links/tools/editors/svg-workflow-editor.html',
  'public/links/tools/renderers/quick-render.html'
];
const firefoxBin = process.env.FIREFOX_BIN || 'firefox';
const hasFirefox = spawnSync(firefoxBin, ['--version'], { stdio: 'ignore' }).status === 0;

function bestAllocation(redMoon, otherRed, beastMark, otherCrit, infinite = false) {
  const rules = {
    slots: 10, damage: 100, baseEffect: 1.85, maxEffect: 2.35,
    maxRate: 1, infinityRate: 0.2, infinityEffect: 0.2,
    redRate: 0.005, blueRate: 0.005, originRate: 0.016,
    doubleRate: 0.007, doubleEffect: 0.036
  };
  const remaining = rules.slots - redMoon - otherRed;
  let best;
  for (let wuShuang = 0; wuShuang <= remaining; wuShuang += 1) {
    const huoYuan = remaining - wuShuang;
    const rate = redMoon * rules.redRate + beastMark * rules.blueRate + otherCrit / 100 +
      wuShuang * rules.doubleRate + huoYuan * rules.originRate + (infinite ? rules.infinityRate : 0);
    const effect = Math.min(rules.baseEffect + wuShuang * rules.doubleEffect +
      (infinite ? rules.infinityEffect + rate / 2 : 0), rules.maxEffect);
    const probability = Math.min(Math.max(rate, 0), rules.maxRate);
    const damage = rules.damage * (1 - probability + probability * effect);
    if (!best || damage > best.damage) best = { wuShuang, huoYuan, rate, effect, damage };
  }
  return best;
}

test('all seven pages have syntactically valid inline scripts', () => {
  for (const page of pages) {
    const html = readFileSync(resolve(root, page), 'utf8');
    const scripts = [...html.matchAll(/<script\b(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script\s*>/gi)];
    assert.ok(scripts.length, `${page} should contain an inline script`);
    for (const [index, match] of scripts.entries()) {
      assert.doesNotThrow(() => new vm.Script(match[1], { filename: `${page}#script-${index + 1}` }));
    }
  }
});

describe('browser feature contracts', { skip: !hasFirefox && 'Firefox is required for browser feature tests; set FIREFOX_BIN to its executable.' }, () => {
  let httpServer;
  let bidiSocket;
  let firefox;
  let profile;
  let context;
  let baseUrl;
  let commandId = 0;
  let pending = new Map();
  const browserStubs = `
    <script>
      window.DOMPurify ||= { sanitize: value => value };
      window.mermaid ||= {
        initialize() {},
        async render(_id, source) {
          return { svg: '<svg xmlns="http://www.w3.org/2000/svg"><text>' + source.length + '</text></svg>' };
        }
      };
      window.diff_match_patch ||= class {
        diff_main(left, right) { return [[0, left], [1, right]]; }
        diff_cleanupSemantic() {}
      };
      window.marked ||= {
        parse(value) {
          const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
          return value.split(/\\r?\\n/).map(line => line.startsWith('# ')
            ? '<h1>' + escape(line.slice(2)) + '</h1>'
            : line ? '<p>' + escape(line) + '</p>' : '').join('');
        }
      };
      window.Papa ||= {
        parse(url, options) {
          fetch(url).then(response => {
            if (!response.ok) throw new Error('fixture request failed: ' + response.status);
            return response.text();
          }).then(text => {
            const [headerLine, ...lines] = text.trim().split(/\\r?\\n/);
            const fields = headerLine.split(',');
            const data = lines.map(line => Object.fromEntries(line.split(',').map((value, index) => [fields[index], value])));
            options.chunk({ data, errors: [], meta: { fields } });
            options.complete();
          }).catch(options.error);
          return {};
        }
      };
    </script>`;

  before(async () => {
    httpServer = createServer((request, response) => {
      const url = new URL(request.url, 'http://localhost');
      if (url.pathname === '/fixtures/sample.csv') {
        const records = ['id,value'];
        for (let index = 1; index <= 205; index += 1) records.push(`${index},row-${index}`);
        response.writeHead(200, { 'content-type': 'text/csv; charset=utf-8' });
        response.end(records.join('\n'));
        return;
      }
      if (url.pathname === '/fixtures/sample.md') {
        response.writeHead(200, { 'content-type': 'text/markdown; charset=utf-8' });
        response.end('# Fixture\n\nPlain text stays readable.');
        return;
      }
      const filePath = resolve(root, `.${decodeURIComponent(url.pathname)}`);
      if (!filePath.startsWith(root + '/') || !extname(filePath)) {
        response.writeHead(404).end();
        return;
      }
      readFile(filePath, 'utf8', (error, html) => {
        if (error) {
          response.writeHead(404).end();
          return;
        }
        const needsStubs = /(?:mermaid-editor|svg-workflow-editor|quick-render)\.html$/.test(filePath);
        const body = needsStubs
          ? html.replace(/<script\b[^>]*\bsrc\s*=\s*["'][^"']+["'][^>]*>\s*<\/script\s*>/gi, '')
            .replace('</head>', `${browserStubs}</head>`)
          : html;
        response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        response.end(body);
      });
    });
    await new Promise((resolveListen, reject) => {
      httpServer.once('error', reject);
      httpServer.listen(0, '127.0.0.1', resolveListen);
    });
    baseUrl = `http://127.0.0.1:${httpServer.address().port}`;

    const portServer = createNetServer();
    await new Promise(resolveListen => portServer.listen(0, '127.0.0.1', resolveListen));
    const remotePort = portServer.address().port;
    await new Promise(resolveClose => portServer.close(resolveClose));
    profile = mkdtempSync(join(tmpdir(), 'nav-tool-feature-tests-'));
    firefox = spawn(firefoxBin, [
      '--headless', '--no-remote', '--profile', profile,
      '--remote-debugging-port', String(remotePort), 'about:blank'
    ], { stdio: ['ignore', 'ignore', 'pipe'] });
    let startupOutput = '';
    firefox.stderr.on('data', chunk => startupOutput += chunk);
    let ready = false;
    for (let attempt = 0; attempt < 80; attempt += 1) {
      if (firefox.exitCode !== null) throw new Error(`Firefox exited during startup:\n${startupOutput}`);
      try {
        await fetch(`http://127.0.0.1:${remotePort}/`);
        ready = true;
        break;
      } catch {
        await delay(250);
      }
    }
    assert.ok(ready, `Firefox remote agent did not start:\n${startupOutput}`);

    bidiSocket = new WebSocket(`ws://127.0.0.1:${remotePort}/session`);
    await new Promise((resolveOpen, reject) => {
      bidiSocket.addEventListener('open', resolveOpen, { once: true });
      bidiSocket.addEventListener('error', () => reject(new Error(`Unable to connect to Firefox BiDi:\n${startupOutput}`)), { once: true });
    });
    bidiSocket.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      const current = pending.get(message.id);
      if (!current) return;
      pending.delete(message.id);
      clearTimeout(current.timer);
      if (message.type === 'error') current.reject(new Error(`${message.error}: ${message.message}`));
      else current.resolve(message.result);
    });
    await command('session.new', { capabilities: { alwaysMatch: {} } });
    context = (await command('browsingContext.create', { type: 'tab' })).context;
  }, { timeout: 30_000 });

  after(async () => {
    try { if (context) await command('browsingContext.close', { context }); } catch {}
    try { bidiSocket?.close(); } catch {}
    if (firefox && firefox.exitCode === null) {
      firefox.kill('SIGTERM');
      await Promise.race([
        new Promise(resolveExit => firefox.once('exit', resolveExit)),
        delay(3000).then(() => firefox.kill('SIGKILL'))
      ]);
    }
    if (httpServer) await new Promise(resolveClose => httpServer.close(resolveClose));
    if (profile) rmSync(profile, { recursive: true, force: true });
  });

  function command(method, params = {}) {
    return new Promise((resolveCommand, rejectCommand) => {
      const id = ++commandId;
      const timer = setTimeout(() => {
        pending.delete(id);
        rejectCommand(new Error(`Firefox BiDi command timed out: ${method}`));
      }, 15_000);
      pending.set(id, { resolve: resolveCommand, reject: rejectCommand, timer });
      bidiSocket.send(JSON.stringify({ id, method, params }));
    });
  }

  async function open(path, query = '') {
    const separator = query ? `?${query}` : '';
    await command('browsingContext.navigate', {
      context, url: `${baseUrl}/${path}${separator}`, wait: 'complete'
    });
  }

  async function evaluate(expression) {
    const result = await command('script.evaluate', {
      expression, target: { context }, awaitPromise: true, resultOwnership: 'none'
    });
    if (result.type === 'exception') {
      throw new Error(result.exceptionDetails.text || 'Browser evaluation failed');
    }
    return result.result.type === 'undefined' ? undefined : result.result.value;
  }

  async function waitFor(expression, timeout = 5000) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      if (await evaluate(expression)) return;
      await delay(50);
    }
    assert.fail(`Timed out waiting for browser condition: ${expression}`);
  }

  test('calculator keeps defaults, bounded inputs, invalid-state feedback, and exact damage results', async () => {
    await open(pages[0]);
    const initial = JSON.parse(await evaluate(`(() => {
      const cards = document.querySelectorAll('.result');
      return JSON.stringify({
        red: document.getElementById('redMoon').value,
        gear: document.getElementById('otherCrit').value,
        normal: cards[0].querySelector('.damage strong').textContent,
        normalWu: cards[0].querySelector('.build b').textContent,
        infinity: cards[1].querySelector('.damage strong').textContent
      });
    })()`));
    assert.equal(initial.red, '3');
    assert.equal(initial.gear, '20');
    const expectedNormal = bestAllocation(3, 0, 0, 20);
    const expectedInfinity = bestAllocation(3, 0, 0, 20, true);
    assert.equal(initial.normal, expectedNormal.damage.toFixed(2));
    assert.equal(initial.normalWu, String(expectedNormal.wuShuang));
    assert.equal(initial.infinity, expectedInfinity.damage.toFixed(2));

    await evaluate(`(() => {
      const red = document.getElementById('redMoon');
      const other = document.getElementById('otherRed');
      red.value = '6'; other.value = '5';
      red.dispatchEvent(new Event('input', { bubbles: true }));
      other.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    const invalid = JSON.parse(await evaluate(`JSON.stringify({
      redMax: document.getElementById('redMoon').max,
      otherMax: document.getElementById('otherRed').max,
      result: document.getElementById('results').textContent,
      status: document.getElementById('status').textContent,
      visible: !document.getElementById('status').hidden
    })`));
    assert.equal(invalid.redMax, '10');
    assert.equal(invalid.otherMax, '10');
    assert.match(invalid.result, /暂无结果/);
    assert.match(invalid.status, /红色铭文槽位超限/);
    assert.equal(invalid.visible, true);

    await evaluate(`(() => {
      const red = document.getElementById('redMoon');
      const other = document.getElementById('otherRed');
      red.value = '6'; other.value = '4';
      other.dispatchEvent(new Event('input', { bubbles: true }));
      const gear = document.getElementById('otherCrit');
      gear.value = '100';
      gear.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    const caps = await evaluate(`document.getElementById('status').textContent`);
    assert.match(caps, /普通出装暴击率已达上限/);
    assert.match(caps, /无尽方案暴击率已达上限/);
    assert.match(caps, /无尽方案暴击效果已达上限/);
  });

  test('project exporter retains nested directory selection and Markdown contents', async () => {
    await open(pages[1]);
    await evaluate(`(() => {
      const files = [
        new File(['alpha\\r\\nbeta'], 'a.txt'),
        new File(['# notes'], 'README.md')
      ];
      Object.defineProperty(files[0], 'webkitRelativePath', { value: 'sample/src/a.txt' });
      Object.defineProperty(files[1], 'webkitRelativePath', { value: 'sample/src/nested/README.md' });
      const transfer = new DataTransfer();
      for (const file of files) transfer.items.add(file);
      const input = document.getElementById('folderInput');
      Object.defineProperty(input, 'files', { configurable: true, value: transfer.files });
      input.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    assert.equal(await evaluate(`document.getElementById('selectedCount').textContent`), '2');
    const selection = await evaluate(`(() => {
      const tree = document.querySelector('#tree ul');
      const directory = [...tree.querySelectorAll('input[type="checkbox"]')].find(input => input.getAttribute('aria-label') === '选择目录 nested');
      directory.checked = false;
      directory.dispatchEvent(new Event('change', { bubbles: true }));
      return JSON.stringify({
        sameTree: tree === document.querySelector('#tree ul'),
        selected: document.getElementById('selectedCount').textContent,
        parentIndeterminate: tree.querySelector('input[type="checkbox"]').indeterminate
      });
    })()`);
    assert.deepEqual(JSON.parse(selection), { sameTree: true, selected: '1', parentIndeterminate: true });
    const fileSelection = await evaluate(`(() => {
      const tree = document.querySelector('#tree ul');
      const file = [...tree.querySelectorAll('input[type="checkbox"]')].find(input => input.getAttribute('aria-label') === '选择文件 a.txt');
      file.checked = false;
      file.dispatchEvent(new Event('change', { bubbles: true }));
      return JSON.stringify({
        sameTree: tree === document.querySelector('#tree ul'),
        selected: document.getElementById('selectedCount').textContent,
        rootIndeterminate: [...tree.querySelectorAll('input[type="checkbox"]')].find(input => input.getAttribute('aria-label') === '选择目录 src').indeterminate,
        directoryIndeterminate: [...tree.querySelectorAll('input[type="checkbox"]')].find(input => input.getAttribute('aria-label') === '选择目录 nested').indeterminate
      });
    })()`);
    assert.deepEqual(JSON.parse(fileSelection), { sameTree: true, selected: '0', rootIndeterminate: false, directoryIndeterminate: false });
    await evaluate(`document.getElementById('selectAllBtn').click(); document.getElementById('generateBtn').click()`);
    await waitFor(`document.getElementById('outputText').value.includes('alpha\\n    beta')`);
    const output = await evaluate(`document.getElementById('outputText').value`);
    assert.match(output, /## Directory Structure/);
    assert.match(output, /sample[\s\S]*src[\s\S]*a\.txt/);
    assert.match(output, /# notes/);
    const helpers = JSON.parse(await evaluate(`JSON.stringify({
      path: normalizePath('\\\\src//a\\\\'),
      order: comparePaths('a/b', 'a') > 0 && comparePaths('a/z', 'a/b') > 0,
      name: safeFileName(' My / file?.md '),
      size: formatBytes(1024)
    })`));
    assert.deepEqual(helpers, { path: 'src/a', order: true, name: 'my-file-.md', size: '1.00 KiB' });
    const skipped = JSON.parse(await evaluate(`(async () => JSON.stringify([
      await readRecordForExport({ size: 2 * 1024 * 1024 + 1, readText: async () => '' }),
      await readRecordForExport({ size: 1, readText: async () => '\\u0000binary' })
    ]))()`));
    assert.match(skipped[0].reason, /larger than 2\.00 MiB/);
    assert.equal(skipped[1].reason, 'binary or non-text content detected');
  });

  test('fictional identity records keep output shape, checksum, and count limits', async () => {
    await open(pages[2]);
    const fields = JSON.parse(await evaluate(`(() => {
      generateRecords(1);
      return JSON.stringify(state.records[0]);
    })()`));
    assert.deepEqual(Object.keys(fields), ['id', 'name', 'mobile', 'idNo', 'bankAccount']);
    assert.equal(fields.id, 1);
    assert.match(fields.name, /^[\u4e00-\u9fff]{3,5}$/);
    assert.match(fields.mobile, /^1\d{10}$/);
    assert.match(fields.bankAccount, /^622202\d{13}$/);
    assert.match(fields.idNo, /^210102\d{11}[\dX]$/);
    const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
    const digits = fields.idNo.slice(0, 17);
    const checksum = '10X98765432';
    const remainder = [...digits].reduce((sum, digit, index) => sum + Number(digit) * weights[index], 0) % 11;
    assert.equal(fields.idNo.at(-1), checksum[remainder]);
    assert.equal(await evaluate(`generateRecords(0); state.records.length`), 20);
    assert.equal(await evaluate(`generateRecords(2001); state.records.length`), 2000);
    await evaluate(`Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText(value) { window.__copied = value; return Promise.resolve(); } } }); document.querySelector('.copy-btn').click()`);
    await waitFor(`window.__copied === document.querySelector('.data-value').textContent`);
    await evaluate(`document.querySelector('.copy-name').click()`);
    await waitFor(`window.__copied === document.querySelector('.copy-name').dataset.copy`);
  });

  test('Mermaid editor keeps line counts, autosave, diff mode, and zoom controls', async () => {
    await open(pages[3]);
    await waitFor(`document.getElementById('render-state').textContent.includes('已渲染')`);
    await evaluate(`(() => {
      const editor = document.getElementById('editor-left');
      editor.value = 'graph TD\\nA --> B';
      editor.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await waitFor(`document.getElementById('render-state').textContent.includes('已渲染') && document.getElementById('left-count').textContent === '2 lines'`);
    assert.equal(await evaluate(`localStorage.getItem('mermaid-editor-content')`), 'graph TD\nA --> B');
    await evaluate(`document.querySelector('[data-mode="diff"]').click()`);
    await evaluate(`(() => {
      const editor = document.getElementById('editor-right');
      editor.value = 'graph TD\\nX --> Y';
      editor.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    assert.equal(await evaluate(`document.getElementById('line-numbers-right').children.length`), 2);
    await evaluate(`document.querySelector('[data-mode="preview"]').click(); document.querySelector('.preview-controls button[aria-label="放大"]').click()`);
    assert.equal(await evaluate(`document.getElementById('zoom-level').textContent`), '110%');
    await evaluate(`document.getElementById('clear-btn').click()`);
    assert.equal(await evaluate(`localStorage.getItem('mermaid-editor-content')`), '');
  });

  test('SVG workflow keeps import, undo, redo, and element-list state', async () => {
    await open(pages[5]);
    await evaluate(`(() => {
      document.getElementById('svgInput').value = '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="80" viewBox="0 0 100 80"><rect x="5" y="5" width="20" height="20"/><line x1="10" y1="40" x2="80" y2="40" stroke="black"/></svg>';
      document.getElementById('parseButton').click();
    })()`);
    assert.equal(await evaluate(`document.getElementById('elementCount').textContent`), '2 个元素');
    await evaluate(`document.querySelector('.component-item[data-id="element_1"]').click()`);
    assert.equal(await evaluate(`document.querySelector('.svg-component[data-id="element_1"]').classList.contains('selected')`), true);
    await evaluate(`(() => {
      document.getElementById('editMode').click();
      document.querySelector('.svg-connection').dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const connection = svgElements.find(item => item.tagName === 'line');
      const point = document.querySelector('.control-point[data-type="start"]');
      point.setAttribute('cx', '15');
      point.setAttribute('cy', '45');
      updateConnectionFromControlPoint(connection, point);
    })()`);
    const lineState = JSON.parse(await evaluate(`JSON.stringify({
      lineX: document.querySelector('.svg-connection').getAttribute('x1'),
      hitX: document.querySelector('.connection-hit-area').getAttribute('x1'),
      controls: document.querySelectorAll('.control-point').length
    })`));
    assert.deepEqual(lineState, { lineX: '15', hitX: '15', controls: 2 });
    const translated = JSON.parse(await evaluate(`(() => {
      const connection = svgElements.find(item => item.tagName === 'line');
      translateConnection(connection, 5, 6);
      return JSON.stringify({
        x1: connection.element.getAttribute('x1'),
        y1: connection.element.getAttribute('y1'),
        hitX: document.querySelector('.connection-hit-area').getAttribute('x1'),
        controlX: document.querySelector('.control-point[data-type="start"]').getAttribute('cx'),
        controlY: document.querySelector('.control-point[data-type="start"]').getAttribute('cy')
      });
    })()`));
    assert.deepEqual(translated, { x1: '20', y1: '51', hitX: '20', controlX: '20', controlY: '51' });
    await evaluate(`document.getElementById('selectMode').click();`);
    await evaluate(`(() => {
      document.querySelector('.svg-component').dispatchEvent(new MouseEvent('click', { bubbles: true }));
      document.getElementById('deleteFloatingButton').click();
    })()`);
    assert.equal(await evaluate(`document.getElementById('elementCount').textContent`), '1 个元素');
    await evaluate(`document.getElementById('undoButton').click()`);
    assert.equal(await evaluate(`document.getElementById('elementCount').textContent`), '2 个元素');
    await evaluate(`document.getElementById('redoButton').click()`);
    assert.equal(await evaluate(`document.getElementById('elementCount').textContent`), '1 个元素');
    await evaluate(`(() => {
      URL.createObjectURL = blob => { window.__exportBlob = blob; return 'blob:feature-test'; };
      URL.revokeObjectURL = () => {};
      HTMLAnchorElement.prototype.click = function () { window.__exportName = this.download; };
      document.getElementById('exportButton').click();
    })()`);
    const exported = await evaluate(`window.__exportBlob.text()`);
    assert.equal(await evaluate(`window.__exportName`), 'workflow.svg');
    assert.match(exported, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
    assert.doesNotMatch(exported, /data-id=|svg-component|svg-connection|connection-hit-area/);
    await evaluate(`(() => {
      document.getElementById('svgInput').value = '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="80"><path d="M 10 10 C 20 20 30 30 40 40"/></svg>';
      document.getElementById('parseButton').click();
      document.getElementById('editMode').click();
      document.querySelector('.svg-connection').dispatchEvent(new MouseEvent('click', { bubbles: true }));
      translateConnection(svgElements[0], 5, 6);
    })()`);
    const pathState = JSON.parse(await evaluate(`JSON.stringify({
      d: svgElements[0].element.getAttribute('d'),
      startX: document.querySelector('.control-point[data-type="move"]').getAttribute('cx'),
      startY: document.querySelector('.control-point[data-type="move"]').getAttribute('cy')
    })`));
    assert.equal(pathState.d, 'M 15 16 C 25 26 35 36 45 46');
    assert.deepEqual({ startX: pathState.startX, startY: pathState.startY }, { startX: '15', startY: '16' });
  });

  test('SVG trace WASM self-test still produces a static trace and animation', { timeout: 30_000 }, async () => {
    await open(pages[4], 'selftest=static');
    await waitFor(`document.getElementById('log').textContent.includes('完成')`, 20_000);
    const state = JSON.parse(await evaluate(`JSON.stringify({
      stats: document.getElementById('stats').textContent,
      svg: !!document.querySelector('#pvOut svg'),
      downloads: ['dlsvg','dlpng','dlstatic','dlanim'].every(id => !document.getElementById(id).disabled)
    })`));
    assert.match(state.stats, /路径/);
    assert.equal(state.svg, true);
    assert.equal(state.downloads, true);
    await evaluate(`document.getElementById('sketch').checked = false; document.getElementById('replay').click()`);
    await waitFor(`document.getElementById('log').textContent.includes('动画预览中')`);
    assert.match(await evaluate(`document.querySelector('#pvOut .tag').textContent`), /动画/);
  });

  test('Quick Render keeps CSV page boundaries and Markdown rendering', async () => {
    const csvUrl = encodeURIComponent(`${baseUrl}/fixtures/sample.csv`);
    await open(pages[6], `url=${csvUrl}`);
    await waitFor(`document.querySelectorAll('#content-area tbody tr').length === 100`);
    assert.equal(await evaluate(`document.getElementById('page-info').textContent`), '第 1 页 · 共 3 页');
    await evaluate(`document.getElementById('next-page').click()`);
    assert.equal(await evaluate(`document.querySelector('#content-area tbody tr:first-child td')?.textContent`), '101');
    await evaluate(`document.getElementById('next-page').click()`);
    assert.equal(await evaluate(`document.querySelectorAll('#content-area tbody tr').length`), 5);
    assert.equal(await evaluate(`document.getElementById('next-page').disabled`), true);

    const markdownUrl = encodeURIComponent(`${baseUrl}/fixtures/sample.md`);
    await open(pages[6], `url=${markdownUrl}`);
    await waitFor(`document.querySelector('#content-area p')?.textContent.includes('Plain text')`);
    assert.equal(await evaluate(`document.querySelector('#content-area h1')?.textContent`), 'Fixture');
  });
});
