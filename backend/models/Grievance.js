const mongoose = require('mongoose');

const grievanceTimelineSchema = new mongoose.Schema({
  status: { type: String, required: true },
  message: { type: String, required: true },
  changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  changedAt: { type: Date, default: Date.now },
});

const grievanceSchema = new mongoose.Schema(
  {
    referenceNumber: { type: String, unique: true, index: true },
    citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Roads', 'Water Supply', 'Sanitation', 'Street Lights', 'Drainage', 'Electricity', 'Public Facilities', 'Other'],
    },
    description: { type: String, required: true, trim: true },
    village: { type: String, required: true, trim: true },
    location: { type: String, trim: true },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'in_progress', 'resolved', 'rejected'],
      default: 'submitted',
    },
    adminResponse: { type: String, trim: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timeline: [grievanceTimelineSchema],
  },
  { timestamps: true }
);

grievanceSchema.index({ citizen: 1, status: 1 });
grievanceSchema.index({ category: 1, priority: 1 });
grievanceSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Grievance', grievanceSchema);
