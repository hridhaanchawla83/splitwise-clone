const express = require('express');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// Placeholder for future settlement endpoints (e.g. view details, delete)
router.get('/', (req, res) => res.json({ message: 'Settlements route' }));

module.exports = router;
