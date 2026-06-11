import { db } from './config/db';

async function check() {
  try {
    const res = await db.query("SELECT id, name FROM user_details WHERE id = 'user_sandeep'");
    console.log('Result for user_sandeep:', res.rows);
  } catch (err) {
    console.error('Error running DB query:', err);
  } finally {
    db.end();
  }
}

check();
