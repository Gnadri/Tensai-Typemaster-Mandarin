// Optional integration check. Install Playwright separately and set
// TENSAI_PLAYWRIGHT_PATH to its module directory, or install it locally.
const { chromium } = require(process.env.TENSAI_PLAYWRIGHT_PATH || 'playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const root = path.resolve(__dirname, '../dist');
  const server = http.createServer((req, res) => {
    const file = path.join(root, req.url.split('?')[0]);
    if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
    fs.readFile(file, (error, data) => {
      if (error) return res.writeHead(404).end();
      const contentType = { '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
      res.setHeader('Content-Type', contentType[path.extname(file)] || 'text/javascript');
      res.end(data);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      ...(process.env.TENSAI_CHROME_PATH ? { executablePath: process.env.TENSAI_CHROME_PATH } : { channel: 'chrome' }),
    });
    const errors = [];
    const page = await browser.newPage({ hasTouch: true });
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => { if (msg.type() === 'error' && !msg.text().includes('Failed to load resource')) errors.push(msg.text()); });
    const base = `http://127.0.0.1:${server.address().port}`;
    const open = async () => {
      await page.goto(`${base}/quiz.html`);
      await page.getByText('Tensai Typemaster Mandarin ver.', { exact: true }).waitFor();
    };
    const click = text => page.getByText(text, { exact: true }).first().click();
    const hintMode = 'English Hint (Pinyin Input)';
    const readingMenu = page.getByRole('button', { name: 'Select reading mode', exact: true });
    const hintOption = page.getByRole('button', { name: hintMode, exact: true });
    for (const [view, game, variant] of [['endless', 'Endless'], ['typemaster', 'TypeMaster', 'Rapidfire'], ['typemaster', 'TypeMaster', 'Burst']]) {
      await page.goto(`${base}/quiz.html?view=${view}&mode=hsk_1`);
      // Keep the shuffled deck in source order so both reading types have known targets.
      await page.evaluate(() => { Math.random = () => 0.999999; });
      if (variant) await click(variant);
      await readingMenu.click();
      await hintOption.click();
      await click(`Play ${game}`);
      const answer = page.getByPlaceholder('Type pinyin');
      await page.getByText('爱', { exact: true }).waitFor();
      const loveHint = page.getByText('English hint: to love / to be fond of', { exact: true });
      await loveHint.waitFor();
      await answer.fill('love');
      await page.getByText('Score: 0', { exact: true }).waitFor();
      assert.equal(await answer.inputValue(), 'love');
      await click('Show hints');
      assert.equal(await loveHint.count(), 0);
      assert.equal(await answer.count(), 0);
      await click('Show hints');
      await loveHint.waitFor();
      await answer.fill('ai');
      await page.getByText('English hint: eight', { exact: true }).waitFor();
      await answer.fill('ba');
      await page.getByText('Score: 2', { exact: true }).waitFor();
      await click('Stop');
      await page.waitForFunction(({ view, variant }) => {
        const entries = JSON.parse(localStorage.getItem('tensai-note.leaderboard-database.v3'))?.data.allTime;
        return entries?.some(entry => entry.mode === `${view}:hsk_1:english_hint` && entry.score === 2 &&
          (!variant || entry.typemasterQueueMode === variant.toLowerCase()));
      }, { view, variant });
      for (const other of ['Quiz', 'Multiple Choice']) {
        await click(other);
        await readingMenu.click();
        assert.equal(await hintOption.count(), 0);
        await readingMenu.getByText('Pinyin', { exact: true }).waitFor();
        await readingMenu.click();
      }
    }
    console.log('PASS HSK English hints, pinyin, queue progression, hint toggle, mode restrictions and saved scores');
    await require('./quiz-leaderboard-smoke.cjs')(browser, base, errors);
    await require('./focus-files-smoke.cjs')(browser, base, errors);
    await require('./tense-smoke.cjs')(browser, base, errors);
    for (const [mode, variant] of [['Quiz'], ['Endless'], ['TypeMaster', 'Rapidfire'], ['TypeMaster', 'Burst'], ['Multiple Choice']]) {
      await open();
      await click(mode);
      if (variant) await click(variant);
      await click(`Play ${mode}`);
      // Quiz starts its clock on the first answer, as in the full app.
      if (mode === 'Quiz') await page.locator('input').first().fill('a');
      await page.getByText(`Pause ${mode}`, { exact: true }).first().waitFor();
      await click(`Pause ${mode}`);
      await page.getByText(`Resume ${mode}`, { exact: true }).first().waitFor();
      await click(`Resume ${mode}`);
      await page.getByText(`Pause ${mode}`, { exact: true }).first().waitFor();
      await click('Stop');
      console.log(`PASS ${mode}${variant ? ` ${variant}` : ''}: start, pause, resume, stop`);
    }

    for (const [concept, count] of [
      ['C5-1 Shapes', 30], ['C5-2 Smalltalk', 30], ['C5-3 Temporal', 30], ['C5-4 Time', 30],
      ['C5-5 Modifiers', 30], ['C5-L1 Bedroom', 36], ['C5-L2 Kitchen', 25], ['C5-L3 Living Room', 25], ['C5-L4 Tree', 29],
    ]) {
      await open();
      await click('Custom');
      await page.getByRole('button', { name: 'C5 concepts', exact: true }).click();
      await page.getByRole('button', { name: concept, exact: true }).click();
      assert.equal(await page.getByPlaceholder('Type pinyin...').count(), count);
      await click('Glossary');
      await page.getByText(concept + ' Glossary', { exact: true }).waitFor();
      assert.equal(await page.getByRole('button', { name: /^Information about / }).count(), count);
    }
    console.log('PASS all nine custom sets and glossary cards');
    const answerFor = prompt => page.getByText(prompt, { exact: true })
      .locator('xpath=ancestor::div[.//input][1]').locator('input');
    const checkAnswer = async (prompt, answer) => {
      const input = answerFor(prompt);
      await input.fill(answer);
      assert.equal(await input.inputValue(), answer);
      await page.waitForFunction(element => getComputedStyle(element).borderLeftColor !== 'rgb(239, 68, 68)', await input.elementHandle());
    };
    await open();
    await click('Finals');
    await click('Play Quiz');
    await checkAnswer('ü', 'v');
    await click('Stop');
    await click('Tones');
    await click('Play Quiz');
    await checkAnswer('mǎ', 'ma3');
    await click('Stop');
    await click('HSK');
    for (const name of ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6', 'HSK 7–9']) {
      await page.getByRole('button', { name, exact: true }).click();
      assert.equal(await page.getByPlaceholder('Type pinyin...').count(), 100);
    }
    await page.getByRole('button', { name: 'HSK 7–9 sets' }).click();
    await click('HSK 7–9 · 5501–5600');
    await click('Play Quiz');
    await checkAnswer('做主', 'zuozhu');
    await click('Stop');
    await click('HSK 1');
    await readingMenu.click();
    await page.getByRole('button', { name: 'English Translation', exact: true }).click();
    await click('Play Quiz');
    await checkAnswer('爱', 'love');
    await checkAnswer('爸爸', 'dad');
    await readingMenu.click();
    assert.equal(await page.getByRole('button', { name: 'Pinyin', exact: true }).isDisabled(), true);
    await readingMenu.click();
    await click('Stop');
    console.log('PASS finals, tone typing, all HSK levels, last advanced set, pinyin and English answers');
    await click('Glossary');
    const search = page.getByLabel('Search all glossary categories');
    for (const term of ['女儿', 'nver', 'nǚ’ér']) {
      await search.fill(term);
      await page.getByText('女儿', { exact: true }).first().waitFor();
    }
    await search.fill('dining table');
    await page.getByText('C5-L2 Kitchen', { exact: true }).first().waitFor();
    await search.fill('a');
    const cards = page.getByRole('button', { name: /^Information about / });
    const firstPageSize = await cards.count();
    await click('Show more results');
    assert.ok(await cards.count() > firstPageSize);
    await click('Clear');
    await page.getByText('HSK 1 · 1–100 Glossary', { exact: true }).waitFor();
    console.log('PASS global glossary search, pagination and reset');
    await click('Leaderboard');
    assert.match(await page.locator('body').innerText(), /Entries/);
    await click('Analysis');
    await page.getByText('Runs Logged', { exact: true }).waitFor();
    await click('Settings');
    await click('English');
    await click('Settings');
    await click('Quiz');
    await click('Custom');
    await page.getByRole('button', { name: 'C5 concepts', exact: true }).click();
    await page.getByRole('button', { name: 'C5-3 Temporal', exact: true }).click();
    await page.getByText('this way', { exact: true }).click();
    await click('Focus');
    await page.getByText('this way', { exact: true }).waitFor();
    console.log('PASS readable, clickable English translations preserve spaces and add words to Focus');
    for (const language of ['English', 'Mandarin']) {
      await click('Settings');
      await click(language);
      await page.waitForFunction(value => localStorage.getItem('tensai-note.quiz-language.v1') === value, language.toLowerCase());
      await page.reload();
      await page.getByText('Tensai Typemaster Mandarin ver.', { exact: true }).waitFor();
    }
    await click('Settings');
    await click('Save Manager');
    await page.getByText('Save Manager', { exact: true }).first().waitFor();
    console.log('PASS glossary, leaderboard, analysis, languages and Save Manager');
    await page.goto(`${base}/popup.html`);
    await page.getByText('Tensai Typemaster Mandarin ver.', { exact: true }).waitFor();
    assert.match(await page.locator('body').innerText(), /Full App/);
    await page.locator('#mini-start').click();
    await page.locator('#mini-answer').fill('zhebian');
    await page.waitForFunction(() => document.querySelector('#mini-score').textContent === '1');
    await page.locator('#mini-stop').click();
    await page.locator('#mini-reading-mode').selectOption('english');
    await page.locator('#mini-start').click();
    await page.locator('#mini-answer').fill('this way');
    await page.waitForFunction(() => document.querySelector('#mini-score').textContent === '1');
    assert.deepEqual(errors, []);
    console.log('PASS popup; no uncaught browser errors');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
