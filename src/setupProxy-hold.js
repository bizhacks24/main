const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
    // Proxy for Server 1 (e.g., on port 8880), handles MySQL Database
    app.use(
        '/api-bernales',
        createProxyMiddleware({
            target: 'http://localhost:8880', // Target server for this context
            changeOrigin: true,
        })
    );

    // Proxy for Server 2 (e.g., on port 8888), handles SMS Dinstar
    app.use(
        '/api-bernales-sms',
        createProxyMiddleware({
            target: 'http://localhost:8888', // Target server for this context
            changeOrigin: true,
        })
    );
};
