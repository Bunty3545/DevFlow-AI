import { Router } from 'express';
import { handleAiQuery, getProjectAiAudit, getAiStatus, resetTokenStats } from '../controllers/aiController';
import { authenticate } from '../middleware/auth';
import { authorizeRoles } from '../middleware/roleCheck';
import { aiLimiter } from '../middleware/rateLimiter';
import { validateBody, validateAiChat } from '../middleware/validate';

const router = Router();

router.use(authenticate);

router.get('/status', getAiStatus);
router.post('/tokens/reset', authorizeRoles('admin'), resetTokenStats);
router.post('/chat', aiLimiter, validateBody(validateAiChat), handleAiQuery);
router.get('/audit/:projectId', aiLimiter, getProjectAiAudit);

export default router;
