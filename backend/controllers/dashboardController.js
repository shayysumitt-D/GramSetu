const Application = require('../models/Application');
const Grievance = require('../models/Grievance');
const User = require('../models/User');
const Notification = require('../models/Notification');

const getCitizenDashboard = async (req, res, next) => {
  try {
    const citizenId = req.user._id;
    const [
      totalApplications, pendingApplications, approvedApplications, completedApplications,
      totalGrievances, pendingGrievances, recentApplications, recentGrievances,
      appStatusDistRaw,
    ] = await Promise.all([
      Application.countDocuments({ citizen: citizenId }),
      Application.countDocuments({ citizen: citizenId, status: { $in: ['submitted', 'under_review', 'additional_information_required'] } }),
      Application.countDocuments({ citizen: citizenId, status: 'approved' }),
      Application.countDocuments({ citizen: citizenId, status: 'completed' }),
      Grievance.countDocuments({ citizen: citizenId }),
      Grievance.countDocuments({ citizen: citizenId, status: { $in: ['submitted', 'under_review', 'in_progress'] } }),
      Application.find({ citizen: citizenId }).sort({ createdAt: -1 }).limit(5),
      Grievance.find({ citizen: citizenId }).sort({ createdAt: -1 }).limit(5),
      Application.aggregate([{ $match: { citizen: citizenId } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    // Convert aggregation array → plain object { status: count }
    const appStatusDistribution = {};
    appStatusDistRaw.forEach(({ _id, count }) => { appStatusDistribution[_id] = count; });

    res.status(200).json({
      success: true,
      data: {
        totalApplications,
        pendingApplications,
        approvedApplications,
        completedApplications,
        totalGrievances,
        pendingGrievances,
        recentApplications,
        recentGrievances,
        appStatusDistribution,
      },
    });
  } catch (error) { next(error); }
};

const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalCitizens, totalApplications, pendingApplications, approvedApplications, rejectedApplications,
      totalGrievances, pendingGrievances, resolvedGrievances,
      recentApplications, recentGrievances, appStatusDistRaw, grievanceCategoryDistRaw,
    ] = await Promise.all([
      User.countDocuments({ role: 'citizen' }),
      Application.countDocuments(),
      Application.countDocuments({ status: { $in: ['submitted', 'under_review', 'additional_information_required'] } }),
      Application.countDocuments({ status: 'approved' }),
      Application.countDocuments({ status: 'rejected' }),
      Grievance.countDocuments(),
      Grievance.countDocuments({ status: { $in: ['submitted', 'under_review', 'in_progress'] } }),
      Grievance.countDocuments({ status: 'resolved' }),
      Application.find().sort({ createdAt: -1 }).limit(5).populate('citizen', 'name village'),
      Grievance.find().sort({ createdAt: -1 }).limit(5).populate('citizen', 'name village'),
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Grievance.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    ]);

    // Convert to plain objects
    const appStatusDistribution = {};
    appStatusDistRaw.forEach(({ _id, count }) => { appStatusDistribution[_id] = count; });

    const grievanceCategoryDistribution = {};
    grievanceCategoryDistRaw.forEach(({ _id, count }) => { grievanceCategoryDistribution[_id] = count; });

    res.status(200).json({
      success: true,
      data: {
        totalCitizens,
        totalApplications,
        pendingApplications,
        approvedApplications,
        rejectedApplications,
        totalGrievances,
        pendingGrievances,
        resolvedGrievances,
        recentApplications,
        recentGrievances,
        appStatusDistribution,
        grievanceCategoryDistribution,
      },
    });
  } catch (error) { next(error); }
};

module.exports = { getCitizenDashboard, getAdminDashboard };
