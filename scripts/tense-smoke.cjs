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
    await page.getByText('Upcoming Verb Forms', { exact: true }).waitFor();
    if (process.env.TENSAI_TENSE_SCREENSHOT) await page.screenshot({ path: process.env.TENSAI_TENSE_SCREENSHOT, fullPage: true });
    await click('Stop');

    await choose('Tense verb', '吃');
    await choose('Tense practice group', 'core');
    await choose('Tense form', 'completed');
    await choose('Tense polarity', 'positive');
    await click('Play Tense');
    assert.equal(await page.getByText('吃', { exact: true }).count(), 5);
    assert.equal(await page.getByText('Completed · Positive', { exact: true }).count(), 5);
    const input = page.getByLabel('Tense answer', { exact: true });
    await input.fill('chi');
    await page.getByText('Score: 0', { exact: true }).waitFor();
    assert.equal(await input.inputValue(), 'chi');
    await input.fill('chile');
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
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('tensai-note.leaderboard-database.v3')).data.allTime.some(entry => entry.mode === 'typemaster:tense_mandarin:core:completed:positive:pinyin:吃:q_rapidfire' && entry.score === 1));
    console.log('PASS Tense Rapidfire: five cards, requested tense, wrong-answer rejection, scoring, hints, pause/resume and saved result');

    await choose('Tense verb', '喝');
    await choose('Tense practice group', 'modal');
    await choose('Tense form', 'want');
    await choose('Tense answer format', 'english');
    await click('Burst');
    await click('Play Tense');
    for (let count = 1; count <= 5; count++) {
      await input.fill(count % 2 ? 'want to drink' : 'wanttodrink');
      await page.getByText(`Score: ${count}`, { exact: true }).waitFor();
      assert.equal(await input.inputValue(), '');
    }
    assert.equal(await page.getByText('喝', { exact: true }).count(), 5);
    await input.focus();
    await input.evaluate(element => {
      element.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(element, 'want to drink');
      element.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true, inputType: 'insertCompositionText' }));
    });
    await page.getByText('Score: 5', { exact: true }).waitFor();
    await input.evaluate(element => element.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'want to drink' })));
    await page.getByText('Score: 6', { exact: true }).waitFor();
    await click('Stop');
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('tensai-note.leaderboard-database.v3')).data.allTime.some(entry => entry.mode.includes('want:positive:english:喝') && entry.score === 6 && entry.typemasterQueueMode === 'burst'));
    const beforeReload = await saved();
    assert.equal(beforeReload.filter(entry => entry.mode.includes('want:positive:english:喝')).length, 1);
    await click('Leaderboard');
    await page.getByText('Tense', { exact: true }).last().click();
    await page.getByLabel('Tense practice group').waitFor();
    assert.doesNotMatch(await page.locator('body').innerText(), /No all time entries for this mode/);
    await click('Rapidfire');
    await page.getByText('No all time entries for this mode.', { exact: true }).waitFor();
    await click('Burst');
    await page.getByText(/Tense \(Burst\).*喝/).first().waitFor();
    assert.doesNotMatch(await page.locator('body').innerText(), /No all time entries for this mode/);
    await click('Analysis');
    await page.getByText('Tense', { exact: true }).last().click();
    assert.doesNotMatch(await page.locator('body').innerText(), /No analysis runs logged yet/);
    await page.getByText('TypeMaster', { exact: true }).last().click();
    await page.getByText('No analysis runs logged yet.', { exact: true }).waitFor();
    await page.reload();
    assert.equal((await saved()).filter(entry => entry.mode.includes('want:positive:english:喝')).length, 1);
    console.log('PASS Tense Burst: batch refill, English forms, IME, separate leaderboard/analysis and persistence');

    await click('Tense');
  } finally {
    await page.close();
  }

  const expiry = await browser.newPage();
  expiry.setDefaultTimeout(10000);
  expiry.on('pageerror', error => errors.push(error.message));
  try {
    await expiry.clock.install();
    await expiry.goto(`${base}/quiz.html?view=tense`);
    await expiry.getByLabel('Tense verb').selectOption('吃');
    await expiry.getByLabel('Tense practice group').selectOption('core');
    await expiry.getByLabel('Tense form').selectOption('completed');
    await expiry.getByLabel('Tense polarity').selectOption('positive');
    await expiry.getByText('Play Tense', { exact: true }).click();
    await expiry.getByLabel('Tense answer', { exact: true }).fill('chile');
    await expiry.getByText('Score: 1', { exact: true }).waitFor();
    await expiry.clock.fastForward(61000);
    await expiry.getByText('Tense Complete', { exact: true }).waitFor();
    await expiry.waitForFunction(() => JSON.parse(localStorage.getItem('tensai-note.leaderboard-database.v3')).data.allTime.some(entry => entry.mode.startsWith('typemaster:tense_mandarin:') && entry.finishReason === 'time' && entry.score === 1));
    assert.equal(await expiry.evaluate(() => JSON.parse(localStorage.getItem('tensai-note.leaderboard-database.v3')).data.allTime.length), 1);
    console.log('PASS Tense timer expiration saves one completed result');
  } finally {
    await expiry.close();
  }
};
