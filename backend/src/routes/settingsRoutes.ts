import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController';
import { authenticate } from '../middleware/auth';
import { authorizeRoles } from '../middleware/roleCheck';
import { writeLimiter } from '../middleware/rateLimiter';
import { validateBody, validateSettingsUpdate } from '../middleware/validate';

const router = Router();

router.use(authenticate);

router.get('/', getSettings);
router.put('/', authorizeRoles('admin'), writeLimiter, validateBody(validateSettingsUpdate), updateSettings);

export default router;
