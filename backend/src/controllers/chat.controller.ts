import type { Request, Response, NextFunction } from 'express';
import { chatbotService } from '../services/chatbot.service';
import { cache } from '../config/redis';
import { auditService } from '../services/audit.service';
import { BadRequestError } from '../utils/errors';

export class ChatController {
  private getHistoryKey(sessionId: string) {
    return `blostem:chat_history:${sessionId}`;
  }

  sendMessage = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { message, currentFdId } = req.body;
      const sessionId = (req.headers['x-session-id'] as string) || req.ip || 'default_session';
      const userId = req.user?.id;

      if (!message) {
        throw new BadRequestError('Message payload is required');
      }

      // 1. Process message through state machine / intent engine
      const botResponse = await chatbotService.processMessage(message, sessionId, userId, currentFdId);

      // 2. Load and update chat history in Redis
      const historyKey = this.getHistoryKey(sessionId);
      const historyData = await cache.get(historyKey);
      const history = historyData ? JSON.parse(historyData) : [];

      history.push({ sender: 'USER', text: message, timestamp: new Date().toISOString() });
      history.push({ 
        sender: 'BOT', 
        text: botResponse.message, 
        widget: botResponse.widget, 
        data: botResponse.data,
        timestamp: new Date().toISOString() 
      });

      // Keep last 50 messages to prevent cache bloat
      if (history.length > 100) {
        history.splice(0, 2);
      }

      await cache.set(historyKey, JSON.stringify(history), 3600); // Expire after 1 hour

      // 3. Log query event to Audit Trail
      await auditService.log({
        user_id: userId || null,
        action: 'CHAT_INTERACTION',
        ip_address: req.ip,
        user_agent: req.headers['user-agent'],
        details: { messageLength: message.length, matchedWidget: botResponse.widget }
      });

      res.status(200).json({
        success: true,
        response: botResponse
      });
    } catch (error) {
      next(error);
    }
  }

  getChatHistory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const sessionId = (req.headers['x-session-id'] as string) || req.ip || 'default_session';
      const historyKey = this.getHistoryKey(sessionId);
      const historyData = await cache.get(historyKey);
      const history = historyData ? JSON.parse(historyData) : [];

      res.status(200).json({
        success: true,
        history
      });
    } catch (error) {
      next(error);
    }
  }

  deleteChatHistory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const sessionId = (req.headers['x-session-id'] as string) || req.ip || 'default_session';
      const historyKey = this.getHistoryKey(sessionId);
      await cache.del(historyKey);

      res.status(200).json({
        success: true,
        message: 'Chat history cleared'
      });
    } catch (error) {
      next(error);
    }
  }
}
export const chatController = new ChatController();
