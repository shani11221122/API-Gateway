// middleware/apiKeyAuth.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verifyApiKey(req, res, next) {
  // Look for the API key in the custom headers
  const apiKey = req.headers['x-api-key'];

  if (!apiKey) {
    return res.status(401).json({ error: 'API Key is missing. Please provide an x-api-key header.' });
  }

  try {
    // Check if the key exists in our database
    const validKey = await prisma.apiKey.findUnique({ 
        where: { key: apiKey } 
    });

    if (!validKey) {
      return res.status(403).json({ error: 'Invalid API Key.' });
    }

    // Save the key details in the request object for future use (Rate Limiting & Logging)
    req.apiKey = validKey;
    req.startTime = Date.now();
    next(); // Key is valid, move to the next step
  } catch (error) {
    console.error("🔥 Prisma Database Error:", error.message);
    res.status(500).json({ error: 'Internal Server Error while verifying API key.' });
  }
}

module.exports = verifyApiKey;