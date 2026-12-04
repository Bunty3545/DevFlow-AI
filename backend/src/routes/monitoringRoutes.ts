import { Router } from 'express';
import {
  getMonitoringDossier,
  submitProgressUpdate,
  reviewProgressUpdate,
  verifyPhotoGeotag,
} from '../controllers/monitoringController';
import { authenticate } from '../middleware/auth';
import { authorizeRoles } from '../middleware/roleCheck';
import { writeLimiter } from '../middleware/rateLimiter';
import { validateBody, validateProgressUpdate, validateProgressReview } from '../middleware/validate';

const router = Router();

router.use(authenticate);

router.get('/:projectId', getMonitoringDossier);
router.post(
  '/:projectId/updates',
  authorizeRoles('agency', 'manager', 'officer', 'admin'),
  writeLimiter,
  validateBody(validateProgressUpdate),
  submitProgressUpdate
);
router.post('/:projectId/verify-photo', verifyPhotoGeotag);
router.put(
  '/updates/:updateId/review',
  authorizeRoles('officer', 'admin'),
  writeLimiter,
  validateBody(validateProgressReview),
  reviewProgressUpdate
);

export default router;
