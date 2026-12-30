import { Router } from 'express';
import { z } from 'zod';
import { User } from '../models/User.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
  email: z.string().trim().email('Please provide a valid email address.').max(120),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80).optional(),
  defaultRequiredPercentage: z.number().min(1).max(100).optional(),
});

const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters.').max(128),
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const data = registerSchema.parse(req.body);
  const email = data.email.toLowerCase();

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const user = await User.create({
    name: data.name,
    email,
    password: data.password,
  });

  const token = signToken(user._id);
  res.status(201).json({
    token,
    user: user.toJSON(),
  });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const data = loginSchema.parse(req.body);
  const email = data.email.toLowerCase();

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  const isMatch = await user.comparePassword(data.password);
  if (!isMatch) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  const token = signToken(user._id);
  res.json({
    token,
    user: user.toJSON(),
  });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user.toJSON() });
});

// PUT /api/auth/me
router.put('/me', requireAuth, async (req, res) => {
  const data = updateProfileSchema.parse(req.body);
  if (data.name !== undefined) req.user.name = data.name;
  if (data.defaultRequiredPercentage !== undefined) {
    req.user.defaultRequiredPercentage = data.defaultRequiredPercentage;
  }
  await req.user.save();
  res.json({ user: req.user.toJSON() });
});

// PUT /api/auth/password
router.put('/password', requireAuth, async (req, res) => {
  const data = updatePasswordSchema.parse(req.body);
  const userWithPass = await User.findById(req.user._id).select('+password');
  const isMatch = await userWithPass.comparePassword(data.currentPassword);
  if (!isMatch) {
    return res.status(400).json({ message: 'Current password is incorrect.' });
  }
  userWithPass.password = data.newPassword;
  await userWithPass.save();
  res.json({ message: 'Password updated successfully.' });
});

export default router;
