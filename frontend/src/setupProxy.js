// src/setupProxy.js
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  // Proxy API requests to backend
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://localhost:5000',
      changeOrigin: true,
      timeout: 10000,
      onError: (err, req, res) => {
        console.log('Proxy error:', err.message);
        res.status(503).json({
          success: false,
          error: 'Backend service unavailable',
          message: err.message
        });
      }
    })
  );
};