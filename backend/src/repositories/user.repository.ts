import { db } from '../config/db';

export interface UserDTO {
  id: string;
  name: string;
  pan: string;
  mobile: string;
  dob: string;
  email: string;
  account_no?: string | null;
  ifsc?: string | null;
}

export class UserRepository {
  async findById(id: string): Promise<UserDTO | null> {
    const result = await db.query(
      `SELECT id, name, pan, mobile, dob, email, account_no, ifsc 
       FROM user_details 
       WHERE id = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  async findByMobileAndPan(mobile: string, pan: string): Promise<UserDTO | null> {
    const result = await db.query(
      `SELECT id, name, pan, mobile, dob, email, account_no, ifsc 
       FROM user_details 
       WHERE mobile = $1 AND UPPER(pan) = $2`,
      [mobile, pan.toUpperCase()]
    );
    return result.rows[0] || null;
  }

  async create(user: UserDTO): Promise<UserDTO> {
    await db.query(
      `INSERT INTO user_details (id, name, pan, mobile, dob, email, account_no, ifsc)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        user.id,
        user.name.toUpperCase(),
        user.pan.toUpperCase(),
        user.mobile,
        user.dob,
        user.email,
        user.account_no || null,
        user.ifsc || null
      ]
    );
    return user;
  }

  async update(id: string, updates: Partial<Omit<UserDTO, 'id'>>): Promise<UserDTO | null> {
    const setClause: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    for (const [key, val] of Object.entries(updates)) {
      setClause.push(`${key} = $${paramIndex}`);
      values.push(val);
      paramIndex++;
    }

    if (setClause.length === 0) {
      return this.findById(id);
    }

    values.push(id);
    const query = `UPDATE user_details SET ${setClause.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
    const result = await db.query(query, values);
    return result.rows[0] || null;
  }
}
export const userRepository = new UserRepository();
