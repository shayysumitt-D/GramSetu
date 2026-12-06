const Application = require('../models/Application');
const Notification = require('../models/Notification');
const { generateApplicationReference } = require('../utils/generateReference');

const submitApplication = async (req, res, next) => {
  try {
    const { applicantName, village, serviceType, subject, description, contactNumber, documents } = req.body;

    const referenceNumber = await generateApplicationReference();

    const application = await Application.create({
      referenceNumber,
      citizen: req.user._id,
      applicantName,
      village,
      serviceType,
      subject,
      description,
      contactNumber,
      documents: documents || [],
      status: 'submitted',
      timeline: [{
        status: 'submitted',
        message: 'Application submitted successfully.',
        changedBy: req.user._id,
        changedAt: new Date(),
      }],
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      data: { application },
    });
  } catch (error) {
    next(error);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status, serviceType } = req.query;

    const query = { citizen: req.user._id };
    if (status) query.status = status;
    if (serviceType) query.serviceType = serviceType;

    const total = await Application.countDocuments(query);
    const applications = await Application.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('citizen', 'name email village');

    res.status(200).json({
      success: true,
      data: { applications, total, page, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('citizen', 'name email phone village')
      .populate('reviewedBy', 'name email')
      .populate('timeline.changedBy', 'name role');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    // Citizens can only view their own applications
    if (req.user.role === 'citizen' && application.citizen._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.status(200).json({ success: true, data: { application } });
  } catch (error) {
    next(error);
  }
};

const getAllApplications = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status, serviceType, search } = req.query;

    const query = {};
    if (status) query.status = status;
    if (serviceType) query.serviceType = serviceType;
    if (search) {
      query.$or = [
        { referenceNumber: { $regex: search, $options: 'i' } },
        { applicantName: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Application.countDocuments(query);
    const applications = await Application.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('citizen', 'name email village phone')
      .populate('reviewedBy', 'name');

    res.status(200).json({
      success: true,
      data: { applications, total, page, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, adminNote, message } = req.body;

    const validStatuses = ['submitted', 'under_review', 'additional_information_required', 'approved', 'rejected', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const application = await Application.findById(req.params.id).populate('citizen', 'name');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    application.status = status;
    if (adminNote !== undefined) application.adminNote = adminNote;
    application.reviewedBy = req.user._id;

    const timelineMessage = message || `Status updated to ${status.replace(/_/g, ' ')}.`;
    application.timeline.push({
      status,
      message: timelineMessage,
      changedBy: req.user._id,
      changedAt: new Date(),
    });

    await application.save();

    // Create notification for citizen
    const statusLabels = {
      submitted: 'Submitted',
      under_review: 'Under Review',
      additional_information_required: 'Additional Information Required',
      approved: 'Approved',
      rejected: 'Rejected',
      completed: 'Completed',
    };

    await Notification.create({
      recipient: application.citizen._id,
      title: `Application ${statusLabels[status]}`,
      message: `Your application ${application.referenceNumber} has been updated to: ${statusLabels[status]}. ${adminNote ? 'Note: ' + adminNote : ''}`,
      type: 'application_update',
      relatedApplication: application._id,
    });

    const updated = await Application.findById(application._id)
      .populate('citizen', 'name email village phone')
      .populate('reviewedBy', 'name')
      .populate('timeline.changedBy', 'name role');

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully.',
      data: { application: updated },
    });
  } catch (error) {
    next(error);
  }
};

const getApplicationTimeline = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('timeline.changedBy', 'name role');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    if (req.user.role === 'citizen' && application.citizen.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.status(200).json({ success: true, data: { timeline: application.timeline } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitApplication,
  getMyApplications,
  getApplicationById,
  getAllApplications,
  updateApplicationStatus,
  getApplicationTimeline,
};
