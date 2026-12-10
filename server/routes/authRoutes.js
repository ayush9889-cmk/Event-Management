const express = require('express');
const router = express.Router();
const { registerOrganization, loginOrganization, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/register', upload.single('logo'), registerOrganization);
router.post('/login', loginOrganization);
router.get('/me', protect, getMe);

module.exports = router;
