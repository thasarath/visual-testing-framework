const fs = require("fs");
const { PNG } = require("pngjs");
const pixelmatch = require("pixelmatch").default;

function compareImages(
  screenshotPath,
  baselinePath,
  diffPath,
  threshold = 0.1,
) {
  const img1 = PNG.sync.read(fs.readFileSync(screenshotPath));
  const img2 = PNG.sync.read(fs.readFileSync(baselinePath));
  const { width, height } = img1;
  const diff = new PNG({ width, height });

  const numDiffPixels = pixelmatch(
    img1.data,
    img2.data,
    diff.data,
    width,
    height,
    { threshold },
  );
  const percentDiff = numDiffPixels / (width * height);

  fs.writeFileSync(diffPath, PNG.sync.write(diff));
  return percentDiff;
}

module.exports = { compareImages };
