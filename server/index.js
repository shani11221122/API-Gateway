const express = require('express');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const apiKeyRoutes = require('./routes/apiKeyRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const { createProxyMiddleware } = require('http-proxy-middleware');
const http = require('http'); // Naya import: WebSocket ke liye
const { Server } = require('socket.io'); // Naya import: Socket.IO
const verifyApiKey = require('./middleware/apiKeyAuth');
const apiLimiter = require('./middleware/rateLimiter');





const prisma = new PrismaClient();
const app = express();
app.use(cors());
// Socket.IO server setup (Express server ko WebSockets se jorna)
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // Aapke frontend ka URL (Vite)
    methods: ["GET", "POST"]
  }
});

// Socket.io connection test
io.on('connection', (socket) => {
  console.log('⚡ A user connected to Dashboard:', socket.id);
});



// Test route to verify the database connection
app.get('/api/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});
// Parse JSON bodies for local API routes ONLY. Do NOT put express.json()
// before the proxy middleware (see below): it consumes the request stream,
// which makes it impossible for the proxy to forward POST/PUT/PATCH bodies.
app.use('/api', express.json());

// Mount the local API routes
app.use('/api/auth', authRoutes);
app.use('/api/keys', apiKeyRoutes);
app.use('/api/analytics', analyticsRoutes);

// Using dummyjson as an alternative test target
const TARGET_URL = 'https://dummyjson.com'; 

app.use(
  '/v1', 
  verifyApiKey, 
  apiLimiter,   
  createProxyMiddleware({ 
    target: TARGET_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/v1': '', 
    },
    // 1. Jab request successfully target se wapas aaye
    onProxyRes: async (proxyRes, req, res) => {
      const responseTime = Date.now() - req.startTime;
      
      try {
        await prisma.requestLog.create({
          data: {
            apiKeyId: req.apiKey.id,      // VerifyApiKey middleware se mili
            endpoint: req.originalUrl,    // Maslan: /v1/users
            method: req.method,           // GET, POST, etc.
            statusCode: proxyRes.statusCode,
            responseTime: responseTime
          }
        });
        console.log(`✅ Log Saved: ${req.method} ${req.originalUrl} | Status: ${proxyRes.statusCode} | Time: ${responseTime}ms`);

        // NAYI LINE: Dashboard ko live update signal bhejein (sirf us user ka)
        io.emit(`live_update_${req.apiKey.userId}`);
      } catch (dbError) {
        console.error("❌ Analytics Save Error:", dbError.message);
      }
    },
    // 2. Jab target server down ho ya proxy fail ho jaye
    onError: async (err, req, res) => {
      const responseTime = Date.now() - (req.startTime || Date.now());
      
      if (req.apiKey) {
        try {
          await prisma.requestLog.create({
            data: {
              apiKeyId: req.apiKey.id,
              endpoint: req.originalUrl,
              method: req.method,
              statusCode: 502, // Bad Gateway
              responseTime: responseTime
            }
          });
        } catch (dbError) {
           console.error("❌ Error Log Save Error:", dbError.message);
        }
        // NAYI LINE: Failed request bhi live update trigger karein
        io.emit(`live_update_${req.apiKey.userId}`);
      }
      console.error("🔥 PROXY ERROR:", err.message);
      res.status(502).json({ error: 'Proxy failed to reach target', details: err.message });
    }
  })
);
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`API Gateway Server running on port http://localhost:${PORT}`);
});