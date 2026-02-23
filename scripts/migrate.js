const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

const runSqlFile = async (filename) => {
  const filePath = path.join(__dirname, '..', 'sql', filename);
  const sql = fs.readFileSync(filePath, 'utf-8');
  await pool.query(sql);
  console.log(`Executed ${filename}`);
};

const main = async () => {
  try {
    await runSqlFile('schema.sql');
    await runSqlFile('seed.sql');
    console.log('Database migration completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

main();
