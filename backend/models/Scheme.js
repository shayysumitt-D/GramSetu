const mongoose = require('mongoose');
const slugify = require('slugify');

const schemeSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    slug: { type: String, unique: true },
    department: { type: String, trim: true },
    category: {
      type: String,
      enum: ['Agriculture', 'Health', 'Education', 'Housing', 'Women Empowerment', 'Youth', 'Social Welfare', 'Other'],
      default: 'Other',
    },
    description: { type: String, required: [true, 'Description is required'] },
    benefits: [{ type: String }],
    eligibility: [{ type: String }],
    requiredDocuments: [{ type: String }],
    applicationProcess: { type: String },
    officialWebsite: {
      type: String,
      validate: {
        validator: function (v) {
          if (!v) return true;
          return /^https?:\/\/.+/.test(v);
        },
        message: 'Please enter a valid URL starting with http:// or https://',
      },
    },
    lastDate: { type: Date },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

schemeSchema.index({ status: 1, category: 1 });
schemeSchema.index({ slug: 1 });

schemeSchema.pre('save', function (next) {
  if (this.isModified('title') || this.isNew) {
    this.slug = slugify(this.title, { lower: true, strict: true }) + '-' + Date.now();
  }
  next();
});

module.exports = mongoose.model('Scheme', schemeSchema);
