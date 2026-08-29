// middleware/rateLimiter.js
const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 Minute ka time window
  max: 5, // 1 minute mein maximum 5 requests (Testing ke liye kam rakhi hai)
  message: {
    error: 'Too many requests. Please slow down and try again after a minute.'
  },
  standardHeaders: true, // Rate limit info headers mein return karega
  legacyHeaders: false,
  // Custom Key Generator: IP ki bajaye API Key ko pehchan banayega
  keyGenerator: (req) => {
    // verifyApiKey middleware se pass hone ke baad, humein header se key mil jayegi
    return req.headers['x-api-key']; 
  }
});

module.exports = apiLimiter;