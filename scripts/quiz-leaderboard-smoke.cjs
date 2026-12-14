const assert = require('node:assert/strict');

module.exports = async function checkQuizLeaderboard(browser, base, errors) {
  const page = await browser.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => errors.push(error.message));
  const exact = text => page.getByText(text, { exact: true });
  try {
    await page.addInitScript(() => {
      const round = { mode: 'hsk_1:pinyin', timeMs: 125000, total: 156, date: Date.now(), timerMinutes: 10 };
      localStorage.setItem('tensai-note.quiz-leaderboard.v1', JSON.stringify([
        { ...round, score: 156, finishReason: 'complete' },
        { ...round, score: 0, finishReason: 'time' },
        { ...round, scoreType: 'quiz_points', score: 35, correctCount: 32, testscore: 35, totalTestscore: 156, gamepoints: 2500 },
      ]));
    });
    await page.goto(`${base}/quiz.html?mode=hsk_1`);
    await exact('Play Quiz').click();
    await exact('爱').locator('xpath=ancestor::div[.//input][1]').locator('input').fill('ai');
    await exact('Stop').click();
    const stoppedRow = page.getByText(/HSK 1 .* - Stopped$/).locator('..');
    await stoppedRow.getByText('1/156', { exact: true }).waitFor();
    await exact('Leaderboard').click();
    for (const scope of ['All time', 'Current Session']) {
      await exact(scope).click();
      for (const count of ['156/156', '1/156', '0/156']) await exact(count).waitFor();
      assert.equal(await page.getByText(/^Pts /).count(), 0);
    }
    await exact('Settings').click();
    await exact('Speedrun Score (Off)').click();
    await exact('35/156').waitFor();
    await exact('Pts 2,500').waitFor();
    console.log('PASS Quiz character totals on the results screen and both leaderboard scopes, with and without points');
  } finally {
    await page.close();
  }
};
