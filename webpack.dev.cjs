const path = require('path');
const { merge } = require('webpack-merge');
const common = require('./webpack.common');

module.exports = merge(common, {
  mode: 'development',
  entry: './src/index.js',
  devServer: {
    static: {
      directory: path.resolve(__dirname, 'dist'),
      publicPath: '/homework-rxjs/',
    },
    port: 8080,
    proxy: {
      '/messages': 'http://localhost:9999',
    },
  },
});
