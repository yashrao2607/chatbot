import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();

// Protect all user routes
router.use(requireAuth);

router.get('/profile', userController.getProfile);
router.get('/dashboard', userController.getDashboard);
router.get('/portfolio', userController.getPortfolio);
router.get('/maturity', userController.getMaturityAlerts);

export default router;
