const assert = require('node:assert/strict');

module.exports = async function checkFocusFiles(browser, base, errors) {
  const page = await browser.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => errors.push(error.message));
  const button = name => page.getByRole('button', { name, exact: true });
  const input = name => page.getByRole('textbox', { name, exact: true });
  const openFiles = async () => {
    await page.getByText('Settings', { exact: true }).click();
    await page.getByText('Save Manager', { exact: true }).click();
    await input('New save file name').waitFor();
  };
  const save = async name => {
    await input('New save file name').fill(name);
    await button('Save as new').click();
    await button(`Rename ${name}`).waitFor();
  };
  const checkOrder = async names => {
    await page.waitForFunction(expected => {
      const rows = [...document.querySelectorAll('.focus-file-name')];
      return JSON.stringify(rows.map(row => row.getAttribute('aria-label'))) === JSON.stringify(expected);
    }, names.map(name => `Rename ${name}`));
  };
  try {
    await page.goto(`${base}/quiz.html`);
    await openFiles();
    await save('Empty');
    await button('Paste to import Focus').click();
    await input('Focus items to import').fill('日\n月\n今天');
    await button('Add to Focus').click();
    await page.getByText('Added 3 items to Focus.', { exact: true }).waitFor();
    await button('Close Focus import').click();
    await save('Review A');
    await save('Review B');
    await checkOrder(['Review B', 'Review A', 'Empty']);
    await button('Show words in Empty').click();
    await page.getByText('No words saved in this file.').waitFor();
    await button('Show words in Review A').click();
    const grid = page.getByRole('list', { name: 'Words in Review A' });
    assert.deepEqual(await grid.getByRole('listitem').allTextContents(), ['日', '月', '今天']);
    assert.equal(await grid.evaluate(el => getComputedStyle(el).display), 'grid');
    await button('Hide words in Review A').click();
    assert.equal(await grid.count(), 0);
    await button('Rename Review B').click();
    const editor = input('New name for Review B');
    await editor.fill(' ');
    assert.ok(await button('Save').isDisabled());
    await editor.press('Escape');
    await button('Rename Review B').click();
    await editor.fill('  Review C  ');
    await editor.press('Enter');
    await checkOrder(['Review C', 'Review A', 'Empty']);
    await page.getByTitle('Drag Empty to reorder').dragTo(button('Rename Review C'));
    await checkOrder(['Empty', 'Review C', 'Review A']);
    await input('Search Focus files').fill('Review');
    await button('Move Review A up').press('Enter');
    await checkOrder(['Review A', 'Review C']);
    await input('Search Focus files').fill('');
    await checkOrder(['Empty', 'Review A', 'Review C']);
    await page.reload();
    await openFiles();
    await checkOrder(['Empty', 'Review A', 'Review C']);
    assert.match(await page.locator('.focus-file[data-loaded="true"]').innerText(), /Review C/);
    await page.setViewportSize({ width: 360, height: 740 });
    await button('Show words in Review A').click();
    assert.ok(await grid.evaluate(el => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= innerWidth));
    console.log('PASS Focus files: drag, keyboard move, rename, filtered order, previews and reload');
  } finally {
    await page.close();
  }
};
