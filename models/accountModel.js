const { query } = require('../config/db');

const createAccount = async ({ userId, name, type, currency, openingBalance }) => {
  const result = await query(
    `INSERT INTO accounts (user_id, name, type, currency, current_balance)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, user_id, name, type, currency, current_balance, created_at`,
    [userId, name, type, currency, openingBalance]
  );

  return result.rows[0];
};

const listByUserId = async (userId) => {
  const result = await query(
    `SELECT id, user_id, name, type, currency, current_balance, created_at
     FROM accounts
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );

  return result.rows;
};

const findByIdForUser = async ({ accountId, userId }) => {
  const result = await query(
    `SELECT id, user_id, name, type, currency, current_balance
     FROM accounts
     WHERE id = $1 AND user_id = $2`,
    [accountId, userId]
  );

  return result.rows[0] || null;
};

module.exports = {
  createAccount,
  listByUserId,
  findByIdForUser
};
