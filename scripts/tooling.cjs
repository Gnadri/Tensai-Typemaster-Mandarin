const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
// Reuse existing build tools without copying hundreds of MB into the fork.
// An independent checkout can install its own tools with npm ci.
const modules = [path.join(root, 'node_modules'), path.resolve(root, '../TensaiTypemaster/node_modules')]
  .find(dir => fs.existsSync(path.join(dir, 'webpack/package.json')));
if (!modules) throw new Error('Build tools missing. Run npm ci in Tensai Typemaster Mandarin ver.');
const resolveTool = name => require.resolve(name, { paths: [modules] });
module.exports = { root, modules, resolveTool };
