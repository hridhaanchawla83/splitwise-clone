const Group = require('../models/Group');
const Expense = require('../models/Expense');
const Settlement = require('../models/Settlement');

// GET /api/groups
exports.getGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user._id })
      .populate('members', 'name email avatarColor')
      .populate('createdBy', 'name email avatarColor')
      .sort('-createdAt');
    res.json({ groups });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/groups
exports.createGroup = async (req, res) => {
  try {
    const { name, description, category, memberIds } = req.body;
    if (!name) return res.status(400).json({ message: 'Group name is required' });

    const members = [req.user._id.toString()];
    if (memberIds && Array.isArray(memberIds)) {
      memberIds.forEach((id) => {
        if (!members.includes(id.toString())) members.push(id);
      });
    }

    const group = await Group.create({
      name,
      description,
      category: category || 'other',
      members,
      createdBy: req.user._id,
    });

    const populated = await group.populate([
      { path: 'members', select: 'name email avatarColor' },
      { path: 'createdBy', select: 'name email avatarColor' },
    ]);

    res.status(201).json({ group: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/groups/:id
exports.getGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('members', 'name email avatarColor')
      .populate('createdBy', 'name email avatarColor');

    if (!group) return res.status(404).json({ message: 'Group not found' });

    const isMember = group.members.some((m) => m._id.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: 'Access denied' });

    res.json({ group });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/groups/:id/members
exports.addMember = async (req, res) => {
  try {
    const { userId } = req.body;
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    if (group.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only group creator can add members' });
    }

    if (group.members.map((m) => m.toString()).includes(userId)) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    group.members.push(userId);
    await group.save();

    const updated = await Group.findById(group._id)
      .populate('members', 'name email avatarColor')
      .populate('createdBy', 'name email avatarColor');

    res.json({ group: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/groups/:id/members/:userId
exports.removeMember = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    if (group.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only group creator can remove members' });
    }

    group.members = group.members.filter((m) => m.toString() !== req.params.userId);
    await group.save();

    res.json({ message: 'Member removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/groups/:id
exports.deleteGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    if (group.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only group creator can delete the group' });
    }

    await Expense.deleteMany({ group: group._id });
    await Settlement.deleteMany({ group: group._id });
    await group.deleteOne();

    res.json({ message: 'Group deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
