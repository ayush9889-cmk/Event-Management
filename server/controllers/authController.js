const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Organization = require('../models/Organization');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// POST /api/auth/register
const registerOrganization = async (req, res) => {
  try {
    const { name, email, phone, password, description } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'Name, email, phone, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await Organization.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ message: 'An organization with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const logoPath = req.file ? `/uploads/${req.file.filename}` : '';

    const org = await Organization.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      password: hashedPassword,
      logo: logoPath,
      description: description || '',
    });

    res.status(201).json({
      token: generateToken(org._id),
      organization: {
        _id: org._id,
        name: org.name,
        email: org.email,
        phone: org.phone,
        logo: org.logo,
        description: org.description,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to register organization' });
  }
};

// POST /api/auth/login
const loginOrganization = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const org = await Organization.findOne({ email: email.toLowerCase().trim() });
    if (!org) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, org.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: generateToken(org._id),
      organization: {
        _id: org._id,
        name: org.name,
        email: org.email,
        phone: org.phone,
        logo: org.logo,
        description: org.description,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Login failed' });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ organization: req.org });
};

module.exports = { registerOrganization, loginOrganization, getMe };
