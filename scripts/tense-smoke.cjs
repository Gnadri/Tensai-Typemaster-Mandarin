const assert = require('node:assert/strict');

module.exports = async function verifyTense(browser, base, errors) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => errors.push(error.message));
  const click = text => page.getByText(text, { exact: true }).first().click();
  const choose = (label, value) => page.getByLabel(label, { exact: true }).selectOption(value);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('tensai-note.leaderboard-database.v3')).data.allTime);
  try {
    await page.goto(`${base}/quiz.html?view=tense`);
    await page.getByLabel('Tense practice group').waitFor();
    await click('Analysis');
    await click('Analysis Off');
    await click('Tense');
    await click('Play Tense');
    await page.getByText('Upcoming Conjugations', { exact: true }).waitFor();
    if (process.env.TENSAI_TENSE_SCREENSHOT) await page.screenshot({ path: process.env.TENSAI_TENSE_SCREENSHOT, fullPage: true });
    await click('Stop');

    await choose('Tense verb', 'taberu');
    await choose('Tense practice group', 'core');
    await choose('Tense form', 'past');
    await choose('Tense style', 'plain');
    await click('Play Tense');
    assert.equal(await page.getByText('食べる', { exact: true }).count(), 5);
    assert.equal(await page.getByText('Past · Plain', { exact: true }).count(), 5);
    const input = page.getByLabel('Tense answer', { exact: true });
    await input.fill('taberu');
    await page.getByText('Score: 0', { exact: true }).waitFor();
    assert.equal(await input.inputValue(), 'taberu');
    await input.fill('tabeta');
    await page.getByText('Score: 1', { exact: true }).waitFor();
    assert.equal(await input.inputValue(), '');
    await click('Show hints');
    assert.equal(await input.getAttribute('placeholder'), '');
    await click('Pause Tense');
    assert.equal(await input.isEditable(), false);
    assert.equal(await page.getByLabel('Tense form').isDisabled(), true);
    await click('Resume Tense');
    await click('Stop');
    await page.getByText('Tense Complete', { exact: true }).waitFor();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('tensai-note.leaderboard-database.v3')).data.allTime.some(entry => entry.mode === 'typemaster:tense_n5:core:past:plain:romaji:taberu:q_rapidfire' && entry.score === 1));
    console.log('PASS Tense Rapidfire: five cards, requested tense, wrong-answer rejection, scoring, hints, pause/resume and saved result');

    await choose('Tense verb', 'nomu');
    await choose('Tense practice group', 'causative_passive');
    await choose('Tense form', 'causative_passive_nonpast');
    await choose('Tense answer format', 'japanese');
    await click('Burst');
    await click('Play Tense');
    for (let count = 1; count <= 5; count++) {
      await input.fill(count % 2 ? '飲まされる' : 'のませられる');
      await page.getByText(`Score: ${count}`, { exact: true }).waitFor();
      assert.equal(await input.inputValue(), '');
    }
    assert.equal(await page.getByText('飲む', { exact: true }).count(), 5);
    await input.focus();
    await input.evaluate(element => {
      element.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(element, '飲まされる');
      element.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true, inputType: 'insertCompositionText' }));
    });
    await page.getByText('Score: 5', { exact: true }).waitFor();
    await input.evaluate(element => element.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '飲まされる' })));
    await page.getByText('Score: 6', { exact: true }).waitFor();
    await click('Stop');
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('tensai-note.leaderboard-database.v3')).data.allTime.some(entry => entry.mode.includes('causative_passive_nonpast:plain:japanese:nomu') && entry.score === 6 && entry.typemasterQueueMode === 'burst'));
    const beforeReload = await saved();
    assert.equal(beforeReload.filter(entry => entry.mode.includes('causative_passive_nonpast:plain:japanese:nomu')).length, 1);
    await click('Leaderboard');
    await page.getByText('Tense', { exact: true }).last().click();
    await page.getByLabel('Tense practice group').waitFor();
    assert.doesNotMatch(await page.locator('body').innerText(), /No all time entries for this mode/);
    await click('Rapidfire');
    await page.getByText('No all time entries for this mode.', { exact: true }).waitFor();
    await click('Burst');
    await page.getByText(/Tense \(Burst\).*飲む/).first().waitFor();
    assert.doesNotMatch(await page.locator('body').innerText(), /No all time entries for this mode/);
    await click('Analysis');
    await page.getByText('Tense', { exact: true }).last().click();
    assert.doesNotMatch(await page.locator('body').innerText(), /No analysis runs logged yet/);
    await page.getByText('TypeMaster', { exact: true }).last().click();
    await page.getByText('No analysis runs logged yet.', { exact: true }).waitFor();
    await page.reload();
    assert.equal((await saved()).filter(entry => entry.mode.includes('causative_passive_nonpast:plain:japanese:nomu')).length, 1);
    console.log('PASS Tense Burst: batch refill, kanji/kana answers, shortened forms, IME, separate leaderboard/analysis and persistence');

    await click('Tense');
    await choose('Tense verb', 'aru');
    await page.waitForFunction(() => document.querySelector('select[aria-label="Tense practice group"] option[value="potential"]').disabled);
    assert.equal(await page.locator('select[aria-label="Tense practice group"] option[value="potential"]').evaluate(option => option.disabled), true);
    assert.equal(await page.locator('select[aria-label="Tense practice group"] option[value="passive"]').evaluate(option => option.disabled), true);
    await choose('Tense verb', 'kuru');
    await choose('Tense practice group', 'core');
    await choose('Tense form', 'past_negative');
    await choose('Tense style', 'polite');
    await choose('Tense answer format', 'romaji');
    await click('Play Tense');
    await input.fill('kimasendeshita');
    await page.getByText('Score: 1', { exact: true }).waitFor();
    await click('Stop');
    console.log('PASS Tense polite irregular forms and disabled unsupported verb/form combinations');
  } finally {
    await page.close();
  }

  const expiry = await browser.newPage();
  expiry.setDefaultTimeout(10000);
  expiry.on('pageerror', error => errors.push(error.message));
  try {
    await expiry.clock.install();
    await expiry.goto(`${base}/quiz.html?view=tense`);
    await expiry.getByLabel('Tense verb').selectOption('kuru');
    await expiry.getByLabel('Tense practice group').selectOption('core');
    await expiry.getByLabel('Tense form').selectOption('past');
    await expiry.getByLabel('Tense style').selectOption('plain');
    await expiry.getByText('Play Tense', { exact: true }).click();
    await expiry.getByLabel('Tense answer', { exact: true }).fill('kita');
    await expiry.getByText('Score: 1', { exact: true }).waitFor();
    await expiry.clock.fastForward(61000);
    await expiry.getByText('Tense Complete', { exact: true }).waitFor();
    await expiry.waitForFunction(() => JSON.parse(localStorage.getItem('tensai-note.leaderboard-database.v3')).data.allTime.some(entry => entry.mode.startsWith('typemaster:tense_n5:') && entry.finishReason === 'time' && entry.score === 1));
    assert.equal(await expiry.evaluate(() => JSON.parse(localStorage.getItem('tensai-note.leaderboard-database.v3')).data.allTime.length), 1);
    console.log('PASS Tense timer expiration saves one completed result');
  } finally {
    await expiry.close();
  }
};
