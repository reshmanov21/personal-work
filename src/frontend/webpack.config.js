const webpack = require('webpack');

module.exports = {
  module: {
    rules: [
      {
        test: /\.scss$/,
        loader: 'postcss-loader',
        options: {
          ident: 'postcss',
          syntax: 'postcss-scss',
          plugins: () => [require('tailwindcss'), require('autoprefixer')],
        },
      },
    ],
  },

  // TODO: Enable when @angular-builders/custom-webpack is out of beta and fixes
  // the issue with angular not loading when chunked

  // // source: https://medium.com/hackernoon/the-100-correct-way-to-split-your-chunks-with-webpack-f8a9df5b7758
  // optimization: {
  //   runtimeChunk: 'single',
  //   splitChunks: {
  //     chunks: 'all',
  //     maxInitialRequests: Infinity,
  //     minSize: 0,
  //     cacheGroups: {
  //       angular: {
  //         test: /[\\/]node_modules[\\/](@angular)(.*?)([\\/]|$)/,
  //         name: 'angular',
  //       },
  //       d3: {
  //         test: /[\\/]node_modules[\\/](d3)(.*?)([\\/]|$)/,
  //         name: 'npm.d3',
  //       },
  //       vendor: {
  //         test: /[\\/]node_modules[\\/]/,
  //         priority: -10,
  //         name(module) {
  //           // get the name. E.g. node_modules/packageName/not/this/part.js
  //           // or node_modules/packageName
  //           const packageName = module.context.match(
  //             /[\\/]node_modules[\\/](.*?)([\\/]|$)/
  //           )[1];

  //           // npm package names are URL-safe, but some servers don't like @ symbols
  //           return `npm.${packageName.replace('@', '')}`;
  //         },
  //       },
  //     },
  //   },
  // }
};
