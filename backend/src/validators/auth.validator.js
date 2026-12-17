import { body } from 'express-validator';

const emailRule = () =>
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .bail()
    .isEmail()
    .withMessage('Enter a valid email address')
    .normalizeEmail({ gmail_remove_dots: false, gmail_remove_subaddress: false });

export const registerValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .bail(),
  emailRule(),
  body('password')
    .isString()
    .withMessage('Password is required')
    .bail()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .bail()
    .custom((val) => Buffer.byteLength(val, 'utf8') <= 72)
    .withMessage('Password must not exceed 72 bytes')
    .bail()
    .matches(/^(?=.*[A-Za-z])(?=.*\d).+$/)
    .withMessage('Password must include at least one letter and one number'),
  body('role')
    .optional()
    .isIn(['factory', 'supplier'])
    .withMessage('Role must be factory or supplier'),
  body('organizationName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Organization name must be 100 characters or fewer'),
];

export const loginValidator = [
  emailRule(),
  body('password').isString().notEmpty().withMessage('Password is required'),
];
