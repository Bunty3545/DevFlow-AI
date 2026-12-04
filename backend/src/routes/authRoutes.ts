import { Router } from 'express';
import { register, login, getMe, updateProfile } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimiter';
import {
  validateBody,
  validateRegister,
  validateLogin,
  validateUpdateProfile,
} from '../middleware/validate';

const router = Router();

router.post('/register', authLimiter, validateBody(validateRegister), register);
router.post('/login', authLimiter, validateBody(validateLogin), login);
router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, validateBody(validateUpdateProfile), updateProfile);

export default router;
