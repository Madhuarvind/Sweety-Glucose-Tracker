const { test, expect } = require('@playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const screenshots = path.resolve(__dirname, '../artifacts/screenshots');

test('demo user can manage readings, view reports and register a private account', async ({ page }) => {
    if (!process.env.DEMO_PASSWORD) throw new Error('Seed a disposable local app database and set DEMO_PASSWORD.');
    await fs.mkdir(screenshots, { recursive: true });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    await page.screenshot({ path: path.join(screenshots, '01-login.png'), fullPage: true });

    await page.getByLabel('Email address').fill('demo@example.com');
    await page.getByLabel('Password', { exact: true }).fill(process.env.DEMO_PASSWORD);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Hello, Demo.' })).toBeVisible();
    await expect(page.getByText('4 / 4 recorded', { exact: true })).toBeVisible();
    await page.screenshot({ path: path.join(screenshots, '02-dashboard.png'), fullPage: true });
    await page.getByRole('button', { name: '+ Add reading', exact: true }).click();
    await page.getByLabel('Glucose value (mg/dl)').fill('130');
    await page.getByRole('button', { name: 'Save reading' }).click();
    await expect(page.getByRole('alert')).toContainText('You can add only 4 readings per day.');
    await page.getByRole('button', { name: 'Close', exact: true }).click();

    await page.reload();
    await expect(page.getByText('4 / 4 recorded', { exact: true })).toBeVisible();

    await page.getByLabel('Selected date').fill('2024-07-01');
    await expect(page.getByText('0 / 4 recorded', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: '+ Add reading', exact: true }).click();
    const save = page.getByRole('button', { name: 'Save reading' });
    await save.click();
    await expect(page.getByRole('alert')).toContainText('Please enter a glucose value.');
    await page.getByLabel('Glucose value (mg/dl)').fill('39');
    await save.click();
    await expect(page.getByRole('alert')).toContainText('Value must be between 40 and 600 mg/dl.');
    await page.screenshot({ path: path.join(screenshots, '03-validation.png'), fullPage: true });
    await page.getByLabel('Glucose value (mg/dl)').fill('120');
    await page.getByLabel('Date', { exact: true }).fill('9999-12-31');
    await save.click();
    await expect(page.getByRole('alert')).toContainText('Date cannot be in the future.');
    await page.getByLabel('Date', { exact: true }).fill('2024-07-01');
    await save.click();
    await expect(page.getByRole('status').filter({ hasText: 'Reading saved.' })).toBeVisible();
    await expect(page.getByText('1 / 4 recorded', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: '+ Add reading', exact: true }).click();
    await page.getByLabel('Glucose value (mg/dl)').fill('130');
    await save.click();
    await expect(page.getByRole('alert')).toContainText('reading for this date');
    await page.getByRole('button', { name: 'Close', exact: true }).click();

    await page.getByRole('button', { name: 'Readings', exact: true }).click();
    await page.getByRole('combobox', { name: 'Show readings', exact: true }).selectOption('selected');
    await expect(page.getByRole('cell', { name: '120', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await page.getByLabel('Glucose value (mg/dl)').fill('125');
    await save.click();
    await expect(page.getByRole('cell', { name: '125', exact: true })).toBeVisible();
    await page.screenshot({ path: path.join(screenshots, '04-readings.png'), fullPage: true });

    await page.getByRole('button', { name: 'Reports', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Daily report' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Month-to-date report' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Monthly report' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '125', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Today', exact: true }).click();
    await expect(page.getByRole('cell', { name: '98', exact: true })).toBeVisible();
    await page.screenshot({ path: path.join(screenshots, '05-reports.png'), fullPage: true });

    await page.getByLabel('Selected date').fill('2024-07-01');
    await page.getByRole('button', { name: 'Readings', exact: true }).click();
    await expect(page.getByRole('cell', { name: '125', exact: true })).toBeVisible();
    page.once('dialog', dialog => dialog.accept());
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page.getByText('No readings yet. Add a glucose reading to get started.')).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Dashboard', exact: true }).click();
    await page.getByRole('button', { name: 'Today', exact: true }).click();
    await expect(page.getByText('4 / 4 recorded', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.screenshot({ path: path.join(screenshots, '07-mobile-dashboard.png'), fullPage: true });
    await page.setViewportSize({ width: 1440, height: 1000 });

    await page.getByRole('button', { name: 'Sign out', exact: true }).click();
    await page.getByRole('button', { name: 'Create account', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
    await page.screenshot({ path: path.join(screenshots, '06-signup.png'), fullPage: true });
    await page.getByLabel('Full name').fill('Browser Tester');
    await page.getByLabel('Email address').fill('browser-' + Date.now() + '@example.com');
    await page.getByLabel('Password', { exact: true }).fill('Browser-test-only123!');
    await page.getByRole('button', { name: 'Create account', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Hello, Browser.' })).toBeVisible();
    await expect(page.getByText('0 / 4 recorded', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Sign out', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
});

test('monthly trend, calendar navigation and CSV export work in the browser', async ({ page }) => {
    await fs.mkdir(screenshots, { recursive: true });
    await page.goto('/');
    await page.getByLabel('Email address').fill('demo@example.com');
    await page.getByLabel('Password', { exact: true }).fill(process.env.DEMO_PASSWORD);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Monthly glucose trends' })).toBeVisible();
    const dateInput = page.getByLabel('Selected date');
    const today = await dateInput.inputValue();
    const yesterday = new Date(Date.parse(today + 'T00:00:00Z') - 86400000).toISOString().slice(0, 10);
    await page.getByRole('button', { name: 'Previous day', exact: true }).click();
    await expect(dateInput).toHaveValue(yesterday);
    await page.getByRole('button', { name: 'Next day', exact: true }).click();
    await expect(dateInput).toHaveValue(today);
    await expect(page.getByRole('button', { name: 'Next day', exact: true })).toBeDisabled();
    await expect(page.getByRole('img', { name: /Month to date glucose trend/ })).toBeVisible();
    await page.getByRole('button', { name: 'Previous month', exact: true }).click();
    await expect(page.getByRole('img', { name: /Previous month glucose trend/ })).toBeVisible();
    await page.getByRole('combobox', { name: 'Inspect recorded day' }).selectOption({ index: 0 });
    await page.getByText('View exact daily values', { exact: true }).click();
    await expect(page.getByRole('table')).toBeVisible();
    await page.getByText('View exact daily values', { exact: true }).click();
    await page.getByRole('region', { name: 'Monthly glucose trends' }).screenshot({ path: path.join(screenshots, '08-monthly-trends.png') });

    await page.getByRole('button', { name: 'Reports', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Export readings' })).toBeVisible();
    await page.getByRole('combobox', { name: 'Export period', exact: true }).selectOption('daily');
    const downloadButton = page.getByRole('button', { name: /Download CSV/ });
    const [download] = await Promise.all([page.waitForEvent('download'), downloadButton.click()]);
    expect(download.suggestedFilename()).toBe('sweety-daily-' + today + '.csv');
    const csv = await fs.readFile(await download.path(), 'utf8');
    expect(csv).toContain('Date,Time slot,Glucose (mg/dl)');
    expect(csv).toContain('"' + today + '","Morning (fasting)","98"');
    expect(csv.trim().split('\n')).toHaveLength(5);
    expect(csv).not.toContain('demo@example.com');
    await page.screenshot({ path: path.join(screenshots, '09-report-export.png'), fullPage: true });
    await dateInput.fill('2022-02-02');
    await expect(page.getByText('No trend data for this period. Record a measurement to begin.')).toBeVisible();
    await expect(downloadButton).toBeDisabled();
});

test('active views request only their own data', async ({ page }) => {
    const requests = [];
    page.on('request', req => {
        if (req.method() !== 'GET') return;
        const url = new URL(req.url());
        if (url.pathname === '/api/reports' || url.pathname === '/api/readings') requests.push(url.pathname);
    });
    await page.goto('/');
    await page.getByLabel('Email address').fill('demo@example.com');
    await page.getByLabel('Password', { exact: true }).fill(process.env.DEMO_PASSWORD);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Monthly glucose trends' })).toBeVisible();
    expect(requests).toContain('/api/reports');
    expect(requests).not.toContain('/api/readings');
    const reportRequests = requests.filter(path => path === '/api/reports').length;
    await page.getByRole('button', { name: 'Reports', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Export readings' })).toBeVisible();
    expect(requests.filter(path => path === '/api/reports')).toHaveLength(reportRequests);
    await page.getByRole('button', { name: 'Readings', exact: true }).click();
    await expect(page.getByRole('combobox', { name: 'Show readings' })).toBeVisible();
    expect(requests).toContain('/api/readings');
    expect(requests.filter(path => path === '/api/reports')).toHaveLength(reportRequests);
});
