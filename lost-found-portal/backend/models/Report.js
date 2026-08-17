const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  id: { type: String, required: false, index: true },
  type: { type: String, enum: ['lost', 'found'], required: true },
  itemName: { type: String, required: true },
  category: { type: String },
  description: { type: String },
  dateLost: { type: String },
  dateFound: { type: String },
  location: { type: String },
  contactName: { type: String },
  contactPhone: { type: String },
  contactEmail: { type: String },
  image: { type: String },
  createdBy: { type: String },
  createdByName: { type: String },
  status: { type: String, default: 'active' },
  createdAt: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Report', ReportSchema);
