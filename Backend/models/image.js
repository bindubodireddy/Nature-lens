const mongoose = require('mongoose');
const { Schema } = mongoose;

const ImageSchema = new Schema({
  filename: String,
  contentType: String,
  data: Buffer, // Store image data in binary format
  createdAt: { type: Date, default: Date.now },
});

const Image = mongoose.model('Image', ImageSchema);
module.exports = Image;
