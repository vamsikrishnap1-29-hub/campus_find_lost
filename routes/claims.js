const express = require('express');
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { protect, adminOnly } = require('../middleware/auth');
const router = express.Router();
router.post('/', protect, async (req, res, next) => {
  try {
    const { itemId, message } = req.body;
    if (!itemId || !message?.trim()) return res.status(400).json({ message: 'Item and claim explanation are required.' });
    const item = await Item.findById(itemId); if (!item) return res.status(404).json({ message: 'Item not found.' });
    if (item.createdBy.toString() === req.user._id.toString()) return res.status(400).json({ message: 'You cannot claim your own listing.' });
    if (item.status !== 'open') return res.status(400).json({ message: 'This item is no longer open for claims.' });
    const claim = await Claim.create({ item: itemId, claimant: req.user._id, message });
    res.status(201).json({ message: 'Claim submitted for review.', claim });
  } catch(e) { if (e.code === 11000) return res.status(409).json({ message: 'You have already submitted a claim for this item.' }); next(e); }
});
router.get('/mine', protect, async (req, res, next) => { try { const claims = await Claim.find({ claimant: req.user._id }).populate('item').sort({ createdAt:-1 }); res.json({ claims }); } catch(e) { next(e); } });
router.get('/received', protect, async (req, res, next) => {
  try { const owned = await Item.find({ createdBy: req.user._id }).select('_id'); const claims = await Claim.find({ item: { $in: owned.map(x=>x._id) } }).populate('item').populate('claimant','name email').sort({ createdAt:-1 }); res.json({ claims }); } catch(e) { next(e); }
});
router.get('/admin/all', protect, adminOnly, async (req, res, next) => { try { const claims = await Claim.find().populate('item').populate('claimant','name email').sort({ createdAt:-1 }); res.json({ claims }); } catch(e) { next(e); } });
router.patch('/:id', protect, async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id).populate('item'); if (!claim) return res.status(404).json({ message: 'Claim not found.' });
    const isOwner = claim.item.createdBy.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') return res.status(403).json({ message: 'Only the listing owner or an administrator can review this claim.' });
    if (!['approved','rejected','pending'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid claim status.' });
    claim.status = req.body.status; await claim.save();
    if (claim.status === 'approved') { claim.item.status = 'claimed'; await claim.item.save(); }
    res.json({ message: 'Claim status updated.', claim });
  } catch(e) { next(e); }
});
module.exports = router;
