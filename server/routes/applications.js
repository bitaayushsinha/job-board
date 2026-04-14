const express = require('express');
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { sendApplicationConfirmation, sendNewApplicationAlert, sendStatusUpdate } = require('../utils/email');

const router = express.Router();

// @route   POST /api/applications/:jobId
// @desc    Apply for a job with resume upload
// @access  Private (Candidate)
router.post('/:jobId', protect, authorize('candidate'), upload.single('resume'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId).populate('employer', 'name email');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.status === 'closed') {
      return res.status(400).json({ message: 'This job is no longer accepting applications' });
    }

    // Check for duplicate application
    const existingApp = await Application.findOne({
      job: req.params.jobId,
      candidate: req.user._id
    });

    if (existingApp) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Resume file is required' });
    }

    const application = await Application.create({
      job: req.params.jobId,
      candidate: req.user._id,
      resume: req.file.filename,
      coverLetter: req.body.coverLetter || ''
    });

    // Increment applications count on the job
    await Job.findByIdAndUpdate(req.params.jobId, {
      $inc: { applicationsCount: 1 }
    });

    // Send email notifications (non-blocking)
    sendApplicationConfirmation(
      req.user.email, req.user.name, job.title, job.company
    );
    if (job.employer && job.employer.email) {
      sendNewApplicationAlert(
        job.employer.email, job.employer.name, req.user.name, job.title
      );
    }

    const populated = await Application.findById(application._id)
      .populate('job', 'title company location type')
      .populate('candidate', 'name email');

    res.status(201).json(populated);
  } catch (error) {
    console.error('Apply error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }
    res.status(500).json({ message: 'Server error submitting application' });
  }
});

// @route   GET /api/applications/my-applications
// @desc    Get candidate's applications
// @access  Private (Candidate)
router.get('/my-applications', protect, authorize('candidate'), async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.user._id })
      .populate('job', 'title company location type salary status')
      .sort('-appliedAt');

    res.json(applications);
  } catch (error) {
    console.error('Get my applications error:', error);
    res.status(500).json({ message: 'Server error fetching applications' });
  }
});

// @route   GET /api/applications/job/:jobId
// @desc    Get applications for a specific job (employer view)
// @access  Private (Employer)
router.get('/job/:jobId', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate('candidate', 'name email phone location skills experience education bio')
      .sort('-appliedAt');

    res.json(applications);
  } catch (error) {
    console.error('Get job applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/applications/:id/status
// @desc    Update application status (employer)
// @access  Private (Employer)
router.put('/:id/status', protect, authorize('employer'), async (req, res) => {
  try {
    const { status } = req.body;

    if (!['pending', 'reviewed', 'shortlisted', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const application = await Application.findById(req.params.id)
      .populate('job', 'title employer')
      .populate('candidate', 'name email');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (application.job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    application.status = status;
    if (req.body.employerNotes) {
      application.employerNotes = req.body.employerNotes;
    }
    await application.save();

    // Send status update email (non-blocking)
    sendStatusUpdate(
      application.candidate.email,
      application.candidate.name,
      application.job.title,
      status
    );

    res.json(application);
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: 'Server error updating status' });
  }
});

module.exports = router;
