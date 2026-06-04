const { Sequelize } = require('sequelize');
const mysql = require('mysql2/promise');
require('dotenv').config();

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = parseInt(process.env.DB_PORT || '3306', 10);
const dbUser = process.env.DB_USER || 'root';
const dbPassword = process.env.DB_PASSWORD || '';
const dbName = process.env.DB_NAME || 'sales_analytics_db';

let sequelize;

async function initializeDatabase() {
  try {
    // 1. Try to connect to the MySQL server and create database if it doesn't exist
    console.log(`Database Config: Connecting to MySQL server at ${dbHost}:${dbPort} as user "${dbUser}"...`);
    const connection = await mysql.createConnection({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPassword,
      connectTimeout: 4000
    });
    
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    await connection.end();
    console.log(`Database Config: Database "${dbName}" verified/created successfully.`);

    // 2. Initialize Sequelize with the database name
    sequelize = new Sequelize(dbName, dbUser, dbPassword, {
      host: dbHost,
      port: dbPort,
      dialect: 'mysql',
      logging: false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    });

    // Test Sequelize connection
    await sequelize.authenticate();
    console.log('Database Config: Connected to MySQL database via Sequelize ORM.');
    return sequelize;
  } catch (error) {
    console.error(`\n[DATABASE CRITICAL ERROR]: Failed to connect to MySQL server. Error: ${error.message}`);
    console.error('Please verify that the MySQL Server service is running and that your credentials in the .env file are correct.\n');
    throw error;
  }
}

// Initial default Sequelize instance configured for MySQL
sequelize = new Sequelize(dbName, dbUser, dbPassword, {
  host: dbHost,
  port: dbPort,
  dialect: 'mysql',
  logging: false
});

module.exports = {
  sequelize,
  initializeDatabase,
  getSequelizeInstance: () => sequelize
};
