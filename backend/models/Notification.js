const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['application_update', 'grievance_update', 'announcement', 'general'],
      default: 'general',
    },
    relatedApplication: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
    relatedGrievance: { type: mongoose.Schema.Types.ObjectId, ref: 'Grievance' },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
