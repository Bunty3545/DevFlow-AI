import { Router } from 'express';
import {
  getMonitoringDossier,
  submitProgressUpdate,
  reviewProgressUpdate,
  verifyPhotoGeotag
} from '../controllers/monitoringController';
import { authenticate } from '../middleware/auth';
import { authorizeRoles } from '../middleware/roleCheck';

const router = Router();

router.use(authenticate);

router.get('/:projectId', getMonitoringDossier);
router.post('/:projectId/updates', authorizeRoles('agency', 'manager', 'admin', 'officer'), submitProgressUpdate);
router.post('/:projectId/verify-photo', verifyPhotoGeotag);
router.put('/updates/:updateId/review', authorizeRoles('officer', 'admin', 'manager'), reviewProgressUpdate);

export default router;

