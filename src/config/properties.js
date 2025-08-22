module.exports = {
  websiteURL:
    process.env.WEBSITE_URL || require("../../properties.json").websiteURL,
  percyToken:
    process.env.PERCY_TOKEN || require("../../properties.json").percyToken,
  browserstackKey:
    process.env.BROWSERSTACK_KEY ||
    require("../../properties.json").browserstackKey,
};
