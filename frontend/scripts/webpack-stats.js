// scripts/webpack-stats.js
// Generates webpack stats (production config) and a small modules summary.
// Run from the frontend folder: node scripts/webpack-stats.js

const webpack = require('webpack');
const fs = require('fs');

function log(...args){ console.log.apply(console, args); }

(async function main(){
  try {
    log('Working directory:', process.cwd());
    log('Node version:', process.version);
    log('Creating production webpack config via react-scripts...');

    let configFactory;
    try {
      configFactory = require('react-scripts/config/webpack.config');
    } catch (reqErr) {
      console.error('Failed to require react-scripts webpack config.');
      console.error('Require error:', reqErr && reqErr.stack ? reqErr.stack : reqErr);
      throw reqErr;
    }

    const config = configFactory('production');

    // Enable profile on the config to collect more detailed metrics
    config.profile = true;

    log('Starting webpack compiler (this will run a full production build)...');
    const compiler = webpack(config);

    compiler.run((err, stats) => {
      if (err) {
        console.error('Webpack fatal error:', err);
        process.exit(2);
      }

      if (!stats) {
        console.error('No stats returned from webpack');
        process.exit(3);
      }

      const info = stats.toJson({
        all: false,
        assets: true,
        chunks: true,
        modules: true,
        warnings: true,
        errors: true,
        timings: true,
      });

      fs.writeFileSync('stats.json', JSON.stringify(info, null, 2));
      log('Wrote stats.json (trimmed).');

      // Create a small modules summary for quick scanning
      const modules = (info.modules || []).map(m => ({
        id: m.id,
        name: m.name || m.identifier,
        size: m.size || 0,
        chunks: m.chunks || []
      }));

      modules.sort((a, b) => (b.size || 0) - (a.size || 0));
      const top = modules.slice(0, 50);
      fs.writeFileSync('modules-summary.json', JSON.stringify(top, null, 2));
      log('Wrote modules-summary.json (top 50 modules by size).');

      if ((info.warnings || []).length) {
        console.warn('Build produced warnings:', info.warnings.length);
      }
      if ((info.errors || []).length) {
        console.error('Build produced errors:', info.errors.length);
      }

      compiler.close(err2 => {
        if (err2) console.error('Error closing compiler:', err2);
        log('Done.');
        process.exit(0);
      });
    });
  } catch (e) {
  console.error('Failed to run stats script:');
  console.error(e && e.stack ? e.stack : e);
  process.exit(1);
  }
})();
