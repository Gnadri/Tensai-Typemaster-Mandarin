// Match webpack's asset/source imports in Jest.
module.exports = {
  process(text) {
    return { code: `module.exports = ${JSON.stringify(text)};` };
  },
};
