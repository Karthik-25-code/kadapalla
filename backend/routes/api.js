const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Contribution = require('../models/Contribution');
const VerificationRequest = require('../models/VerificationRequest');

// 1. POST /api/auth/login - User login
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const JWT_SECRET = process.env.JWT_SECRET || 'jwt_secret_key_123';
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });

    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. GET /api/auth/me - Get current user profile
router.get('/auth/me', auth, async (req, res) => {
  res.json(req.user);
});

// 3. GET /api/users - Fetch mock users for login screen
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. GET /api/contributions - Fetches all live, approved contributions
router.get('/contributions', async (req, res) => {
  try {
    const contributions = await Contribution.find()
      .populate('lastUpdatedBy', 'name role')
      .sort({ updatedAt: -1 });
    res.json(contributions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/interns/:username - Fetch public profile, contributions, and verification requests for a specific intern
router.get('/interns/:username', async (req, res) => {
  try {
    const { username } = req.params;
    if (!username) {
      return res.status(400).json({ error: 'Username parameter is required' });
    }

    // Find the user by comparing normalized names case-insensitively
    const users = await User.find().select('-password');
    const targetUser = users.find(u => {
      const normalizedDBName = u.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const normalizedParam = username.toLowerCase().replace(/[^a-z0-9]/g, '');
      return normalizedDBName === normalizedParam;
    }) || users.find(u => {
      const normalizedDBName = u.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const normalizedParam = username.toLowerCase().replace(/[^a-z0-9]/g, '');
      const strippedDBName = normalizedDBName.replace('intern', '');
      return strippedDBName === normalizedParam || strippedDBName.startsWith(normalizedParam) || strippedDBName.includes(normalizedParam);
    }) || users.find(u => {
      const normalizedDBName = u.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const normalizedParam = username.toLowerCase().replace(/[^a-z0-9]/g, '');
      return normalizedDBName.startsWith(normalizedParam) || normalizedDBName.includes(normalizedParam);
    });

    if (!targetUser) {
      return res.status(404).json({ error: `Intern profile not found for '${username}'` });
    }

    // Fetch live contributions created/updated by this intern
    const contributions = await Contribution.find({ lastUpdatedBy: targetUser._id })
      .populate('lastUpdatedBy', 'name role')
      .sort({ updatedAt: -1 });

    // Fetch verification requests submitted by this intern
    const verificationRequests = await VerificationRequest.find({ requestedBy: targetUser._id })
      .populate('requestedBy', 'name role')
      .populate('contributionId', 'title content')
      .sort({ createdAt: -1 });

    res.json({
      user: targetUser,
      contributions,
      verificationRequests
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. POST /api/verify/request - Submit a new or edit verification request
router.post('/verify/request', auth, async (req, res) => {
  try {
    const { title, proposedText, contributionId, type } = req.body;
    const requestedBy = req.user._id;

    if (!title || !proposedText || !type) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!['new', 'edit'].includes(type)) {
      return res.status(400).json({ error: 'Invalid request type' });
    }

    let originalText = '';
    
    if (type === 'edit') {
      if (!contributionId) {
        return res.status(400).json({ error: 'contributionId is required for edit requests' });
      }
      const contribution = await Contribution.findById(contributionId);
      if (!contribution) {
        return res.status(404).json({ error: 'Original contribution not found' });
      }
      
      // Enforce: User can only edit their own contributions (unless they are admin)
      if (contribution.lastUpdatedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied. You can only request edits to your own contributions.' });
      }
      
      originalText = contribution.content;
    }

    const verificationRequest = new VerificationRequest({
      contributionId: type === 'edit' ? contributionId : undefined,
      title,
      requestedBy,
      originalText,
      proposedText,
      type,
      status: 'pending'
    });

    await verificationRequest.save();
    
    // Return populated request for immediate UI updates if needed
    const populatedRequest = await VerificationRequest.findById(verificationRequest._id)
      .populate('requestedBy', 'name role')
      .populate('contributionId', 'title content');

    res.status(201).json({
      message: 'Verification request submitted successfully',
      request: populatedRequest
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. GET /api/admin/requests - Fetches all pending requests for the admin
router.get('/admin/requests', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin access only.' });
    }

    const requests = await VerificationRequest.find({ status: 'pending' })
      .populate('requestedBy', 'name role')
      .populate('contributionId', 'title content lastUpdatedBy')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. PATCH /api/admin/requests/:id/resolve - Admin resolve action (approve/reject)
router.patch('/admin/requests/:id/resolve', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const resolverId = req.user._id;

    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can resolve requests' });
    }

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Status must be approved or rejected' });
    }

    const verificationRequest = await VerificationRequest.findById(id);
    if (!verificationRequest) {
      return res.status(404).json({ error: 'Verification request not found' });
    }

    if (verificationRequest.status !== 'pending') {
      return res.status(400).json({ error: 'Request has already been resolved' });
    }

    if (status === 'approved') {
      if (verificationRequest.type === 'new') {
        // Create new Contribution
        const newContribution = new Contribution({
          title: verificationRequest.title,
          content: verificationRequest.proposedText,
          lastUpdatedBy: verificationRequest.requestedBy // attribute back to requester
        });
        await newContribution.save();
        
        // Save the contribution link back on the verification request for records
        verificationRequest.contributionId = newContribution._id;
      } else if (verificationRequest.type === 'edit') {
        // Overwrite existing Contribution
        const contribution = await Contribution.findById(verificationRequest.contributionId);
        if (!contribution) {
          return res.status(404).json({ error: 'Contribution to update was not found' });
        }
        
        contribution.title = verificationRequest.title;
        contribution.content = verificationRequest.proposedText;
        contribution.lastUpdatedBy = verificationRequest.requestedBy;
        await contribution.save();
      }
    }

    // Set request status
    verificationRequest.status = status;
    await verificationRequest.save();

    res.json({
      message: `Request successfully ${status}`,
      request: verificationRequest
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
