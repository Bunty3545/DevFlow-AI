import { Router } from 'express';
import { getFinancialOverview, addExpenditure } from '../controllers/financialController';
import { authenticate } from '../middleware/auth';
import { authorizeRoles } from '../middleware/roleCheck';
import { writeLimiter } from '../middleware/rateLimiter';
import { validateBody, validateExpenditure } from '../middleware/validate';

const router = Router();

router.use(authenticate);

router.get('/overview', getFinancialOverview);
router.post(
  '/expenditures',
  authorizeRoles('admin', 'officer', 'manager'),
  writeLimiter,
  validateBody(validateExpenditure),
  addExpenditure
);

export default router;
