const { chromium } = require('playwright');

const WEBHOOK_TOKEN = 'b0c496ee-e2c5-43c9-ada1-5fb8a2d7916d';
const ENDPOINT_URL = 'https://ram-api.free.beeceptor.com/';

(async () => {
  const browser = await chromium.launch({ headless: false, channel: 'chrome', slowMo: 500 });
  const context = await browser.newContext({ storageState: 'auth.json' });
  const page = await context.newPage();

  // ===== STEP 1: CREATE THE RULE =====
  console.log('Step 1: Creating mock rule...');
  await page.goto('https://app.beeceptor.com/console/ram-api');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(2000);

  await page.locator('.bi.bi-chevron-down.chevron').first().click();
  await page.getByRole('button', { name: 'Add A Mock Rule' }).click();
  await page.getByRole('button', { name: 'Next →' }).click();
await page.screenshot({ path: 'debug-before-x.png', fullPage: true });

  await page.getByRole('button', { name: '×' }).click();
  await page.getByRole('button', { name: 'Toggle Dropdown' }).click();
  await page.getByRole('link', { name: ' New Callout Rule' }).click();

  await page.locator('#v2CollapseOne').getByRole('combobox').selectOption('async');
  await page.getByRole('combobox').nth(3).selectOption('POST');
  await page.getByRole('textbox', { name: 'https://your-webhook-endpoint' })
    .fill(`https://webhook.site/${WEBHOOK_TOKEN}`);
  await page.getByRole('combobox').nth(4).selectOption('custom');
  await page.locator('#v2CollapseTwo textarea').fill('{"test": "automated-verification"}');

  await page.getByRole('button', { name: ' Save' }).click();
  console.log('✅ Rule created');
  await page.waitForTimeout(2000);

  // ===== STEP 2: TRIGGER THE ENDPOINT =====
  console.log('Step 2: Triggering endpoint...');
  const triggerPage = await context.newPage();
  await triggerPage.goto(ENDPOINT_URL);
  const content = await triggerPage.textContent('body');
  console.log('Instant response:', content);
  await triggerPage.close();

  // ===== STEP 3: VERIFY THE CALLOUT =====
  console.log('Step 3: Verifying callout...');
  await page.waitForTimeout(6000);
  const response = await page.request.get(
    `https://webhook.site/token/${WEBHOOK_TOKEN}/requests?sorting=newest&per_page=1`
  );
  const data = await response.json();
  const latest = data.data[0];
  console.log(`Latest request: ${latest.method} at ${latest.created_at}`);

  if (latest.method === 'POST') {
    console.log('✅ SUCCESS: Callout verified');
  } else {
    console.log('❌ FAILED: No POST callout detected');
  }

  
 // ===== STEP 4: CLEANUP =====
console.log('Step 4: Cleaning up (deleting rule)...');
await page.goto('https://app.beeceptor.com/console/ram-api');
await page.keyboard.press('Escape');
await page.waitForTimeout(2000);
await page.locator('a').filter({ hasText: /^Mock Rules \(\d+\)/ }).click();
await page.waitForTimeout(1000);

// Delete all existing rules, one at a time
let deleteButtons = await page.getByRole('button', { name: 'Delete rule' }).count();
while (deleteButtons > 0) {
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Delete rule' }).first().click();
  await page.waitForTimeout(1000);
  deleteButtons = await page.getByRole('button', { name: 'Delete rule' }).count();
}
console.log('✅ All rules deleted');

await page.waitForTimeout(2000);
await browser.close();
console.log('Done!');
process.exit(0);
})();