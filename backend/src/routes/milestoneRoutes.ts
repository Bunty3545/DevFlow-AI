import { Router } from 'express';
import { getMilestones, createMilestone, updateMilestone } from '../controllers/milestoneController';
import { authenticate } from '../middleware/auth';
import { authorizeRoles } from '../middleware/roleCheck';
import { writeLimiter } from '../middleware/rateLimiter';
import { validateBody, validateCreateMilestone, validateUpdateMilestone } from '../middleware/validate';

const router = Router();

router.use(authenticate);

router.get('/', getMilestones);
router.post(
  '/',
  authorizeRoles('admin', 'officer', 'manager'),
  writeLimiter,
  validateBody(validateCreateMilestone),
  createMilestone
);
router.put(
  '/:id',
  authorizeRoles('admin', 'officer', 'manager'),
  writeLimiter,
  validateBody(validateUpdateMilestone),
  updateMilestone
);

export default router;
