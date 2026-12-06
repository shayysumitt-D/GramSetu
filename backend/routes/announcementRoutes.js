const express = require('express');
const router = express.Router();
const { getPublishedAnnouncements, getAnnouncementBySlug, getAdminAllAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } = require('../controllers/announcementController');
const { protect, authorize } = require('../middleware/authMiddleware');
router.get('/', getPublishedAnnouncements);
router.get('/admin/all', protect, authorize('admin'), getAdminAllAnnouncements);
router.get('/:slug', getAnnouncementBySlug);
router.post('/', protect, authorize('admin'), createAnnouncement);
router.put('/:id', protect, authorize('admin'), updateAnnouncement);
router.delete('/:id', protect, authorize('admin'), deleteAnnouncement);
module.exports = router;

