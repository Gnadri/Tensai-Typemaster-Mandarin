const path = require('path');
const { modules, resolveTool } = require('./scripts/tooling.cjs');
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.ts', '**/tests/**/*.test.tsx'],
  moduleDirectories: [modules, 'node_modules'],
  moduleNameMapper: {
    '^react-native$': path.join(modules, 'react-native-web'),
    '^react-native-svg$': '<rootDir>/mobile/src/web/svg.tsx',
  },
  transform: { '^.+\\.txt$': '<rootDir>/scripts/text-transform.cjs', '^.+\\.[jt]sx?$': [resolveTool('babel-jest'), {
    configFile: false, babelrc: false,
    presets: ['@babel/preset-env', '@babel/preset-react', '@babel/preset-typescript'].map(resolveTool),
  }] },
};
