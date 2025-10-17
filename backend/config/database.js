const mysql = require('mysql2/promise');

const dbConfig = {
  host: '10.82.4.36',
  user: 'phonebook',
  password: 'koobenohp',
  database: 'asterisk',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

module.exports = pool;