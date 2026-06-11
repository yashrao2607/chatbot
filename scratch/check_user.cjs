const { Pool } = require('pg');
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: '12345678',
  database: 'blostem_fd'
});

pool.query("SELECT id, name FROM user_details WHERE id = 'user_sandeep'", (err, res) => {
  if (err) {
    console.error(err);
  } else {
    console.log('Result for user_sandeep:', res.rows);
  }
  pool.end();
});
