// routes/analyticsRoutes.js
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get analytics data (request logs) for the logged-in user's API keys (Protected Route)
router.get('/', auth, async (req, res) => {
  try {
    // Step 1: User ki tamaam API keys nikal lein (sirf IDs chahiyein)
    const userKeys = await prisma.apiKey.findMany({
      where: { userId: req.user.id },
      select: { id: true },
    });
    const keyIds = userKeys.map((k) => k.id);

    // Agar user ke paas koi key nahi, to empty array return karein
    if (keyIds.length === 0) return res.json([]);

    // Step 2: Un keys ke tamaam logs fetch karein (purane se naye)
    const logs = await prisma.requestLog.findMany({
      where: { apiKeyId: { in: keyIds } },
      orderBy: { createdAt: 'asc' },
    });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;