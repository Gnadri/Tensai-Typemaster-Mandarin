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
    const base = `http://127.0.0.1:${server.address().port}`;
    const open = async () => {
      await page.goto(`${base}/quiz.html`);
      await page.getByText('Tensai Typemaster Light', { exact: true }).waitFor();
    };
    const click = text => page.getByText(text, { exact: true }).first().click();
    const checkLeadingInfo = async button => {
      const bounds = await button.evaluate(element => {
        const icon = element.getBoundingClientRect();
        const text = element.nextElementSibling.getBoundingClientRect();
        return { right: icon.right, textLeft: text.left, top: icon.top, bottom: icon.bottom, textTop: text.top, textBottom: text.bottom };
      });
      assert.ok(bounds.right + 4 <= bounds.textLeft, 'Info button must have its own space before the word');
      assert.ok(bounds.top < bounds.textBottom && bounds.bottom > bounds.textTop, 'Info button must align with the word');
    };
    const hintMode = 'English Hint (On/Kun Input)';
    const readingMenu = page.getByRole('button', { name: 'Select reading mode', exact: true });
    const hintOption = page.getByRole('button', { name: hintMode, exact: true });
    for (const [view, game, variant] of [['endless', 'Endless'], ['typemaster', 'TypeMaster', 'Rapidfire'], ['typemaster', 'TypeMaster', 'Burst']]) {
      await page.goto(`${base}/quiz.html?view=${view}&mode=jlpt_n5`);
      // Keep the shuffled deck in source order so both reading types have known targets.
      await page.evaluate(() => { Math.random = () => 0.999999; });
      if (variant) await click(variant);
      await readingMenu.click();
      await hintOption.click();
      await click(`Play ${game}`);
      const answer = page.getByPlaceholder('Type an on/kun reading in romaji');
      await page.getByText('日', { exact: true }).waitFor();
      const dayHint = page.getByText('English hint: day / sun', { exact: true });
      await dayHint.waitFor();
      await answer.fill('day');
      await page.getByText('Score: 0', { exact: true }).waitFor();
      assert.equal(await answer.inputValue(), 'day');
      await click('Show hints');
      assert.equal(await dayHint.count(), 0);
      assert.equal(await answer.count(), 0);
      await click('Show hints');
      await dayHint.waitFor();
      await answer.fill('nichi');
      await page.getByText('English hint: one', { exact: true }).waitFor();
      await answer.fill('hitotsu');
      await page.getByText('Score: 2', { exact: true }).waitFor();
      await click('Stop');
      await page.waitForFunction(({ view, variant }) => {
        const entries = JSON.parse(localStorage.getItem('tensai-note.leaderboard-database.v3'))?.data.allTime;
        return entries?.some(entry => entry.mode === `${view}:jlpt_n5:en_hint_on_kun` && entry.score === 2 &&
          (!variant || entry.typemasterQueueMode === variant.toLowerCase()));
      }, { view, variant });
      for (const other of ['Quiz', 'Multiple Choice']) {
        await click(other);
        await readingMenu.click();
        assert.equal(await hintOption.count(), 0);
        await readingMenu.getByText('On/Kun (Default)', { exact: true }).waitFor();
        await readingMenu.click();
      }
    }
    console.log('PASS JLPT English hints, romaji readings, queue progression, hint toggle, mode restrictions and saved scores');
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
    for (const [concept, meaning, glossaryType = 'Kanji', count = 30] of [
      ['C5-1 Shapes', 'circle, round'], ['C5-2 Smalltalk', 'I, me, private'],
      ['C5-3 Temporal', 'where, which place', 'Vocabulary'], ['C5-4 Time', 'this morning', 'Vocabulary'],
      ['C5-5 Modifiers', 'if, if that is the case', 'Vocabulary'],
      ['C5-L1 Bedroom', 'wake up', 'Vocabulary', 36], ['C5-L2 Kitchen', 'dining chair', 'Vocabulary', 25],
      ['C5-L3 Living Room', 'floor lamp', 'Vocabulary', 25], ['C5-L4 Tree', 'fly', 'Vocabulary', 29],
    ]) {
      await open();
      await click('Custom');
      await page.getByRole('button', { name: 'C5 concepts', exact: true }).click();
      await page.getByRole('button', { name: concept, exact: true }).click();
      assert.equal(await page.locator('input[maxlength="40"]').count(), count);
      await page.getByText('Reading Mode', { exact: true }).waitFor();
      await click('Play Quiz');
      await page.locator('input[maxlength="40"]').first().fill('a');
      assert.equal(await page.getByRole('button', { name: 'C5', exact: true }).getAttribute('aria-disabled'), 'true');
      await click('Pause Quiz');
      await click('Resume Quiz');
      await click('Stop');
      await click('Glossary');
      await page.getByText(`${concept} ${glossaryType} Glossary`, { exact: true }).waitFor();
      await page.getByText(meaning, { exact: true }).waitFor();
      if (concept === 'C5-5 Modifiers') {
        await page.getByText('Used with a negative predicate. だけ does not require a negative predicate.', { exact: true }).waitFor();
        for (const word of ['だから', 'けれども', 'たとえば']) {
          await checkLeadingInfo(page.getByRole('button', { name: `Information about ${word}`, exact: true }));
        }
      }
      console.log(`PASS Custom ${concept}: ${count} questions, reading controls, round controls and glossary`);
    }
    for (const [mode, variant] of [['Endless'], ['TypeMaster', 'Rapidfire'], ['TypeMaster', 'Burst'], ['Multiple Choice']]) {
      await open();
      await click('Custom');
      await page.getByRole('button', { name: 'C5 concepts', exact: true }).click();
      await page.getByRole('button', { name: 'C5-5 Modifiers', exact: true }).click();
      await click(mode);
      if (variant) await click(variant);
      await click(`Play ${mode}`);
      if (mode === 'TypeMaster' || mode === 'Multiple Choice') {
        await checkLeadingInfo(page.getByRole('button', { name: /^Information about / }).first());
      }
      await click(`Pause ${mode}`);
      await click(`Resume ${mode}`);
      await click('Stop');
      console.log(`PASS Modifiers ${mode}${variant ? ` ${variant}` : ''}: start, pause, resume, stop`);
    }
    const openTemporal = async () => {
      await open();
      await click('Custom');
      await page.getByRole('button', { name: 'C5 concepts', exact: true }).click();
      await page.getByRole('button', { name: 'C5-3 Temporal', exact: true }).click();
    };
    const answerFor = prompt => page.getByText(prompt, { exact: true })
      .locator('xpath=ancestor::div[.//input][1]').locator('input');
    const checkAnswer = async (prompt, answer) => {
      const input = answerFor(prompt);
      await input.fill(answer);
      assert.equal(await input.inputValue(), answer);
      await page.waitForFunction(element => getComputedStyle(element).borderLeftColor !== 'rgb(239, 68, 68)', await input.elementHandle());
    };
    await open();
    await click('Custom');
    await page.getByRole('button', { name: 'C5 concepts', exact: true }).click();
    await page.getByRole('button', { name: 'C5-5 Modifiers', exact: true }).click();
    assert.equal(await page.locator('input[placeholder="Type English meaning..."]').count(), 30);
    assert.equal(await page.getByText('English', { exact: true }).count(), 5);
    for (const word of ['だから', 'けれども', 'たとえば']) {
      await checkLeadingInfo(page.getByRole('button', { name: `Information about ${word}`, exact: true }));
    }
    if (process.env.TENSAI_MODIFIERS_SCREENSHOT) await page.screenshot({ path: process.env.TENSAI_MODIFIERS_SCREENSHOT });
    await click('Play Quiz');
    const naraInput = answerFor('なら');
    await naraInput.fill('nara');
    await page.waitForFunction(element => getComputedStyle(element).borderLeftColor === 'rgb(239, 68, 68)', await naraInput.elementHandle());
    await checkAnswer('なら', 'if');
    await checkAnswer('から', 'because');
    await checkAnswer('だから', 'therefore');
    await checkAnswer('しか', 'only');
    await checkAnswer('または', 'or');
    await checkAnswer('たとえば', 'for example');
    await click('Stop');
    await page.getByRole('button', { name: 'Select reading mode', exact: true }).click();
    for (const label of ['Full Joyo Readings', 'Onyomi only', 'Kunyomi only']) {
      assert.equal(await page.getByRole('button', { name: label, exact: true }).isDisabled(), true);
    }
    await page.getByRole('button', { name: 'Japanese Input', exact: true }).click();
    await click('Play Quiz');
    await checkAnswer('nara', 'なら');
    await checkAnswer('kara', 'から');
    await checkAnswer('dakara', 'だから');
    await checkAnswer('matawa', 'または');
    await click('Stop');
    console.log('PASS Modifiers English-only answers, Japanese Input, grammar notes and disabled reading modes');
    await open();
    await click('Custom');
    await page.getByRole('button', { name: 'C5 concepts', exact: true }).click();
    await page.getByRole('button', { name: 'C5-4 Time', exact: true }).click();
    await page.getByRole('button', { name: 'Select reading mode', exact: true }).click();
    for (const label of ['Full Joyo Readings', 'Onyomi only', 'Kunyomi only']) {
      assert.equal(await page.getByRole('button', { name: label, exact: true }).isDisabled(), true);
    }
    await page.getByRole('button', { name: 'Select reading mode', exact: true }).click();
    await click('Play Quiz');
    const whenInput = answerFor('いつ');
    await whenInput.fill('itsu');
    await page.waitForFunction(element => getComputedStyle(element).borderLeftColor === 'rgb(239, 68, 68)', await whenInput.elementHandle());
    await checkAnswer('いつ', 'when');
    await checkAnswer('まだ', 'not yet');
    await checkAnswer('今日', 'kyou');
    await checkAnswer('明日', 'ashita');
    await checkAnswer('明日', 'asu');
    await checkAnswer('今朝', 'kesa');
    await click('Stop');
    await page.getByRole('button', { name: 'Select reading mode', exact: true }).click();
    await page.getByRole('button', { name: 'Japanese Input', exact: true }).click();
    await click('Play Quiz');
    await checkAnswer('itsu', 'いつ');
    await checkAnswer('ototoi', '一昨日');
    await checkAnswer('ashita / asu', '明日');
    await click('Stop');
    console.log('PASS Time default answers, alternate readings, hiragana English-only answers, Japanese Input and disabled modes');
    await openTemporal();
    await page.getByRole('button', { name: 'Select reading mode', exact: true }).click();
    for (const label of ['Full Joyo Readings', 'Onyomi only', 'Kunyomi only']) {
      const option = page.getByRole('button', { name: label, exact: true });
      assert.equal(await option.isDisabled(), true);
      assert.equal(await option.locator('div').first().evaluate(element => getComputedStyle(element).color), 'rgb(100, 116, 139)');
    }
    for (const label of ['English Translate', 'Japanese Input']) {
      assert.equal(await page.getByRole('button', { name: label, exact: true }).isEnabled(), true);
    }
    if (process.env.TENSAI_DROPDOWN_SCREENSHOT) await page.screenshot({ path: process.env.TENSAI_DROPDOWN_SCREENSHOT });
    await page.getByRole('button', { name: 'English Translate', exact: true }).tap();
    await page.getByRole('button', { name: 'Select reading mode', exact: true }).getByText('English Translate', { exact: true }).waitFor();
    console.log('PASS Custom disabled menu styles and English Translate touch selection');
    for (const reading of ['On/Kun (Default)', 'English Translate', 'Japanese Input']) {
      await openTemporal();
      if (reading !== 'On/Kun (Default)') {
        await click('On/Kun (Default)');
        await click(reading);
      }
      await click('Play Quiz');
      if (reading === 'Japanese Input') {
        await checkAnswer('asoko', 'あそこ');
        await checkAnswer('konohen', 'この辺');
      } else {
        const input = answerFor('そこ');
        assert.equal(await input.getAttribute('placeholder'), 'Type English meaning...');
        await input.fill('soko');
        await page.waitForFunction(element => getComputedStyle(element).borderLeftColor === 'rgb(239, 68, 68)', await input.elementHandle());
        await checkAnswer('そこ', 'there');
        await checkAnswer('どこ', 'where');
        await checkAnswer('この辺', reading === 'English Translate' ? 'around here' : 'konohen');
        await checkAnswer('左', reading === 'English Translate' ? 'left' : 'hidari');
      }
      await click('Stop');
      console.log(`PASS Temporal ${reading} answers`);
    }
    for (const [concept, prompt, meaning, romaji, japanese] of [
      ['C5-1 Shapes', '円', 'circle', 'en / marui', '円'],
      ['C5-2 Smalltalk', '私', 'I', 'shi / watashi', '私'],
      ['C5-3 Temporal', 'あそこ', 'over there', 'asoko', 'あそこ'],
      ['C5-4 Time', '今日', 'today', 'kyou', '今日'],
      ['C5-5 Modifiers', 'なら', 'if', 'nara', 'なら'],
    ]) {
      for (const mode of ['English Translate', 'Japanese Input']) {
        await open();
        await click('Custom');
        await page.getByRole('button', { name: 'C5 concepts', exact: true }).click();
        await page.getByRole('button', { name: concept, exact: true }).click();
        await page.getByRole('button', { name: 'Select reading mode', exact: true }).click();
        const option = page.getByRole('button', { name: mode, exact: true });
        assert.equal(await option.isEnabled(), true);
        await option.focus();
        await option.press('Enter');
        await click('Play Quiz');
        await checkAnswer(mode === 'English Translate' ? prompt : romaji, mode === 'English Translate' ? meaning : japanese);
        await page.getByRole('button', { name: 'Select reading mode', exact: true }).click();
        assert.equal(await page.getByRole('button', { name: mode, exact: true }).isDisabled(), true);
        await page.getByRole('button', { name: 'Select reading mode', exact: true }).click();
        await click('Stop');
        console.log(`PASS ${concept} ${mode} keyboard selection and answers`);
      }
    }
    // Composing an answer must neither strip Latin preedit text nor advance early.
    await openTemporal();
    await page.getByRole('button', { name: 'Select reading mode', exact: true }).click();
    await page.getByRole('button', { name: 'Japanese Input', exact: true }).click();
    const imeInput = answerFor('asoko');
    await imeInput.focus();
    await imeInput.evaluate(element => {
      element.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(element, 'asoko');
      element.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true, inputType: 'insertCompositionText' }));
    });
    assert.equal(await imeInput.inputValue(), 'asoko');
    await imeInput.evaluate(element => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(element, 'あそこ');
      element.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true, inputType: 'insertCompositionText' }));
    });
    assert.equal(await imeInput.evaluate(element => element === document.activeElement), true);
    await imeInput.evaluate(element => element.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'あそこ' })));
    await page.waitForFunction(element => element !== document.activeElement, await imeInput.elementHandle());
    assert.equal(await imeInput.inputValue(), 'あそこ');
    await click('Stop');
    await openTemporal();
    await click('そこ');
    await click('どこ');
    await click('Focus');
    await page.getByText('そこ', { exact: true }).waitFor();
    await click('Play Quiz');
    await checkAnswer('そこ', 'there');
    await click('Stop');
    for (const mode of ['TypeMaster', 'Endless']) {
      await open();
      await click('Focus');
      await click(mode);
      await click(`Play ${mode}`);
      const field = page.locator('input[placeholder^="Type: "]');
      await field.waitFor();
      const hint = await field.getAttribute('placeholder');
      const answer = hint.includes('there') ? 'there' : 'where';
      assert.match(hint, /there|where/);
      await field.fill(answer === 'there' ? 'soko' : 'doko');
      assert.notEqual(await field.inputValue(), '');
      await field.fill(answer);
      await page.waitForFunction(element => element.value === '', await field.elementHandle());
      await click('Stop');
    }
    await open();
    await click('Focus');
    await click('Multiple Choice');
    await click('Play Multiple Choice');
    await page.getByText('Answer Choices', { exact: true }).waitFor();
    await page.getByText('there / that place near you', { exact: true }).waitFor();
    await page.getByText('where / which place', { exact: true }).waitFor();
    await click('Stop');
    console.log('PASS hiragana-only Custom prompts require English, preserve mixed/kanji readings, and use English in Focus, TypeMaster, Endless and Choice');
    console.log('PASS Custom English/Japanese answers, touch and keyboard menus, disabled options, Japanese IME and Focus');
    await open();
    await click('Custom');
    await page.getByRole('button', { name: 'Select reading mode', exact: true }).click();
    await page.getByRole('button', { name: 'Full Joyo Readings', exact: true }).click();
    await page.getByRole('button', { name: 'C5 concepts', exact: true }).click();
    await page.getByRole('button', { name: 'C5-3 Temporal', exact: true }).click();
    await page.getByRole('button', { name: 'Select reading mode', exact: true }).getByText('On/Kun (Default)', { exact: true }).waitFor();
    await click('TypeMaster');
    await click('Play TypeMaster');
    await click('Pause TypeMaster');
    await page.getByRole('button', { name: 'Select reading mode', exact: true }).click();
    assert.equal(await page.getByRole('button', { name: 'English Translate', exact: true }).isDisabled(), true);
    await page.getByRole('button', { name: 'Select reading mode', exact: true }).click();
    await click('Stop');
    await page.getByRole('button', { name: 'Select reading mode', exact: true }).click();
    await page.getByRole('button', { name: 'English Translate', exact: true }).click();
    await page.getByText('Play TypeMaster', { exact: true }).waitFor();
    console.log('PASS unsupported selections reset when changing concepts; paused rounds lock modes; stopped rounds reset for new modes');
    await open();
    await click('Custom');
    await page.getByRole('button', { name: 'C4 concepts', exact: true }).click();
    await page.getByText('No concepts yet', { exact: true }).waitFor();
    assert.equal(await page.getByRole('button', { name: 'C4', exact: true }).getAttribute('aria-disabled'), 'true');
    await click('円');
    await click('Focus');
    assert.equal(await page.locator('input[maxlength="40"]').count(), 3);
    await page.getByText('円', { exact: true }).waitFor();
    await click('Glossary');
    await page.getByText('circle, round', { exact: true }).waitFor();
    console.log('PASS empty Custom levels and Custom-to-Focus glossary');
    const search = page.getByRole('textbox', { name: 'Search all glossary categories' });
    await search.fill('  SuN  ');
    await page.getByText('day, sun', { exact: true }).first().waitFor();
    await page.getByText('N5', { exact: true }).waitFor();
    await page.getByText('C5-2 Smalltalk', { exact: true }).waitFor();
    assert.equal(await page.getByText('circle, round', { exact: true }).count(), 0);
    await search.fill('kesa');
    await page.getByText('this morning', { exact: true }).waitFor();
    await search.fill('どこ');
    await page.getByText('where, which place', { exact: true }).waitFor();
    await search.fill('no-such-glossary-entry');
    await page.getByText(/No matches\./).waitFor();
    await page.getByRole('button', { name: 'Clear search' }).click();
    await page.getByText('Focus Vocabulary Glossary', { exact: true }).waitFor();
    await page.getByText('circle, round', { exact: true }).waitFor();
    assert.equal(await search.inputValue(), '');
    console.log('PASS cross-category glossary search and restoring Focus');
    await open();
    await click('Glossary');
    await page.getByText('day, sun', { exact: true }).waitFor();
    await search.fill('今朝');
    await page.getByText('this morning', { exact: true }).waitFor();
    await search.fill('しょくたく');
    await page.getByText('C5-L2 Kitchen', { exact: true }).waitFor();
    await page.getByText('dining table', { exact: true }).waitFor();
    await search.fill('a');
    const cards = page.getByRole('button', { name: /^Information about / });
    const firstPageSize = await cards.count();
    await click('Show more results');
    assert.ok(await cards.count() > firstPageSize);
    await search.fill('   ');
    await page.getByText('N5 Kanji Glossary', { exact: true }).waitFor();
    console.log('PASS glossary search from N5, more results and whitespace reset');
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
    for (const language of ['English', 'Spanish', 'Japanese']) {
      await click('Settings');
      await click(language);
      await page.waitForFunction(value => localStorage.getItem('tensai-note.quiz-language.v1') === value, language.toLowerCase());
      await page.reload();
      await page.getByText('Tensai Typemaster Light', { exact: true }).waitFor();
    }
    await click('Settings');
    await click('Save Manager');
    await page.getByText('Save Manager', { exact: true }).first().waitFor();
    console.log('PASS glossary, leaderboard, analysis, languages and Save Manager');
    await page.goto(`${base}/popup.html`);
    await page.getByText('Tensai Typemaster Light', { exact: true }).waitFor();
    assert.match(await page.locator('body').innerText(), /Full App/);
    assert.deepEqual(errors, []);
    console.log('PASS popup; no uncaught browser errors');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
