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
    // Seed Users if none exist, or reset if database is empty / lacks the new admin user email
    let userCount = await User.countDocuments();
    const needsSeed = userCount === 0 || !(await User.findOne({ email: 'charlie@example.com' }));
    
    if (needsSeed) {
      console.log('Resetting and seeding mock database with clean schema...');
      // Clear existing records to avoid duplicate key errors or stale documents
      await User.deleteMany({});
      await Contribution.deleteMany({});
      const VerificationRequest = require('./models/VerificationRequest');
      await VerificationRequest.deleteMany({});

      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('password123', 10);

      const seededUsers = await User.insertMany([
        { name: 'Alice Smith (Intern)', email: 'alice@example.com', password: hashedPassword, role: 'intern' },
        { name: 'Bob Jones (Intern)', email: 'bob@example.com', password: hashedPassword, role: 'intern' },
        { name: 'Charlie Admin', email: 'charlie@example.com', password: hashedPassword, role: 'admin' },
      ]);
      console.log('Mock users seeded successfully.');

      // Seed standard contributions
      const adminUser = seededUsers.find(u => u.role === 'admin');
      const internUserAlice = seededUsers.find(u => u.name.includes('Alice'));
      const internUserBob = seededUsers.find(u => u.name.includes('Bob'));

      console.log('Seeding initial contributions...');
      const seededContributions = await Contribution.insertMany([
        {
          title: 'Code Review Guidelines',
          content: '1. Keep pull requests under 400 lines of code.\n2. Write unit tests for all public helper methods.\n3. Make sure all CI checks pass before requesting reviews.\n4. Comment on non-obvious architecture design choices.',
          lastUpdatedBy: adminUser._id
        },
        {
          title: 'Git Branching Strategy',
          content: 'We follow a simplified GitHub Flow model:\n- main is always deployable and represents production.\n- feature/branch-name branches should be created from main.\n- Create a Pull Request to merge features back to main.',
          lastUpdatedBy: internUserAlice._id
        }
      ]);
      console.log('Initial contributions seeded successfully.');

      console.log('Seeding mock verification requests...');
      const codeReviewCont = seededContributions.find(c => c.title === 'Code Review Guidelines');
      await VerificationRequest.insertMany([
        {
          contributionId: codeReviewCont._id,
          title: 'Code Review Guidelines',
          requestedBy: internUserAlice._id,
          originalText: codeReviewCont.content,
          proposedText: codeReviewCont.content + '\n5. Absolutely do not commit sensitive files or credentials to Git history.',
          type: 'edit',
          status: 'pending'
        },
        {
          title: 'Vulnerability Disclosure Policy',
          requestedBy: internUserBob._id,
          originalText: '',
          proposedText: 'If you discover a security vulnerability in our codebase:\n1. Open a private security advisory instead of a public issue.\n2. Email security@kadam-trainees.org with detailed reproduction steps.\n3. Allow up to 90 days for verification and patching before disclosure.',
          type: 'new',
          status: 'pending'
        }
      ]);
      console.log('Mock verification requests seeded successfully.');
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

