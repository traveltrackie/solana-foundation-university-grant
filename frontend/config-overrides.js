const webpack = require('webpack');

module.exports = function override(config, env) {
  // Add comprehensive Node.js polyfills
  config.resolve.fallback = {
    ...config.resolve.fallback,
    buffer: require.resolve('buffer'),
    process: require.resolve('process/browser.js'),
    crypto: require.resolve('crypto-browserify'),
    stream: require.resolve('stream-browserify'),
    util: require.resolve('util'),
    url: require.resolve('url'),
    assert: require.resolve('assert'),
    http: false,
    https: false,
    os: false,
    path: false,
    fs: false,
    net: false,
    tls: false,
    child_process: false,
  };

  // Add plugins for global polyfills
  config.plugins = [
    ...config.plugins,
    new webpack.ProvidePlugin({
      process: 'process/browser.js',
      Buffer: ['buffer', 'Buffer'],
    }),
  ];

  // Disable source maps in development for faster builds
  if (env === 'development') {
    config.devtool = false;
  }

  // Ignore all source map warnings
  config.ignoreWarnings = [
    /Failed to parse source map/,
    /source-map-loader/,
    function ignoreSourcemapsloaderWarnings(warning) {
      return (
        warning.module &&
        warning.module.resource.includes('node_modules')
      );
    },
  ];

  return config;
};