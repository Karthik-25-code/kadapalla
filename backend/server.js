require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const User = require('./models/User');
const Contribution = require('./models/Contribution');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', require('./routes/api'));

// Root endpoint
app.get('/', (req, res) => {
  res.send('Contributions Management API is running...');
});

// Port configuration
const PORT = process.env.PORT || 5000;

// Connect to DB and seed data if needed
connectDB().then(async () => {
  try {
    // Seed Users if none exist
    let userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('No users found. Seeding mock users...');
      const seededUsers = await User.insertMany([
        { name: 'Alice Smith (Intern)', role: 'intern' },
        { name: 'Bob Jones (Intern)', role: 'intern' },
        { name: 'Charlie Admin', role: 'admin' },
      ]);
      console.log('Mock users seeded successfully.');

      // Seed standard contributions
      const adminUser = seededUsers.find(u => u.role === 'admin');
      const internUser = seededUsers.find(u => u.role === 'intern');

      console.log('Seeding initial contributions...');
      await Contribution.insertMany([
        {
          title: 'Code Review Guidelines',
          content: '1. Keep pull requests under 400 lines of code.\n2. Write unit tests for all public helper methods.\n3. Make sure all CI checks pass before requesting reviews.\n4. Comment on non-obvious architecture design choices.',
          lastUpdatedBy: adminUser._id
        },
        {
          title: 'Git Branching Strategy',
          content: 'We follow a simplified GitHub Flow model:\n- main is always deployable and represents production.\n- feature/branch-name branches should be created from main.\n- Create a Pull Request to merge features back to main.',
          lastUpdatedBy: internUser._id
        }
      ]);
      console.log('Initial contributions seeded successfully.');
    }
  } catch (err) {
    console.error('Failed to seed database:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Database connection failed. Express server not started.', err.message);
});

module.exports = app;

