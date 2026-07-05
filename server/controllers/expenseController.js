const Expense = require('../models/Expense');
const Group = require('../models/Group');

// GET /api/groups/:id/expenses
exports.getExpenses = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const isMember = group.members.map((m) => m.toString()).includes(req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: 'Access denied' });

    const expenses = await Expense.find({ group: req.params.id })
      .populate('paidBy', 'name email avatarColor')
      .populate('splits.user', 'name email avatarColor')
      .populate('createdBy', 'name email avatarColor')
      .sort('-date');

    res.json({ expenses });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/groups/:id/expenses
exports.createExpense = async (req, res) => {
  try {
    const { description, amount, currency, paidBy, splitType, splits, category, date, notes } = req.body;

    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const isMember = group.members.map((m) => m.toString()).includes(req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: 'Access denied' });

    if (!description || !amount || !paidBy) {
      return res.status(400).json({ message: 'Description, amount, and paidBy are required' });
    }

    let finalSplits = splits;

    // For equal splits, compute automatically
    if (splitType === 'equal' || !splitType) {
      const memberIds = splits ? splits.map((s) => s.user) : group.members.map((m) => m.toString());
      const perPerson = parseFloat((amount / memberIds.length).toFixed(2));
      const remainder = parseFloat((amount - perPerson * memberIds.length).toFixed(2));

      finalSplits = memberIds.map((userId, i) => ({
        user: userId,
        amount: i === 0 ? perPerson + remainder : perPerson,
        settled: false,
      }));
    }

    const expense = await Expense.create({
      group: req.params.id,
      description,
      amount,
      currency: currency || 'INR',
      paidBy,
      splitType: splitType || 'equal',
      splits: finalSplits,
      category: category || 'other',
      date: date || new Date(),
      notes,
      createdBy: req.user._id,
    });

    const populated = await expense.populate([
      { path: 'paidBy', select: 'name email avatarColor' },
      { path: 'splits.user', select: 'name email avatarColor' },
      { path: 'createdBy', select: 'name email avatarColor' },
    ]);

    res.status(201).json({ expense: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/expenses/:id
exports.updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    const group = await Group.findById(expense.group);
    const isMember = group.members.map((m) => m.toString()).includes(req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: 'Access denied' });

    const { description, amount, currency, paidBy, splitType, splits, category, date, notes } = req.body;

    let finalSplits = splits;
    if ((splitType === 'equal' || !splitType) && splits) {
      const memberIds = splits.map((s) => s.user);
      const perPerson = parseFloat((amount / memberIds.length).toFixed(2));
      const remainder = parseFloat((amount - perPerson * memberIds.length).toFixed(2));

      finalSplits = memberIds.map((userId, i) => ({
        user: userId,
        amount: i === 0 ? perPerson + remainder : perPerson,
        settled: false,
      }));
    }

    Object.assign(expense, {
      description: description || expense.description,
      amount: amount || expense.amount,
      currency: currency || expense.currency,
      paidBy: paidBy || expense.paidBy,
      splitType: splitType || expense.splitType,
      splits: finalSplits || expense.splits,
      category: category || expense.category,
      date: date || expense.date,
      notes: notes !== undefined ? notes : expense.notes,
    });

    await expense.save();
    const populated = await expense.populate([
      { path: 'paidBy', select: 'name email avatarColor' },
      { path: 'splits.user', select: 'name email avatarColor' },
    ]);

    res.json({ expense: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/expenses/:id
exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    const group = await Group.findById(expense.group);
    const isMember = group.members.map((m) => m.toString()).includes(req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: 'Access denied' });

    await expense.deleteOne();
    res.json({ message: 'Expense deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
