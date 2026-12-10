const express = require('express');
const router = express.Router();
const {
  registerParticipant,
  getEventParticipants,
} = require('../controllers/registrationController');
const { protect } = require('../middleware/authMiddleware');

// Public participant registration (no login required)
router.post('/public/:slug', registerParticipant);

// Protected organizer participant management
router.get('/event/:eventId', protect, getEventParticipants);

module.exports = router;
