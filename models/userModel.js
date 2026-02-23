const { query } = require('../config/db');

const findByEmail = async (email) => {
  const result = await query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0] || null;
};

const findById = async (id) => {
  const result = await query(
    'SELECT id, email, full_name, created_at FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
};

const createUser = async ({ email, fullName, passwordHash }) => {
  const result = await query(
    `INSERT INTO users (email, full_name, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, email, full_name, created_at`,
    [email, fullName, passwordHash]
  );
  return result.rows[0];
};

const assignRole = async (userId, roleName = 'user') => {
  await query(
    `INSERT INTO user_roles (user_id, role_id)
     SELECT $1, id FROM roles WHERE name = $2
     ON CONFLICT (user_id, role_id) DO NOTHING`,
    [userId, roleName]
  );
};

const getUserRoles = async (userId) => {
  const result = await query(
    `SELECT r.name
     FROM roles r
     INNER JOIN user_roles ur ON ur.role_id = r.id
     WHERE ur.user_id = $1`,
    [userId]
  );

  return result.rows.map((row) => row.name);
};

const storeRefreshToken = async ({ userId, tokenHash, expiresAt }) => {
  await query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [userId, tokenHash, expiresAt]
  );
};

const hasRefreshToken = async ({ userId, tokenHash }) => {
  const result = await query(
    `SELECT id
     FROM refresh_tokens
     WHERE user_id = $1
       AND token_hash = $2
       AND revoked_at IS NULL
       AND expires_at > NOW()`,
    [userId, tokenHash]
  );

  return result.rowCount > 0;
};

const revokeRefreshToken = async ({ userId, tokenHash }) => {
  await query(
    `UPDATE refresh_tokens
     SET revoked_at = NOW()
     WHERE user_id = $1
       AND token_hash = $2
       AND revoked_at IS NULL`,
    [userId, tokenHash]
  );
};

const listUsersWithRoles = async () => {
  const result = await query(
    `SELECT u.id,
            u.email,
            u.full_name,
            u.created_at,
            COALESCE(ARRAY_AGG(r.name) FILTER (WHERE r.name IS NOT NULL), '{}') AS roles
     FROM users u
     LEFT JOIN user_roles ur ON ur.user_id = u.id
     LEFT JOIN roles r ON r.id = ur.role_id
     GROUP BY u.id
     ORDER BY u.created_at DESC`
  );

  return result.rows;
};

module.exports = {
  findByEmail,
  findById,
  createUser,
  assignRole,
  getUserRoles,
  storeRefreshToken,
  hasRefreshToken,
  revokeRefreshToken,
  listUsersWithRoles
};
