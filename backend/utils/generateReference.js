const Application = require('../models/Application');
const Grievance = require('../models/Grievance');

const generateApplicationReference = async () => {
  const year = new Date().getFullYear();
  const count = await Application.countDocuments();
  const padded = String(count + 1).padStart(6, '0');
  const ref = `GS-${year}-${padded}`;
  // Check uniqueness
  const existing = await Application.findOne({ referenceNumber: ref });
  if (existing) {
    // Fallback with timestamp
    return `GS-${year}-${Date.now().toString().slice(-6)}`;
  }
  return ref;
};

const generateGrievanceReference = async () => {
  const year = new Date().getFullYear();
  const count = await Grievance.countDocuments();
  const padded = String(count + 1).padStart(6, '0');
  const ref = `GR-${year}-${padded}`;
  const existing = await Grievance.findOne({ referenceNumber: ref });
  if (existing) {
    return `GR-${year}-${Date.now().toString().slice(-6)}`;
  }
  return ref;
};

module.exports = { generateApplicationReference, generateGrievanceReference };
