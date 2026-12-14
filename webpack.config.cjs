const fs = require('fs');
const path = require('path');
const { root, modules, resolveTool } = require('./scripts/tooling.cjs');
const HtmlWebpackPlugin = require(resolveTool('html-webpack-plugin'));

module.exports = {
  mode: 'production',
  devtool: false,
  optimization: {
    splitChunks: {
      cacheGroups: {
        mandarin: { test: /[\\/]data[\\/](mandarin\.ts|hsk\.txt)$/, name: 'mandarin', chunks: 'all', enforce: true },
      },
    },
  },
  entry: { quiz: './index.web.js', popup: './popup.js' },
  output: { path: path.join(root, 'dist'), publicPath: '', filename: '[name].bundle.js', clean: true },
  resolve: {
    extensions: ['.web.tsx', '.web.ts', '.tsx', '.ts', '.web.js', '.js'],
    modules: [modules, 'node_modules'],
    alias: { 'react-native$': 'react-native-web' },
  },
  module: {
    rules: [{ test: /\.txt$/i, type: 'asset/source' }, {
      test: /\.[jt]sx?$/,
      exclude: /node_modules/,
      use: {
        loader: resolveTool('babel-loader'),
        options: {
          babelrc: false,
          configFile: false,
          presets: [
            [resolveTool('@babel/preset-env'), { targets: { chrome: '120' }, modules: false }],
            resolveTool('@babel/preset-react'),
            resolveTool('@babel/preset-typescript'),
          ],
          plugins: [resolveTool('babel-plugin-react-native-web')],
        },
      },
    }],
  },
  plugins: [
    ...['quiz', 'popup'].map(name => new HtmlWebpackPlugin({
      template: path.join(root, `public/${name}.html`), filename: `${name}.html`, chunks: [name],
    })),
    {
      apply(compiler) {
        compiler.hooks.thisCompilation.tap('MandarinManifest', compilation => {
          compilation.hooks.processAssets.tap({
            name: 'MandarinManifest', stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL,
          }, () => {
            compilation.emitAsset('manifest.json', new compiler.webpack.sources.RawSource(
              fs.readFileSync(path.join(root, 'manifest.json')),
            ));
            for (const name of fs.readdirSync(path.join(root, 'assets'))) {
              compilation.emitAsset(name, new compiler.webpack.sources.RawSource(
                fs.readFileSync(path.join(root, 'assets', name)),
              ));
            }
          });
        });
      },
    },
  ],
};
