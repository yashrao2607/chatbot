import { db } from '../config/db';

export interface AuditLogDTO {
  id?: number;
  user_id: string | null; // Nullable for guest searches / login attempts
  action: string; // LOGIN, SEARCH, COMPARE, CALCULATE, PORTFOLIO_VIEW, MATURITY_VIEW, CHAT_INTERACTION, API_ACCESS
  ip_address?: string | null;
  user_agent?: string | null;
  details?: Record<string, any>;
  created_at?: string;
}

export class AuditRepository {
  async create(log: Omit<AuditLogDTO, 'id' | 'created_at'>): Promise<AuditLogDTO> {
    const result = await db.query(
      `INSERT INTO audit_logs (user_id, action, ip_address, user_agent, details)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, user_id, action, ip_address, user_agent, details, created_at`,
      [
        log.user_id,
        log.action,
        log.ip_address || null,
        log.user_agent || null,
        JSON.stringify(log.details || {})
      ]
    );
    return result.rows[0];
  }

  async findByUserId(userId: string): Promise<AuditLogDTO[]> {
    const result = await db.query(
      `SELECT id, user_id, action, ip_address, user_agent, details, 
              to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') as created_at
       FROM audit_logs 
       WHERE user_id = $1 
       ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows;
  }
}
export const auditRepository = new AuditRepository();
