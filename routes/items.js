const express = require('express');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const escapeRegex = v => String(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
router.get('/', async (req, res, next) => {
  try {
    const { q, category, location, type, status, sort } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (location) filter.location = { $regex: escapeRegex(location), $options: 'i' };
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (q) filter.$or = ['title','description','location'].map(k => ({ [k]: { $regex: escapeRegex(q), $options: 'i' } }));
    const items = await Item.find(filter).populate('createdBy','name').sort(sort === 'oldest' ? { date: 1, createdAt: 1 } : { date: -1, createdAt: -1 }).limit(100);
    res.json({ count: items.length, items });
  } catch (e) { next(e); }
});
router.get('/mine', protect, async (req, res, next) => {
  try { const items = await Item.find({ createdBy: req.user._id }).sort({ createdAt: -1 }); res.json({ items }); } catch(e) { next(e); }
});
router.post('/', protect, upload.single('image'), async (req, res, next) => {
  try {
    const { title, category, description, location, date, type } = req.body;
    if (![title,category,description,location,date,type].every(Boolean)) return res.status(400).json({ message: 'Please complete all required item fields.' });
    if (!['lost','found'].includes(type)) return res.status(400).json({ message: 'Listing type must be lost or found.' });
    const item = await Item.create({ title, category, description, location, date, type, image: req.file ? `/uploads/${req.file.filename}` : '', createdBy: req.user._id });
    res.status(201).json({ message: 'Item report submitted.', item });
  } catch(e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try { const item = await Item.findById(req.params.id).populate('createdBy','name'); if (!item) return res.status(404).json({ message: 'Item not found.' }); res.json({ item }); } catch(e) { next(e); }
});
router.patch('/:id', protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id); if (!item) return res.status(404).json({ message: 'Item not found.' });
    if (item.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') return res.status(403).json({ message: 'You can only edit your own listing.' });
    const allowed = ['title','category','description','location','date','status'];
    allowed.forEach(k => { if (req.body[k] !== undefined) item[k] = req.body[k]; });
    await item.save(); res.json({ message: 'Item updated.', item });
  } catch(e) { next(e); }
});
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id); if (!item) return res.status(404).json({ message: 'Item not found.' });
    if (item.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') return res.status(403).json({ message: 'You can only delete your own listing.' });
    await Claim.deleteMany({ item: item._id });
    if (item.image) fs.unlink(path.join(__dirname, '..', item.image), () => {});
    await item.deleteOne(); res.json({ message: 'Listing deleted.' });
  } catch(e) { next(e); }
});
router.get('/admin/all', protect, adminOnly, async (req, res, next) => { try { const items = await Item.find().populate('createdBy','name email').sort({ createdAt:-1 }); res.json({ items }); } catch(e) { next(e); } });
module.exports = router;
