const mysql = require('mysql2/promise');
require('dotenv').config();

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = parseInt(process.env.DB_PORT || '3306', 10);
const dbUser = process.env.DB_USER || 'root';
const dbPassword = process.env.DB_PASSWORD || '';
const dbName = process.env.DB_NAME || 'sales_analytics_db';

async function testConnection() {
  console.log('Testing MySQL Connection...');
  console.log(`Host: ${dbHost}`);
  console.log(`Port: ${dbPort}`);
  console.log(`User: ${dbUser}`);
  console.log(`DB Name: ${dbName}`);
  console.log(`Password: ${dbPassword ? '********' : '(empty)'}`);

  try {
    const connection = await mysql.createConnection({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPassword,
      connectTimeout: 4000
    });
    console.log('\n✅ SUCCESS: Successfully connected to MySQL server!');
    
    const [rows] = await connection.query(`SHOW DATABASES LIKE '${dbName}'`);
    if (rows.length > 0) {
      console.log(`✅ SUCCESS: Database "${dbName}" already exists.`);
    } else {
      console.log(`ℹ️ INFO: Database "${dbName}" does not exist yet (it will be created by the server).`);
    }
    
    await connection.end();
  } catch (error) {
    console.error('\n❌ ERROR: Failed to connect to MySQL server.');
    console.error(`Error Code: ${error.code}`);
    console.error(`Error Message: ${error.message}`);
    console.error('\nTroubleshooting tips:');
    console.error('1. Check if the MySQL service is running (we verified it is).');
    console.error('2. Update DB_PASSWORD in backend/.env with your MySQL root password.');
    console.error('3. Run node test-db.js again to verify.');
  }
}

testConnection();
