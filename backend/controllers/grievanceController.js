const Grievance = require('../models/Grievance');
const Notification = require('../models/Notification');
const { generateGrievanceReference } = require('../utils/generateReference');

const submitGrievance = async (req, res, next) => {
  try {
    const { title, category, description, village, location, priority } = req.body;

    const referenceNumber = await generateGrievanceReference();

    const grievance = await Grievance.create({
      referenceNumber,
      citizen: req.user._id,
      title,
      category,
      description,
      village,
      location,
      priority: priority || 'medium',
      status: 'submitted',
      timeline: [{
        status: 'submitted',
        message: 'Grievance submitted successfully.',
        changedBy: req.user._id,
        changedAt: new Date(),
      }],
    });

    res.status(201).json({
      success: true,
      message: 'Grievance submitted successfully.',
      data: { grievance },
    });
  } catch (error) {
    next(error);
  }
};

const getMyGrievances = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status, category } = req.query;

    const query = { citizen: req.user._id };
    if (status) query.status = status;
    if (category) query.category = category;

    const total = await Grievance.countDocuments(query);
    const grievances = await Grievance.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);

    res.status(200).json({ success: true, data: { grievances, total, page, pages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
};

const getGrievanceById = async (req, res, next) => {
  try {
    const grievance = await Grievance.findById(req.params.id)
      .populate('citizen', 'name email phone village')
      .populate('assignedTo', 'name email')
      .populate('timeline.changedBy', 'name role');

    if (!grievance) return res.status(404).json({ success: false, message: 'Grievance not found.' });

    if (req.user.role === 'citizen' && grievance.citizen._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.status(200).json({ success: true, data: { grievance } });
  } catch (error) {
    next(error);
  }
};

const getAllGrievances = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status, category, priority, search } = req.query;

    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;
    if (search) {
      query.$or = [
        { referenceNumber: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Grievance.countDocuments(query);
    const grievances = await Grievance.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('citizen', 'name email village phone')
      .populate('assignedTo', 'name');

    res.status(200).json({ success: true, data: { grievances, total, page, pages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
};

const updateGrievanceStatus = async (req, res, next) => {
  try {
    const { status, message, priority } = req.body;

    const validStatuses = ['submitted', 'under_review', 'in_progress', 'resolved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const grievance = await Grievance.findById(req.params.id).populate('citizen', 'name');
    if (!grievance) return res.status(404).json({ success: false, message: 'Grievance not found.' });

    grievance.status = status;
    if (priority) grievance.priority = priority;

    const timelineMessage = message || `Status updated to ${status.replace(/_/g, ' ')}.`;
    grievance.timeline.push({
      status,
      message: timelineMessage,
      changedBy: req.user._id,
      changedAt: new Date(),
    });

    await grievance.save();

    const statusLabels = {
      submitted: 'Submitted',
      under_review: 'Under Review',
      in_progress: 'In Progress',
      resolved: 'Resolved',
      rejected: 'Rejected',
    };

    await Notification.create({
      recipient: grievance.citizen._id,
      title: `Grievance ${statusLabels[status]}`,
      message: `Your grievance ${grievance.referenceNumber} has been updated to: ${statusLabels[status]}.`,
      type: 'grievance_update',
      relatedGrievance: grievance._id,
    });

    const updated = await Grievance.findById(grievance._id)
      .populate('citizen', 'name email village phone')
      .populate('timeline.changedBy', 'name role');

    res.status(200).json({ success: true, message: 'Grievance status updated.', data: { grievance: updated } });
  } catch (error) {
    next(error);
  }
};

const updateGrievanceResponse = async (req, res, next) => {
  try {
    const { adminResponse } = req.body;
    if (!adminResponse) return res.status(400).json({ success: false, message: 'Response is required.' });

    const grievance = await Grievance.findByIdAndUpdate(
      req.params.id,
      { adminResponse },
      { new: true }
    ).populate('citizen', 'name email village phone').populate('timeline.changedBy', 'name role');

    if (!grievance) return res.status(404).json({ success: false, message: 'Grievance not found.' });

    res.status(200).json({ success: true, message: 'Response added successfully.', data: { grievance } });
  } catch (error) {
    next(error);
  }
};

const getGrievanceTimeline = async (req, res, next) => {
  try {
    const grievance = await Grievance.findById(req.params.id).populate('timeline.changedBy', 'name role');
    if (!grievance) return res.status(404).json({ success: false, message: 'Grievance not found.' });

    if (req.user.role === 'citizen' && grievance.citizen.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.status(200).json({ success: true, data: { timeline: grievance.timeline } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitGrievance,
  getMyGrievances,
  getGrievanceById,
  getAllGrievances,
  updateGrievanceStatus,
  updateGrievanceResponse,
  getGrievanceTimeline,
};
