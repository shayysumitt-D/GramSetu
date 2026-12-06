const Announcement = require('../models/Announcement');

const getPublishedAnnouncements = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { search, category, priority } = req.query;

    const now = new Date();
    const query = {
      status: 'published',
      $and: [
        { $or: [{ expiresAt: { $gt: now } }, { expiresAt: null }, { expiresAt: { $exists: false } }] },
      ],
    };
    if (category) query.category = category;
    if (priority) query.priority = priority;
    if (search) {
      query.$and.push({ $or: [{ title: { $regex: search, $options: 'i' } }, { content: { $regex: search, $options: 'i' } }] });
    }

    const total = await Announcement.countDocuments(query);
    const announcements = await Announcement.find(query)
      .sort({ priority: -1, publishedAt: -1 })
      .skip(skip).limit(limit)
      .populate('createdBy', 'name');
    res.status(200).json({ success: true, data: { announcements, total, page, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

const getAnnouncementBySlug = async (req, res, next) => {
  try {
    const announcement = await Announcement.findOne({ slug: req.params.slug }).populate('createdBy', 'name');
    if (!announcement) return res.status(404).json({ success: false, message: 'Announcement not found.' });
    res.status(200).json({ success: true, data: { announcement } });
  } catch (error) { next(error); }
};

const getAdminAllAnnouncements = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status, category, priority, search } = req.query;

    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;
    if (search) query.title = { $regex: search, $options: 'i' };

    const total = await Announcement.countDocuments(query);
    const announcements = await Announcement.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('createdBy', 'name');
    res.status(200).json({ success: true, data: { announcements, total, page, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

const createAnnouncement = async (req, res, next) => {
  try {
    const data = { ...req.body, createdBy: req.user._id };
    if (data.status === 'published' && !data.publishedAt) data.publishedAt = new Date();
    const announcement = await Announcement.create(data);
    res.status(201).json({ success: true, message: 'Announcement created successfully.', data: { announcement } });
  } catch (error) { next(error); }
};

const updateAnnouncement = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.status === 'published') {
      const existing = await Announcement.findById(req.params.id);
      if (existing && existing.status !== 'published') data.publishedAt = new Date();
    }
    const announcement = await Announcement.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!announcement) return res.status(404).json({ success: false, message: 'Announcement not found.' });
    res.status(200).json({ success: true, message: 'Announcement updated.', data: { announcement } });
  } catch (error) { next(error); }
};

const deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) return res.status(404).json({ success: false, message: 'Announcement not found.' });
    res.status(200).json({ success: true, message: 'Announcement deleted successfully.' });
  } catch (error) { next(error); }
};

module.exports = { getPublishedAnnouncements, getAnnouncementBySlug, getAdminAllAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement };

