const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Contribution = require('../models/Contribution');
const VerificationRequest = require('../models/VerificationRequest');

// 1. GET /api/users - Fetch or seed mock users for testing
router.get('/users', async (req, res) => {
  try {
    let users = await User.find();
    if (users.length === 0) {
      users = await User.insertMany([
        { name: 'Alice Smith (Intern)', role: 'intern' },
        { name: 'Bob Jones (Intern)', role: 'intern' },
        { name: 'Admin Charlie', role: 'admin' },
      ]);
    }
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

// 3. POST /api/verify/request - Submit a new or edit verification request
router.post('/verify/request', async (req, res) => {
  try {
    const { title, proposedText, contributionId, requestedBy, type } = req.body;

    if (!title || !proposedText || !requestedBy || !type) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!['new', 'edit'].includes(type)) {
      return res.status(400).json({ error: 'Invalid request type' });
    }

    // Verify user exists and is an intern (or admin, but usually intern/employee)
    const user = await User.findById(requestedBy);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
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

// 4. GET /api/admin/requests - Fetches all pending requests for the admin
router.get('/admin/requests', async (req, res) => {
  try {
    const requests = await VerificationRequest.find({ status: 'pending' })
      .populate('requestedBy', 'name role')
      .populate('contributionId', 'title content lastUpdatedBy')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. PATCH /api/admin/requests/:id/resolve - Admin resolve action (approve/reject)
router.patch('/admin/requests/:id/resolve', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, resolverId } = req.body; // resolverId would be the admin user resolving it

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Status must be approved or rejected' });
    }

    if (!resolverId) {
      return res.status(400).json({ error: 'Resolver ID (Admin user) is required' });
    }

    // Verify resolver is an admin
    const resolver = await User.findById(resolverId);
    if (!resolver || resolver.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can resolve requests' });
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
