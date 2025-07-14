const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register a new user
const register = async (req, res) => {
  try {
    const { fullName, email, password } = req.body || {};

    // Debug: log incoming request
    console.log("📩 Received registration:", req.body);

    if (!fullName || !email || !password) {
      return res.status(400).json({ msg: 'All fields are required' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ msg: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser = new User({ fullName, email, password: hashedPassword });

    await newUser.save();
    return res.status(201).json({ msg: 'Registration successful' });

  } catch (error) {
    console.error('❌ Registration error:', error.message);
    return res.status(500).json({ msg: 'Server error', error: error.message });
  }
};

// Login a user
const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    // Debug: log login attempt
    console.log("🔐 Login attempt:", req.body);

    if (!email || !password) {
      return res.status(400).json({ msg: 'Email and password required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    return res.status(200).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
      },
    });

  } catch (error) {
    console.error('❌ Login error:', error.message);
    return res.status(500).json({ msg: 'Server error', error: error.message });
  }
};

module.exports = {
  register,
  login,
};
