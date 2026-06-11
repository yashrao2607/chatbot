import { Router } from 'express';
import { journeyController } from '../controllers/journey.controller';
import { requireAuth } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import { journeyUpdateSchema } from '../validators/schema.validators';

const router = Router();

router.use(requireAuth);

router.post('/start', journeyController.startJourney);
router.post('/update', validateRequest(journeyUpdateSchema), journeyController.updateJourney);
router.get('/current', journeyController.getCurrentJourney);

export default router;
