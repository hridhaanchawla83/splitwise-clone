const Expense = require('../models/Expense');
const Settlement = require('../models/Settlement');
const Group = require('../models/Group');

/**
 * Compute net balances for a group:
 * Returns array of { from, to, amount } representing who owes whom
 */
const computeBalances = async (groupId) => {
  const expenses = await Expense.find({ group: groupId })
    .populate('paidBy', 'name email avatarColor')
    .populate('splits.user', 'name email avatarColor');

  const settlements = await Settlement.find({ group: groupId })
    .populate('from', 'name email avatarColor')
    .populate('to', 'name email avatarColor');

  // net[userId] = amount owed to user (positive = owed to, negative = owes others)
  const net = {};

  const getOrInit = (id, user) => {
    if (!net[id]) net[id] = { user, balance: 0 };
  };

  expenses.forEach((expense) => {
    const payerId = expense.paidBy._id.toString();
    getOrInit(payerId, expense.paidBy);

    expense.splits.forEach((split) => {
      const splitUserId = split.user._id.toString();
      getOrInit(splitUserId, split.user);

      if (splitUserId !== payerId) {
        net[payerId].balance += split.amount; // payer gets credit
        net[splitUserId].balance -= split.amount; // splitee owes
      }
    });
  });

  // Apply settlements
  settlements.forEach((s) => {
    const fromId = s.from._id.toString();
    const toId = s.to._id.toString();
    getOrInit(fromId, s.from);
    getOrInit(toId, s.to);
    net[fromId].balance += s.amount; // settled = they paid back
    net[toId].balance -= s.amount;
  });

  // Simplify: derive who owes whom using greedy algorithm
  const positives = []; // people who are owed money
  const negatives = []; // people who owe money

  Object.values(net).forEach(({ user, balance }) => {
    if (balance > 0.01) positives.push({ user, amount: balance });
    else if (balance < -0.01) negatives.push({ user, amount: -balance });
  });

  const debts = [];
  let i = 0, j = 0;
  while (i < positives.length && j < negatives.length) {
    const settle = Math.min(positives[i].amount, negatives[j].amount);
    debts.push({
      from: negatives[j].user,
      to: positives[i].user,
      amount: parseFloat(settle.toFixed(2)),
    });
    positives[i].amount -= settle;
    negatives[j].amount -= settle;
    if (positives[i].amount < 0.01) i++;
    if (negatives[j].amount < 0.01) j++;
  }

  return { debts, net: Object.values(net) };
};

// GET /api/groups/:id/balances
exports.getBalances = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const isMember = group.members.map((m) => m.toString()).includes(req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: 'Access denied' });

    const { debts, net } = await computeBalances(req.params.id);
    res.json({ debts, net });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/groups/:id/settle
exports.settleUp = async (req, res) => {
  try {
    const { from, to, amount, note } = req.body;
    if (!from || !to || !amount) {
      return res.status(400).json({ message: 'from, to, and amount are required' });
    }

    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const isMember = group.members.map((m) => m.toString()).includes(req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: 'Access denied' });

    const settlement = await Settlement.create({
      group: req.params.id,
      from,
      to,
      amount,
      note,
      createdBy: req.user._id,
    });

    const populated = await settlement.populate([
      { path: 'from', select: 'name email avatarColor' },
      { path: 'to', select: 'name email avatarColor' },
    ]);

    res.status(201).json({ settlement: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/groups/:id/activity
exports.getActivity = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const isMember = group.members.map((m) => m.toString()).includes(req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: 'Access denied' });

    const expenses = await Expense.find({ group: req.params.id })
      .populate('paidBy', 'name email avatarColor')
      .populate('splits.user', 'name email avatarColor')
      .populate('createdBy', 'name email avatarColor')
      .lean();

    const settlements = await Settlement.find({ group: req.params.id })
      .populate('from', 'name email avatarColor')
      .populate('to', 'name email avatarColor')
      .lean();

    const activity = [
      ...expenses.map((e) => ({ ...e, type: 'expense' })),
      ...settlements.map((s) => ({ ...s, type: 'settlement' })),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ activity });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { ...exports, computeBalances };
