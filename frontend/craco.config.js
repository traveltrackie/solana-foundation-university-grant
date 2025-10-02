const webpack = require('webpack');

module.exports = {
  eslint: {
    enable: false,
  },
  webpack: {
    configure: (webpackConfig, { env }) => {
      // Development optimizations
      if (env === 'development') {
        // Disable source maps for faster builds
        webpackConfig.devtool = false;
        
        // Optimize chunk splitting for faster rebuilds
        webpackConfig.optimization = {
          ...webpackConfig.optimization,
          splitChunks: {
            chunks: 'all',
            cacheGroups: {
              vendor: {
                test: /[\\/]node_modules[\\/]/,
                name: 'vendors',
                chunks: 'all',
              },
            },
          },
        };

        // Additional performance optimizations
        webpackConfig.cache = {
          type: 'filesystem',
          buildDependencies: {
            config: [__filename]
          }
        };
        
        // Reduce bundle analysis overhead
        webpackConfig.stats = 'errors-warnings';
      }

      // Only provide the minimum polyfills needed for browser compatibility.
      // Narrowing this list reduces resolution time and bundle size during dev.
      webpackConfig.resolve.fallback = {
        ...webpackConfig.resolve.fallback,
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
        vm: false,
      };

      // Add plugins
      webpackConfig.plugins = [
        ...webpackConfig.plugins,
        new webpack.ProvidePlugin({
          process: 'process/browser.js',
          Buffer: ['buffer', 'Buffer'],
        }),
      ];

      // Ignore source map warnings from node_modules
      webpackConfig.ignoreWarnings = [
        function ignoreSourcemapsloaderWarnings(warning) {
          return (
            warning.module &&
            warning.module.resource.includes('node_modules') &&
            warning.details &&
            warning.details.includes('source-map-loader')
          );
        },
        // Ignore all source map warnings
        /Failed to parse source map/,
        /source-map-loader/,
      ];

      return webpackConfig;
    },
  },
  devServer: {
    // Development server optimizations
    compress: true,
    hot: true,
    liveReload: false, // Use hot reload instead
    watchFiles: {
      paths: ['src/**/*'],
      options: {
        usePolling: false,
        interval: 1000,
      },
    },
  },
};