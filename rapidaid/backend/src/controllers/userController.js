const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');

const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'bloodGroup', 'allergies', 'emergencyContacts', 'address'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select('-password');
  res.status(200).json({ success: true, user });
});

module.exports = { updateProfile };

