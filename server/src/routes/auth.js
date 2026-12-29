import { Router } from 'express';
import User from '../models/User.js';
import { signToken, requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password, portal } = req.body || {};
    if (!email || !password || !['admin', 'student'].includes(portal)) {
      return res.status(400).json({ error: 'Email, password and portal are required.' });
    }
    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+passwordHash');
    if (!user || !user.active || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (user.role !== portal) {
      return res.status(403).json({
        error: `This account is registered for the ${user.role} portal, not the ${portal} portal.`,
      });
    }
    return res.json({
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({
    user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role },
  });
});

export default router;
