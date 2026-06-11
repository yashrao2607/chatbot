import { Router } from 'express';
import { fdController } from '../controllers/fd.controller';
import { optionalAuth } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import { calculateSchema } from '../validators/schema.validators';

const router = Router();

// Apply optionalAuth to tag searches and details actions with logged-in user context
router.use(optionalAuth);

router.get('/search', fdController.searchFds);
router.get('/details/:id', fdController.getFdDetails);
router.get('/compare', fdController.compareFds);
router.post('/calculate', validateRequest(calculateSchema), fdController.calculateYield);

export default router;
