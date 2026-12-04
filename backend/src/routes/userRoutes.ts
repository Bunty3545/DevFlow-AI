import { Router } from 'express';
import { getAllUsers, createUser, updateUserRole, deleteUser } from '../controllers/userController';
import { authenticate } from '../middleware/auth';
import { authorizeRoles } from '../middleware/roleCheck';
import { writeLimiter } from '../middleware/rateLimiter';
import { validateBody, validateCreateUser, validateUpdateUser } from '../middleware/validate';

const router = Router();

router.use(authenticate);

// Admin-only user management routes
router.get('/', authorizeRoles('admin'), getAllUsers);
router.post('/', authorizeRoles('admin'), writeLimiter, validateBody(validateCreateUser), createUser);
router.put('/:userId', authorizeRoles('admin'), writeLimiter, validateBody(validateUpdateUser), updateUserRole);
router.delete('/:userId', authorizeRoles('admin'), writeLimiter, deleteUser);

export default router;
