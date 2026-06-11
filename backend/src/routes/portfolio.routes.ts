import { Router } from 'express';
import { portfolioController } from '../controllers/portfolio.controller';
import { requireAuth } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import { bookFdSchema } from '../validators/schema.validators';

const router = Router();

router.use(requireAuth);

router.get('/', portfolioController.getHoldings);
router.get('/summary', portfolioController.getSummary);
router.get('/upcoming-maturity', portfolioController.getUpcomingMaturity);
router.post('/book', validateRequest(bookFdSchema), portfolioController.bookFd);

export default router;
