const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './browser-tests',
    workers: 1,
    timeout: 60000,
    use: {
        baseURL: 'http://127.0.0.1:3000',
        browserName: 'chromium',
        viewport: { width: 1440, height: 1000 },
        trace: 'retain-on-failure'
    },
    webServer: {
        command: 'npm start',
        url: 'http://127.0.0.1:3000/api/health',
        reuseExistingServer: false,
        timeout: 30000
    }
});
