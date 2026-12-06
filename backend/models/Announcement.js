const mongoose = require('mongoose');
const slugify = require('slugify');

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    slug: { type: String, unique: true },
    content: { type: String, required: [true, 'Content is required'] },
    category: {
      type: String,
      enum: ['General', 'Health', 'Agriculture', 'Infrastructure', 'Events', 'Emergency', 'Other'],
      default: 'General',
    },
    priority: { type: String, enum: ['normal', 'important', 'urgent'], default: 'normal' },
    publishedAt: { type: Date },
    expiresAt: { type: Date },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

announcementSchema.index({ status: 1, publishedAt: -1 });
announcementSchema.index({ slug: 1 });

announcementSchema.pre('save', function (next) {
  if (this.isModified('title') || this.isNew) {
    this.slug = slugify(this.title, { lower: true, strict: true }) + '-' + Date.now();
  }
  next();
});

module.exports = mongoose.model('Announcement', announcementSchema);
