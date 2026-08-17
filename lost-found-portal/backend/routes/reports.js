const express = require('express');
const router = express.Router();
const Report = require('../models/Report');

router.get('/', async (req, res) => {
  try {
    const reports = await Report.find({}).sort({ createdAt: -1 }).lean();
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const data = req.body || {};
    const report = new Report({
      id: data.id,
      type: data.type,
      itemName: data.itemName,
      category: data.category,
      description: data.description,
      dateLost: data.dateLost,
      dateFound: data.dateFound,
      location: data.location,
      contactName: data.contactName,
      contactPhone: data.contactPhone,
      contactEmail: data.contactEmail,
      image: data.image,
      createdBy: data.createdBy,
      createdByName: data.createdByName,
      status: data.status || 'active',
      createdAt: data.createdAt || new Date().toISOString(),
    });

    await report.save();
    res.status(201).json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
