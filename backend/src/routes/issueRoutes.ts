import { Router } from 'express';
import { getIssues, createIssue, updateIssue } from '../controllers/issueController';
import { authenticate } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimiter';
import { validateBody, validateCreateIssue, validateUpdateIssue } from '../middleware/validate';

const router = Router();

router.use(authenticate);

router.get('/', getIssues);
router.post('/', writeLimiter, validateBody(validateCreateIssue), createIssue);
router.put('/:id', writeLimiter, validateBody(validateUpdateIssue), updateIssue);

export default router;
