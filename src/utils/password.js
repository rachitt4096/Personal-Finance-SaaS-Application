const bcrypt = require('bcryptjs');

const hashPassword = (value) => bcrypt.hash(value, 12);
const verifyPassword = (value, hash) => bcrypt.compare(value, hash);

module.exports = {
  hashPassword,
  verifyPassword
};
