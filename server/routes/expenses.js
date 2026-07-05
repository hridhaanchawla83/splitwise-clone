const express = require('express');
const { updateExpense, deleteExpense } = require('../controllers/expenseController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/:id')
  .put(updateExpense)
  .delete(deleteExpense);

module.exports = router;
