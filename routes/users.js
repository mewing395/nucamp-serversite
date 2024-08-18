const express = require('express');
const User = require('../models/user');
const passport = require('passport');
const authenticate = require('../authenticate');
const cors = require('./cors');

const router = express.Router();

/* GET users listing. */
router.get('/', cors.corsWithOptions, authenticate.verifyUser, authenticate.verifyAdmin, async (req, res, next) => {
    try {
        const users = await User.find({});
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.json(users);
    } catch (err) {
        next(err);
    }
});

router.post('/signup', cors.corsWithOptions, async (req, res) => {
  try {
    // Register the user with username and password
    const user = new User({ username: req.body.username });
    const registeredUser = await User.register(user, req.body.password);

    // Update additional fields if provided
    if (req.body.firstname) {
      registeredUser.firstname = req.body.firstname;
    }
    if (req.body.lastname) {
      registeredUser.lastname = req.body.lastname;
    }

    // Save the user with the additional fields
    await registeredUser.save();

    // Authenticate the user
    passport.authenticate('local')(req, res, () => {
      res.status(200).json({ success: true, status: 'Registration Successful!' });
    });
  } catch (err) {
    // Handle errors
    res.status(500).json({ err });
  }
});

router.post('/login', cors.corsWithOptions, (req, res, next) => {
  console.log('Login route hit');
  next();
}, passport.authenticate('local', { session: false }), (req, res) => {
  console.log('Authentication passed');
  const token = authenticate.getToken({ _id: req.user._id });
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.json({ success: true, token: token, status: 'You are successfully logged in!' });
});

router.get('/facebook/token', passport.authenticate('facebook-token'), (req, res) => {
    if (req.user) {
      const token = authenticate.getToken({_id: req.user._id});
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.json({success: true, token: token, status: 'You are successfully logged in!'});
    }
});

/*router.post('/login', (req, res, next) => {
  passport.authenticate('local', { session: false }, (err, user, info) => {
      if (err || !user) {
          return res.status(400).json({
              message: 'Something went wrong',
              user: user
          });
      }
      const token = authenticate.getToken({ _id: user._id });
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.json({ success: true, token: token, status: 'You are successfully logged in!' });
  })(req, res, next);
});

/* router.post('/login', passport.authenticate('local', { session: false }), (req, res) => {
  const token = authenticate.getToken({ _id: req.user._id });
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.json({ success: true, token: token, status: 'You are successfully logged in!' });
}); */

router.get('/logout', cors.corsWithOptions, (req, res, next) => {
  if (req.session) {
    req.session.destroy(err => {
      if (err) {
        return next(err);
      }
      res.clearCookie('session-id');
      res.redirect('/');
    });
  } else {
    const err = new Error('You are not logged in!');
    err.status = 401;
    return next(err);
  }
});

module.exports = router;