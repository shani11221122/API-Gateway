// routes/apiKeyRoutes.js
const express = require('express');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all API keys for the logged-in user (Protected Route)
router.get('/', auth, async (req, res) => {
  try {
    const keys = await prisma.apiKey.findMany({
      where: { userId: req.user.id },   // Sirf current user ki keys
      orderBy: { createdAt: 'desc' },   // Nayi keys sab se upar
    });
    res.json(keys);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate a new API Key (Protected Route)
router.post('/generate', auth, async (req, res) => {
  const { name } = req.body; // e.g., "Production Key"

  try {
    // Generate a 32-byte secure random string
    const newKey = `pk_${crypto.randomBytes(32).toString('hex')}`;

    const apiKey = await prisma.apiKey.create({
      data: {
        key: newKey,
        name: name || 'Default Key',
        userId: req.user.id,
      },
    });

    res.status(201).json(apiKey);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;