// for mapping and paths we are using.

const express = require('express');
const { check } = require('express-validator');

const usersControllers = require('../controllers/users-controllers');
const fileUpload = require('../middleware/file-upload');

const router = express.Router();

router.get('/', usersControllers.getUsers);
router.get('/:uid', usersControllers.getUserById);

// middlware to accept single file. specify name of the thing that holds image in incoming request ]
router.post(
  '/signup',
  fileUpload.single('image'),
  [
    check('name').trim().not().isEmpty(),
    check('email')
      .normalizeEmail() // Test@test.com => test@test.com
      .isEmail(),
    check('password').isLength({ min: 6 }),
  ],
  usersControllers.signup
);

router.post(
  '/login',
  [check('email').normalizeEmail().isEmail(), check('password').isLength({ min: 6 })],
  usersControllers.login
);

module.exports = router;
