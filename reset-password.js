const bcrypt = require('bcryptjs');
const pool = require('./src/config/db');

async function resetPassword() {
  const hash = await bcrypt.hash('Admin@1234', 10);
  const result = await pool.query(
    "UPDATE users SET password_hash = $1 WHERE email = 'rahulelecworks@gmail.com' RETURNING email, role",
    [hash]
  );
  console.log('Updated:', result.rows);
  process.exit(0);
}

resetPassword().catch(console.error);