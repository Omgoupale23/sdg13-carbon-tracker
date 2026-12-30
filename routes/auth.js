const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const router = express.Router();

router.get('/register', (req, res) => {
  if (req.session.userId) return res.redirect('/dashboard');
  res.render('register', { error: null, form: { name: '', email: '' } });
});

router.post('/register', async (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  if (!name || !email || !password) {
    return res.status(400).render('register', {
      error: 'Please fill in all fields.',
      form: { name, email }
    });
  }

  if (password.length < 6) {
    return res.status(400).render('register', {
      error: 'Password must be at least 6 characters.',
      form: { name, email }
    });
  }

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).render('register', {
        error: 'An account with this email already exists.',
        form: { name, email }
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });

    req.session.userId = user._id.toString();
    req.session.userName = user.name;
    return res.redirect('/dashboard');
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).render('register', {
      error: 'Something went wrong. Please try again.',
      form: { name, email }
    });
  }
});

router.get('/login', (req, res) => {
  if (req.session.userId) return res.redirect('/dashboard');
  res.render('login', { error: null, form: { email: '' } });
});

router.post('/login', async (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  if (!email || !password) {
    return res.status(400).render('login', {
      error: 'Please enter both email and password.',
      form: { email }
    });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).render('login', {
        error: 'Invalid email or password.',
        form: { email }
      });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).render('login', {
        error: 'Invalid email or password.',
        form: { email }
      });
    }

    req.session.userId = user._id.toString();
    req.session.userName = user.name;
    return res.redirect('/dashboard');
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).render('login', {
      error: 'Something went wrong. Please try again.',
      form: { email }
    });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;
