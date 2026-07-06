const { chromium } = require('playwright');

const WEBHOOK_TOKEN = 'b0c496ee-e2c5-43c9-ada1-5fb8a2d7916d';
const ENDPOINT_URL = 'https://ram-api.free.beeceptor.com/';

(async () => {
  const browser = await chromium.launch({ headless: false, channel: 'chrome', slowMo: 600 });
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

let content;
for (let attempt = 1; attempt <= 3; attempt++) {
  try {
    await triggerPage.goto(ENDPOINT_URL, { timeout: 15000 });
    content = await triggerPage.textContent('body');
    break; // success, exit the retry loop
  } catch (err) {
    console.log(`Attempt ${attempt} failed: ${err.message}`);
    if (attempt === 3) throw err; // give up after 3 tries
    await triggerPage.waitForTimeout(3000); // wait before retrying
  }
}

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
  console.log(latest.method === 'POST'
    ? '✅ SUCCESS: Callout verified'
    : '❌ FAILED: No POST callout detected');

// ===== STEP 4: CLEANUP =====
console.log('Step 4: Cleaning up (deleting rule)...');
await page.goto('https://app.beeceptor.com/console/ram-api');
await page.keyboard.press('Escape');
await page.waitForTimeout(2000);

await page.locator('a').filter({ hasText: /^Mock Rules \(\d+\)/ }).click();
await page.waitForTimeout(1500);

// Debug: screenshot so we can see the rule list right before deleting
await page.screenshot({ path: 'debug-before-delete.png', fullPage: true });

// Broader selector: try role+name AND icon-based AND title-based, combined
const deleteSelector = 'button:has-text("Delete rule"), button:has(i.bi-trash), button:has(svg[class*="trash"]), [title="Delete rule"], button.btn:has(i[class*="trash"])';

let deleteButtons = await page.locator(deleteSelector).count();
console.log(`Found ${deleteButtons} delete button(s)`);

let attempts = 0;
while (deleteButtons > 0 && attempts < 10) {
  attempts++;
  console.log(`Deleting... (${deleteButtons} remaining, attempt ${attempts})`);

  page.once('dialog', dialog => {
    console.log(`Dialog appeared: "${dialog.message()}" — accepting`);
    dialog.accept();
  });

  await page.locator(deleteSelector).first().click({ force: true });
  await page.waitForTimeout(1500);

  deleteButtons = await page.locator(deleteSelector).count();
  console.log(`After click: ${deleteButtons} button(s) remain`);
}

await page.screenshot({ path: 'debug-after-delete.png', fullPage: true });
console.log(deleteButtons === 0 ? '✅ All rules deleted' : `⚠️ ${deleteButtons} rule(s) still remain`);

  await page.waitForTimeout(2000);
  await browser.close();
  console.log('Done!');
  process.exit(0);
})();