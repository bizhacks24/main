const { createProxyMiddleware } = require('http-proxy-middleware');


// if (process.env.REACT_APP_NODE_ENV === 'development') {
        // for localhost setting
        module.exports = function (app) {
                
                // Proxy for Server 1 (e.g., on port 8880), handles MySQL Dbaase
                app.use(
                    '/api-eportal',
                    createProxyMiddleware({
                        target: 'http://localhost:8825/api-eportal',
                        changeOrigin: true,
                    })
                );
                
                
                // ✅ Proxy WebSocket (Socket.IO) connections
                app.use(
                    "/socket.io",
                    createProxyMiddleware({
                    target: "http://localhost:8825",
                    changeOrigin: true,
                     ws: true, // ✅ Enable WebSocket proxying
                    })
                );

       };

