import { Router } from 'express';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from '../controllers/projectController';
import { authenticate } from '../middleware/auth';
import { authorizeRoles } from '../middleware/roleCheck';
import { writeLimiter } from '../middleware/rateLimiter';
import { validateBody, validateCreateProject, validateUpdateProject } from '../middleware/validate';

const router = Router();

router.use(authenticate);

router.get('/', getProjects);
router.get('/:id', getProjectById);
router.post(
  '/',
  authorizeRoles('admin', 'officer', 'manager'),
  writeLimiter,
  validateBody(validateCreateProject),
  createProject
);
router.put(
  '/:id',
  authorizeRoles('admin', 'officer', 'manager'),
  writeLimiter,
  validateBody(validateUpdateProject),
  updateProject
);
router.delete('/:id', authorizeRoles('admin'), writeLimiter, deleteProject);

export default router;
