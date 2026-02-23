const { pool, query } = require('../config/db');

const createTransaction = async ({
  userId,
  accountId,
  categoryId,
  type,
  amount,
  merchant,
  note,
  occurredAt
}) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const accountResult = await client.query(
      'SELECT id, current_balance FROM accounts WHERE id = $1 AND user_id = $2 FOR UPDATE',
      [accountId, userId]
    );

    if (accountResult.rowCount === 0) {
      const notFoundError = new Error('Account not found');
      notFoundError.code = 'ACCOUNT_NOT_FOUND';
      throw notFoundError;
    }

    const signedAmount = type === 'credit' ? amount : -amount;

    const transactionResult = await client.query(
      `INSERT INTO transactions
        (user_id, account_id, category_id, type, amount, merchant, note, occurred_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, user_id, account_id, category_id, type, amount, merchant, note, occurred_at, created_at`,
      [userId, accountId, categoryId || null, type, amount, merchant || null, note || null, occurredAt]
    );

    await client.query(
      `UPDATE accounts
       SET current_balance = current_balance + $1,
           updated_at = NOW()
       WHERE id = $2`,
      [signedAmount, accountId]
    );

    await client.query('COMMIT');
    return transactionResult.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const listTransactions = async ({
  userId,
  accountId,
  type,
  from,
  to,
  page = 1,
  limit = 20
}) => {
  const conditions = ['t.user_id = $1'];
  const values = [userId];

  if (accountId) {
    values.push(accountId);
    conditions.push(`t.account_id = $${values.length}`);
  }

  if (type) {
    values.push(type);
    conditions.push(`t.type = $${values.length}`);
  }

  if (from) {
    values.push(from);
    conditions.push(`t.occurred_at >= $${values.length}`);
  }

  if (to) {
    values.push(to);
    conditions.push(`t.occurred_at <= $${values.length}`);
  }

  const whereClause = conditions.join(' AND ');

  const countResult = await query(
    `SELECT COUNT(*)::int AS total
     FROM transactions t
     WHERE ${whereClause}`,
    values
  );

  const offset = (page - 1) * limit;
  values.push(limit);
  values.push(offset);

  const dataResult = await query(
    `SELECT t.id,
            t.account_id,
            a.name AS account_name,
            t.category_id,
            c.name AS category_name,
            t.type,
            t.amount,
            t.merchant,
            t.note,
            t.occurred_at,
            t.created_at
     FROM transactions t
     INNER JOIN accounts a ON a.id = t.account_id
     LEFT JOIN categories c ON c.id = t.category_id
     WHERE ${whereClause}
     ORDER BY t.occurred_at DESC, t.created_at DESC
     LIMIT $${values.length - 1}
     OFFSET $${values.length}`,
    values
  );

  return {
    data: dataResult.rows,
    total: countResult.rows[0].total,
    page,
    limit
  };
};

const getMonthlySummary = async ({ userId, monthDate }) => {
  const result = await query(
    `SELECT DATE_TRUNC('month', $2::date) AS month,
            COALESCE(SUM(CASE WHEN type = 'credit' THEN amount END), 0)::numeric(14,2) AS income,
            COALESCE(SUM(CASE WHEN type = 'debit' THEN amount END), 0)::numeric(14,2) AS expenses,
            COALESCE(SUM(CASE WHEN type = 'credit' THEN amount WHEN type = 'debit' THEN -amount END), 0)::numeric(14,2) AS net
     FROM transactions
     WHERE user_id = $1
       AND occurred_at >= DATE_TRUNC('month', $2::date)
       AND occurred_at < DATE_TRUNC('month', $2::date) + INTERVAL '1 month'`,
    [userId, monthDate]
  );

  return result.rows[0];
};

module.exports = {
  createTransaction,
  listTransactions,
  getMonthlySummary
};
