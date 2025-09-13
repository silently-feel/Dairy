const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Note = require('../models/Note');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

// Setup multer for file storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath);
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

// Get all notes
router.get('/', auth, async (req, res) => {
  try {
    const notes = await Note.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

// Create new note (support both URL and file uploads)
router.post('/', auth, upload.fields([
  { name: 'coverImageFile', maxCount: 1 },
  { name: 'mediaFiles', maxCount: 10 }
]), async (req, res) => {
  try {
    const { title, content, coverImageUrl, media = '[]' } = req.body;
    const parsedMedia = JSON.parse(media);

    const coverImage = req.files['coverImageFile']?.[0]?.filename
      ? `${req.protocol}://${req.get('host')}/uploads/${req.files['coverImageFile'][0].filename}`
      : coverImageUrl || '';

    const uploadedMedia = (req.files['mediaFiles'] || []).map((file, idx) => ({
      type: file.mimetype.startsWith('video') ? 'video' : 'image',
      url: `${req.protocol}://${req.get('host')}/uploads/${file.filename}`,
      description: parsedMedia[idx]?.description || ''
    }));

    const combinedMedia = [
      ...uploadedMedia,
      ...parsedMedia.filter(item => item.url && !item.url.startsWith('/uploads'))
    ];

    const note = new Note({
      title,
      content,
      coverImage,
      media: combinedMedia,
      userId: req.userId
    });

    await note.save();
    res.status(201).json(note);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create note' });
  }
});

// ✅ Updated PUT route to support file uploads
router.put('/:id', auth, upload.fields([
  { name: 'coverImageFile', maxCount: 1 },
  { name: 'mediaFiles', maxCount: 10 }
]), async (req, res) => {
  try {
    const { title, content, coverImageUrl, media = '[]' } = req.body;
    const parsedMedia = JSON.parse(media);

    const coverImage = req.files['coverImageFile']?.[0]?.filename
      ? `${req.protocol}://${req.get('host')}/uploads/${req.files['coverImageFile'][0].filename}`
      : coverImageUrl || '';

    const uploadedMedia = (req.files['mediaFiles'] || []).map((file, idx) => ({
      type: file.mimetype.startsWith('video') ? 'video' : 'image',
      url: `${req.protocol}://${req.get('host')}/uploads/${file.filename}`,
      description: parsedMedia[idx]?.description || ''
    }));

    const combinedMedia = [
      ...uploadedMedia,
      ...parsedMedia.filter(item => item.url && !item.url.startsWith('/uploads'))
    ];

    const updatedNote = await Note.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      {
        title,
        content,
        coverImage,
        media: combinedMedia,
        updatedAt: Date.now()
      },
      { new: true }
    );

    res.json(updatedNote);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update note' });
  }
});

// Delete note
router.delete('/:id', auth, async (req, res) => {
  try {
    await Note.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

module.exports = router;
