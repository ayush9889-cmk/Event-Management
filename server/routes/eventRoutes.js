const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getMyEvents,
  getMyEventById,
  createEvent,
  updateEvent,
  updateEventStatus,
  deleteEvent,
  getPublishedEvents,
  getPublicEventBySlug,
} = require('../controllers/eventController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public routes (no login required)
router.get('/public', getPublishedEvents);
router.get('/public/:slug', getPublicEventBySlug);

// Protected Organization routes
router.get('/dashboard/stats', protect, getDashboardStats);
router.get('/my', protect, getMyEvents);
router.get('/my/:id', protect, getMyEventById);

router.post(
  '/',
  protect,
  upload.fields([
    { name: 'banner', maxCount: 1 },
    { name: 'logo', maxCount: 1 },
  ]),
  createEvent
);

router.put(
  '/:id',
  protect,
  upload.fields([
    { name: 'banner', maxCount: 1 },
    { name: 'logo', maxCount: 1 },
  ]),
  updateEvent
);

router.patch('/:id/status', protect, updateEventStatus);
router.delete('/:id', protect, deleteEvent);

module.exports = router;
