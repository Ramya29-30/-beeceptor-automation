const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false, channel: 'chrome' });
  const context = await browser.newContext({ storageState: 'auth.json' });
  const page = await context.newPage();

  await page.goto('https://beeceptor.com/');
  await page.getByRole('link', { name: 'Your Endpoints' }).click();
  await page.getByRole('link', { name: '#ram-api' }).click();

  await page.locator('.bi.bi-chevron-down.chevron').first().click();
  await page.getByRole('button', { name: 'Add A Mock Rule' }).click();
  await page.getByRole('button', { name: 'Next →' }).click();
  await page.getByRole('button', { name: '×' }).click();

  await page.getByRole('button', { name: 'Toggle Dropdown' }).click();
  await page.getByRole('link', { name: ' New Callout Rule' }).click();

  await page.locator('#v2CollapseOne').getByRole('combobox').selectOption('async');

  await page.getByRole('combobox').nth(3).selectOption('POST');
  await page.getByRole('textbox', { name: 'https://your-webhook-endpoint' })
    .fill('https://webhook.site/9902ee25-4f1b-4259-b39a-736442cdf440');
  await page.getByRole('combobox').nth(4).selectOption('forward');

  await page.getByRole('button', { name: ' Save' }).click();

  console.log('✅ Rule created and saved');

  await page.waitForTimeout(3000);
  await browser.close();
})();