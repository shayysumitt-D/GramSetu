const express = require('express');
const router = express.Router();
const { submitGrievance, getMyGrievances, getGrievanceById, getAllGrievances, updateGrievanceStatus, updateGrievanceResponse, getGrievanceTimeline } = require('../controllers/grievanceController');
const { protect, authorize } = require('../middleware/authMiddleware');
router.post('/', protect, authorize('citizen'), submitGrievance);
router.get('/my', protect, authorize('citizen'), getMyGrievances);
router.get('/', protect, authorize('admin'), getAllGrievances);
router.get('/:id', protect, getGrievanceById);
router.put('/:id/status', protect, authorize('admin'), updateGrievanceStatus);
router.put('/:id/response', protect, authorize('admin'), updateGrievanceResponse);
router.get('/:id/timeline', protect, getGrievanceTimeline);
module.exports = router;

