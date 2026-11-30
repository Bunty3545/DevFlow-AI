import { Router } from 'express';
import { getDashboardAnalytics, getMonteCarloSimulation } from '../controllers/analyticsController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/dashboard', getDashboardAnalytics);
router.get('/monte-carlo/:projectId', getMonteCarloSimulation);

export default router;

