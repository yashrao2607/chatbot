import { auditRepository } from '../repositories/audit.repository';
import type { AuditLogDTO } from '../repositories/audit.repository';
import { logger } from '../config/logger';

export class AuditService {
  async log(log: Omit<AuditLogDTO, 'id' | 'created_at'>): Promise<void> {
    try {
      // 1. Commit to PostgreSQL Database
      await auditRepository.create(log);

      // 2. Format log line
      const userStr = log.user_id ? `User[${log.user_id}]` : 'Guest';
      const detailStr = log.details ? JSON.stringify(log.details) : '';
      const logMessage = `${userStr} did action ${log.action} | IP: ${log.ip_address || 'unknown'} | UA: ${log.user_agent || 'unknown'} | Metadata: ${detailStr}`;

      // 3. Route to specific winston file streams
      if (
        log.action === 'LOGIN_FAILED' || 
        log.action === 'UNAUTHORIZED_ACCESS' || 
        log.action === 'SECURITY_BLOCK' ||
        log.action === 'ACCOUNT_LOCKED'
      ) {
        logger.security(logMessage, log.details);
      } else {
        logger.audit(logMessage, log.details);
      }
    } catch (error) {
      // Fail-safe to avoid crashing user flow if logging database has issues
      logger.error('Fail-safe caught error: could not write audit log entry', error);
    }
  }
}
export const auditService = new AuditService();
