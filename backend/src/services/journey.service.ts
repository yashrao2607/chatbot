import { journeyRepository } from '../repositories/journey.repository';
import type { UserJourneyDTO } from '../repositories/journey.repository';
import { logger } from '../config/logger';

export class JourneyService {
  async trackTransition(
    userId: string,
    nextPage: string,
    stateName: string,
    timeDeltaSeconds = 0,
    isCompleted = false
  ): Promise<UserJourneyDTO> {
    try {
      const activeJourney = await journeyRepository.findActiveByUserId(userId);

      if (!activeJourney) {
        // Create new journey if none exists
        logger.info(`Starting new user journey log for user: ${userId}`);
        return await journeyRepository.create({
          user_id: userId,
          current_page: nextPage,
          last_page: null,
          time_spent: 0,
          journey_state: stateName,
          completed: isCompleted
        });
      }

      // Update existing journey
      const accumulatedTime = (activeJourney.time_spent || 0) + timeDeltaSeconds;
      
      const updatedJourney = await journeyRepository.update(activeJourney.id!, {
        last_page: activeJourney.current_page,
        current_page: nextPage,
        time_spent: accumulatedTime,
        journey_state: stateName,
        completed: isCompleted
      });

      logger.debug(`Transitioned user journey for ${userId} to page: ${nextPage}`, { timeSpent: accumulatedTime });
      
      return updatedJourney || activeJourney;
    } catch (error) {
      logger.error(`Error tracking user journey transition for user: ${userId}`, error);
      throw error;
    }
  }

  async getActiveJourney(userId: string): Promise<UserJourneyDTO | null> {
    return journeyRepository.findActiveByUserId(userId);
  }
}
export const journeyService = new JourneyService();
