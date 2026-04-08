const express = require('express');
const router = express.Router();
const { getCampaigns, getMetrics } = require('../controllers/campaignController');
const { authenticate, authorize } = require('../middleware/auth');

// GET /api/campaigns - List all campaigns
router.get('/', authenticate, getCampaigns);

// GET /api/campaigns/metrics - List campaign metrics
router.get('/metrics', authenticate, authorize('admin', 'campaign_team'), getMetrics);

module.exports = router;
