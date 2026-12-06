const Scheme = require('../models/Scheme');

const getPublishedSchemes = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 9;
    const skip = (page - 1) * limit;
    const { search, category } = req.query;

    const query = { status: 'published' };
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Scheme.countDocuments(query);
    const schemes = await Scheme.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);
    res.status(200).json({ success: true, data: { schemes, total, page, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

const getSchemeBySlug = async (req, res, next) => {
  try {
    const query = { slug: req.params.slug };
    if (!req.user || req.user.role !== 'admin') query.status = 'published';
    const scheme = await Scheme.findOne(query).populate('createdBy', 'name');
    if (!scheme) return res.status(404).json({ success: false, message: 'Scheme not found.' });
    res.status(200).json({ success: true, data: { scheme } });
  } catch (error) { next(error); }
};

const getAdminAllSchemes = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status, category, search } = req.query;

    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (search) query.title = { $regex: search, $options: 'i' };

    const total = await Scheme.countDocuments(query);
    const schemes = await Scheme.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('createdBy', 'name');
    res.status(200).json({ success: true, data: { schemes, total, page, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

const createScheme = async (req, res, next) => {
  try {
    const scheme = await Scheme.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, message: 'Scheme created successfully.', data: { scheme } });
  } catch (error) { next(error); }
};

const updateScheme = async (req, res, next) => {
  try {
    const scheme = await Scheme.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!scheme) return res.status(404).json({ success: false, message: 'Scheme not found.' });
    res.status(200).json({ success: true, message: 'Scheme updated successfully.', data: { scheme } });
  } catch (error) { next(error); }
};

const deleteScheme = async (req, res, next) => {
  try {
    const scheme = await Scheme.findByIdAndDelete(req.params.id);
    if (!scheme) return res.status(404).json({ success: false, message: 'Scheme not found.' });
    res.status(200).json({ success: true, message: 'Scheme deleted successfully.' });
  } catch (error) { next(error); }
};

module.exports = { getPublishedSchemes, getSchemeBySlug, getAdminAllSchemes, createScheme, updateScheme, deleteScheme };

