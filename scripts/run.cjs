const { spawnSync } = require('child_process');
const { root, resolveTool } = require('./tooling.cjs');
const isTest = process.argv[2] === 'test';
const args = isTest
  ? [resolveTool('jest/bin/jest'), '--config', 'jest.config.cjs', '--runInBand']
  : [resolveTool('webpack-cli/bin/cli.js'), '--config', 'webpack.config.cjs', '--mode', 'production'];
const result = spawnSync(process.execPath, [...args, ...process.argv.slice(3)], { cwd: root, stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
