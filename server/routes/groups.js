const express = require('express');
const {
  getGroups,
  createGroup,
  getGroup,
  addMember,
  removeMember,
  deleteGroup,
} = require('../controllers/groupController');
const { getExpenses, createExpense } = require('../controllers/expenseController');
const { getBalances, settleUp, getActivity } = require('../controllers/settlementController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getGroups)
  .post(createGroup);

router.route('/:id')
  .get(getGroup)
  .delete(deleteGroup);

router.post('/:id/members', addMember);
router.delete('/:id/members/:userId', removeMember);

// Expense routes under groups
router.route('/:id/expenses')
  .get(getExpenses)
  .post(createExpense);

// Settlement & Balance routes under groups
router.get('/:id/balances', getBalances);
router.post('/:id/settle', settleUp);
router.get('/:id/activity', getActivity);

module.exports = router;
