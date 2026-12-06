const express = require('express');
const router = express.Router();
const { submitApplication, getMyApplications, getApplicationById, getAllApplications, updateApplicationStatus, getApplicationTimeline } = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');
router.post('/', protect, authorize('citizen'), submitApplication);
router.get('/my', protect, authorize('citizen'), getMyApplications);
router.get('/', protect, authorize('admin'), getAllApplications);
router.get('/:id', protect, getApplicationById);
router.put('/:id/status', protect, authorize('admin'), updateApplicationStatus);
router.get('/:id/timeline', protect, getApplicationTimeline);
module.exports = router;

