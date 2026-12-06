const express = require('express');
const router = express.Router();
const { getPublishedSchemes, getSchemeBySlug, getAdminAllSchemes, createScheme, updateScheme, deleteScheme } = require('../controllers/schemeController');
const { protect, authorize } = require('../middleware/authMiddleware');
router.get('/', getPublishedSchemes);
router.get('/admin/all', protect, authorize('admin'), getAdminAllSchemes);
router.get('/:slug', getSchemeBySlug);
router.post('/', protect, authorize('admin'), createScheme);
router.put('/:id', protect, authorize('admin'), updateScheme);
router.delete('/:id', protect, authorize('admin'), deleteScheme);
module.exports = router;

