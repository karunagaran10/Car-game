const express = require('express');
const router = express.Router();
const { saveScore, getTopScores } = require('../controllers/scoreController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, saveScore);
router.get('/', getTopScores);

module.exports = router;
