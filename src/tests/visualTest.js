const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
const { percySnapshot } = require("@percy/puppeteer");
const properties = require("../../properties.json");
const viewports = require("../config/viewports");
const routes = require("../config/routes");
const { compareImages } = require("../utils/imageUtils");
const { generateHtmlReport } = require("../utils/reportUtils");

const resultsDir = path.join(__dirname, "..", "visual-results");
if (!fs.existsSync(resultsDir)) {
    fs.mkdirSync(resultsDir, { recursive: true });
}

(async () => {
    let failed = 0;
    try {
        const browser = await puppeteer.launch();
        const reportResults = [];
        const buildSuffix = Date.now();

        for (const route of routes) {
            for (const vp of viewports) {
                const page = await browser.newPage();
                await page.setViewport({ width: vp.width, height: vp.height });
                const url = properties.websiteURL.replace(/\/$/, "") + route.path;
                await page.goto(url, { waitUntil: "networkidle2" });
                await page.waitForSelector("body");
                await new Promise((resolve) => setTimeout(resolve, 6000));
                await page.waitForSelector("img");

                const snapshotName = `${route.name} - ${vp.name} - ${buildSuffix}`;
                await percySnapshot(page, snapshotName);

                const screenshotPath = path.join(
                    resultsDir,
                    `${route.name}-${vp.name}.png`,
                );
                await page.screenshot({ path: screenshotPath });

                const baselinePath = path.join(
                    resultsDir,
                    `baseline-${route.name}-${vp.name}.png`,
                );
                const diffPath = path.join(
                    resultsDir,
                    `diff-${route.name}-${vp.name}.png`,
                );
                const threshold = 0.05;

                if (!fs.existsSync(baselinePath)) {
                    fs.copyFileSync(screenshotPath, baselinePath);
                    console.log(
                        `Baseline image for ${route.name} [${vp.name}] created. Please re-run the test.`,
                    );
                    reportResults.push({
                        route: route.name,
                        viewport: vp.name,
                        status: "BASELINE CREATED",
                        percentDiff: 0,
                        baseline: `baseline-${route.name}-${vp.name}.png`,
                        actual: `${route.name}-${vp.name}.png`,
                        diff: null,
                    });
                    await page.close();
                    continue;
                }

                const percentDiff = compareImages(
                    screenshotPath,
                    baselinePath,
                    diffPath,
                    0.1,
                );

                let status;
                if (percentDiff <= threshold) {
                    status = "PASS";
                    console.log(
                        `\x1b[32mTEST PASS [${route.name}][${vp.name}]:\x1b[0m Images match within threshold (${(percentDiff * 100).toFixed(2)}% different)`,
                    );
                } else {
                    status = "FAIL";
                    console.log(
                        `\x1b[31mTEST FAIL [${route.name}][${vp.name}]:\x1b[0m Images differ by ${(percentDiff * 100).toFixed(2)}%. See diff-${route.name}-${vp.name}.png`,
                    );
                }

                reportResults.push({
                    route: route.name,
                    viewport: vp.name,
                    status,
                    percentDiff: (percentDiff * 100).toFixed(2),
                    baseline: `baseline-${route.name}-${vp.name}.png`,
                    actual: `${route.name}-${vp.name}.png`,
                    diff: `diff-${route.name}-${vp.name}.png`,
                });

                await page.close();
            }
        }

        await browser.close();

        generateHtmlReport(reportResults, resultsDir);

        const passed = reportResults.filter((r) => r.status === "PASS").length;
        const failedCount = reportResults.filter((r) => r.status === "FAIL").length;
        console.log(`\nSummary: ${passed} passed, ${failedCount} failed.`);
    } catch (err) {
        console.error("Test run failed:", err);
        failed = 1;
    } finally {
        process.exit(failed);
    }
})();
