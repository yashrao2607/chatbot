import { db } from '../config/db';

export interface UserJourneyDTO {
  id?: number;
  user_id: string;
  current_page: string;
  last_page?: string | null;
  time_spent?: number; // in seconds
  journey_state: string;
  completed?: boolean;
  created_at?: string;
}

export class JourneyRepository {
  async findActiveByUserId(userId: string): Promise<UserJourneyDTO | null> {
    const result = await db.query(
      `SELECT id, user_id, current_page, last_page, time_spent, journey_state, completed,
              to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') as created_at
       FROM user_journeys 
       WHERE user_id = $1 AND completed = FALSE
       ORDER BY created_at DESC 
       LIMIT 1`,
      [userId]
    );
    return result.rows[0] || null;
  }

  async create(journey: Omit<UserJourneyDTO, 'id' | 'created_at'>): Promise<UserJourneyDTO> {
    const result = await db.query(
      `INSERT INTO user_journeys (user_id, current_page, last_page, time_spent, journey_state, completed)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, user_id, current_page, last_page, time_spent, journey_state, completed, created_at`,
      [
        journey.user_id,
        journey.current_page,
        journey.last_page || null,
        journey.time_spent || 0,
        journey.journey_state,
        journey.completed || false
      ]
    );
    return result.rows[0];
  }

  async update(id: number, updates: Partial<Pick<UserJourneyDTO, 'current_page' | 'last_page' | 'time_spent' | 'journey_state' | 'completed'>>): Promise<UserJourneyDTO | null> {
    const setClause: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    for (const [key, val] of Object.entries(updates)) {
      setClause.push(`${key} = $${paramIndex}`);
      values.push(val);
      paramIndex++;
    }

    if (setClause.length === 0) return null;

    values.push(id);
    const query = `UPDATE user_journeys SET ${setClause.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
    const result = await db.query(query, values);
    return result.rows[0] || null;
  }
}
export const journeyRepository = new JourneyRepository();
