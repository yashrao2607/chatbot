import { Router } from 'express';
import { chatController } from '../controllers/chat.controller';
import { optionalAuth } from '../middleware/auth';
import { chatRateLimiter } from '../middleware/security';
import { validateRequest } from '../middleware/validate';
import { chatMessageSchema } from '../validators/schema.validators';

const router = Router();

// Apply optionalAuth to allow both logged-in and guest chatbot flows
router.use(optionalAuth);

router.post('/message', chatRateLimiter, validateRequest(chatMessageSchema), chatController.sendMessage);
router.get('/history', chatController.getChatHistory);
router.delete('/history', chatController.deleteChatHistory);

export default router;
