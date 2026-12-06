const mongoose = require('mongoose');

const timelineEntrySchema = new mongoose.Schema({
  status: { type: String, required: true },
  message: { type: String, required: true },
  changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  changedAt: { type: Date, default: Date.now },
});

const applicationSchema = new mongoose.Schema(
  {
    referenceNumber: { type: String, unique: true, index: true },
    citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    applicantName: { type: String, required: true, trim: true },
    village: { type: String, required: true, trim: true },
    serviceType: {
      type: String,
      required: true,
      enum: [
        'Residence Certificate',
        'Income Certificate',
        'Local Infrastructure Request',
        'Sanitation Request',
        'Water Supply Request',
        'Other Panchayat Service',
      ],
    },
    subject: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    contactNumber: { type: String, required: true, trim: true },
    documents: [{ type: String }],
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'additional_information_required', 'approved', 'rejected', 'completed'],
      default: 'submitted',
    },
    adminNote: { type: String, trim: true },
    timeline: [timelineEntrySchema],
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

applicationSchema.index({ citizen: 1, status: 1 });
applicationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Application', applicationSchema);
