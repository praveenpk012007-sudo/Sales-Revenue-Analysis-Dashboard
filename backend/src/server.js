const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { initializeDatabase } = require('./config/db');
const { initModels } = require('./models');
const apiRoutes = require('./routes/api');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors({
  origin: '*', // For development flexibility
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Healthy check route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date() });
});

// Bind API routes
app.use('/api', apiRoutes);

// Seed function for default administrator
async function seedDefaultAdmin(User) {
  try {
    const count = await User.count();
    if (count === 0) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      
      await User.create({
        username: 'admin',
        email: 'admin@dashboard.com',
        password: hashedPassword,
        role: 'admin'
      });
      
      console.log('\n======================================================');
      console.log('SEED SYSTEM: Seeded default administrator account.');
      console.log('  Username: admin');
      console.log('  Password: admin123');
      console.log('  Email:    admin@dashboard.com');
      console.log('======================================================\n');
    }
  } catch (error) {
    console.error('SEED SYSTEM ERROR: Failed to seed admin user:', error);
  }
}

// Start Server
async function startServer() {
  try {
    // 1. Initialize DB connection (MySQL or Fallback to SQLite)
    console.log('Starting application initialization...');
    const sequelize = await initializeDatabase();
    
    // 2. Initialize Models
    const { User } = initModels(sequelize);
    
    // 3. Sync Database Tables
    console.log('Synchronizing database models with database tables...');
    await sequelize.sync();
    console.log('Database tables synchronized.');

    // 4. Seed Default admin if table is empty
    await seedDefaultAdmin(User);

    // 5. Start Server listening
    app.listen(PORT, () => {
      console.log(`\n>>> Sales Analytics Backend Server is running on port ${PORT}`);
      console.log(`>>> Health check API endpoint: http://localhost:${PORT}/health`);
      console.log(`>>> Main API prefix endpoint: http://localhost:${PORT}/api\n`);
    });
  } catch (error) {
    console.error('CRITICAL STARTUP ERROR: Backend server failed to start:', error);
    process.exit(1);
  }
}

startServer();
