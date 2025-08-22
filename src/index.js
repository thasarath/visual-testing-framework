const fs = require("fs");
const path = require("path");
const properties = require("./config/properties");
const visualTest = require("./tests/visualTest");

const runVisualTestingFramework = async () => {
  try {
    console.log("Starting visual testing framework...");

    // Load configurations
    const { websiteUrl, percyToken } = properties;

    if (!websiteUrl || !percyToken) {
      throw new Error("Website URL and Percy token must be configured.");
    }

    console.log(`Running visual tests on: ${websiteUrl}`);

    // Trigger visual tests
    await visualTest.runTests(websiteUrl, percyToken);

    console.log("Visual testing completed.");
  } catch (error) {
    console.error("Error running visual testing framework:", error);
  }
};

runVisualTestingFramework();
