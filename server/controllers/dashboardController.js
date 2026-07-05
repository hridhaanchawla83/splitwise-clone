const Group = require('../models/Group');
const Expense = require('../models/Expense');
const Settlement = require('../models/Settlement');
const { computeBalances } = require('./settlementController');

// GET /api/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user._id.toString();

    const groups = await Group.find({ members: req.user._id })
      .populate('members', 'name email avatarColor')
      .populate('createdBy', 'name email avatarColor')
      .sort('-createdAt');

    let totalOwed = 0; // total others owe me
    let totalOwe = 0;  // total I owe others
    const groupSummaries = [];

    for (const group of groups) {
      const { debts } = await computeBalances(group._id);
      let myOwed = 0;
      let myOwe = 0;

      debts.forEach((d) => {
        if (d.to._id.toString() === userId) myOwed += d.amount;
        if (d.from._id.toString() === userId) myOwe += d.amount;
      });

      totalOwed += myOwed;
      totalOwe += myOwe;

      groupSummaries.push({
        group,
        myOwed: parseFloat(myOwed.toFixed(2)),
        myOwe: parseFloat(myOwe.toFixed(2)),
        net: parseFloat((myOwed - myOwe).toFixed(2)),
      });
    }

    // Recent activity across all groups
    const myGroupIds = groups.map((g) => g._id);

    const recentExpenses = await Expense.find({ group: { $in: myGroupIds } })
      .populate('paidBy', 'name email avatarColor')
      .populate('group', 'name')
      .sort('-createdAt')
      .limit(10)
      .lean();

    const recentSettlements = await Settlement.find({ group: { $in: myGroupIds } })
      .populate('from', 'name email avatarColor')
      .populate('to', 'name email avatarColor')
      .populate('group', 'name')
      .sort('-createdAt')
      .limit(10)
      .lean();

    const recentActivity = [
      ...recentExpenses.map((e) => ({ ...e, type: 'expense' })),
      ...recentSettlements.map((s) => ({ ...s, type: 'settlement' })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 15);

    res.json({
      totalOwed: parseFloat(totalOwed.toFixed(2)),
      totalOwe: parseFloat(totalOwe.toFixed(2)),
      net: parseFloat((totalOwed - totalOwe).toFixed(2)),
      groupSummaries,
      recentActivity,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
