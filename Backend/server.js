const express = require('express');
const multer = require('multer');
const mongoose = require('mongoose');
const cors = require('cors');
const { GridFSBucket } = require('mongodb');
const fs = require('fs');
const path = require('path');
const Image = require('./models/image');

const app = express();
const PORT = 5000;

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/naturelens', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => {
    console.log('MongoDB connected');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });

// Middleware
app.use(cors());
app.use(express.json());

// Initialize GridFS after MongoDB connection is established
let bucket;

mongoose.connection.once('open', () => {
  console.log('MongoDB connection open');

  // Initialize GridFS
  bucket = new GridFSBucket(mongoose.connection.db, {
    bucketName: 'images',
  });
});

// Set up Multer for file uploads (store files in memory)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Route for uploading images
app.post('/upload', upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  // Store file in GridFS (MongoDB)
  const uploadStream = bucket.openUploadStream(req.file.originalname, {
    contentType: req.file.mimetype,
  });
  uploadStream.end(req.file.buffer);

  // Save image data to the Image model
  const image = new Image({
    filename: req.file.originalname,
    contentType: req.file.mimetype,
    data: req.file.buffer, // Save the image binary data
  });

  await image.save();

  res.status(201).json({ message: 'Image uploaded successfully' });
});

// Route for fetching all images from MongoDB
app.get('/images', async (req, res) => {
  try {
    const images = await Image.find();
    res.json(images);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching images' });
  }
});

// Route for fetching an image by ID from MongoDB
app.get('/image/:id', async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) {
      return res.status(404).json({ error: 'Image not found' });
    }

    res.set('Content-Type', image.contentType);
    res.send(image.data); // Send the image binary data directly
  } catch (err) {
    res.status(500).json({ error: 'Error fetching image' });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
