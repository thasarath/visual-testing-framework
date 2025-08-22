const fs = require("fs");
const path = require("path");

function generateHtmlReport(reportResults, resultsDir) {
  let html = `
    <html>
    <head>
        <title>Visual Test Report</title>
        <style>
            body { font-family: Arial, sans-serif; }
            .pass { color: green; }
            .fail { color: red; }
            .baseline { color: blue; }
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #ccc; padding: 8px; text-align: center; }
        </style>
    </head>
    <body>
        <h2>Visual Test Report</h2>
        <table>
            <tr>
                <th>Viewport</th>
                <th>Status</th>
                <th>Difference (%)</th>
                <th>Baseline</th>
                <th>Actual</th>
                <th>Diff</th>
            </tr>
    `;

  for (const result of reportResults) {
    html += `
        <tr>
            <td>${result.viewport}</td>
            <td class="${result.status === "PASS" ? "pass" : result.status === "FAIL" ? "fail" : "baseline"}">${result.status}</td>
            <td>${result.percentDiff}</td>
            <td>${result.baseline ? `<img src="${result.baseline}" width="200"/>` : ""}</td>
            <td>${result.actual ? `<img src="${result.actual}" width="200"/>` : ""}</td>
            <td>${result.diff ? `<img src="${result.diff}" width="200"/>` : ""}</td>
        </tr>
        `;
  }

  html += `
        </table>
    </body>
    </html>
    `;

  fs.writeFileSync(path.join(resultsDir, "report.html"), html);
  console.log(
    `Visual test report generated at ${path.join(resultsDir, "report.html")}`,
  );
}

module.exports = { generateHtmlReport };
