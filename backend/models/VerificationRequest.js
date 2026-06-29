const mongoose = require('mongoose');

const VerificationRequestSchema = new mongoose.Schema({
  contributionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contribution',
    required: false,
  },
  title: {
    type: String,
    required: true,
  },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  originalText: {
    type: String,
    default: '',
  },
  proposedText: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['new', 'edit'],
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
}, { timestamps: true });

module.exports = mongoose.model('VerificationRequest', VerificationRequestSchema);
