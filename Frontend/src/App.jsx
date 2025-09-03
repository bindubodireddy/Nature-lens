import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);

  // Fetch images from backend
  useEffect(() => {
    const fetchImages = async () => {
      try {
        const response = await axios.get('http://localhost:5000/images');
        setImages(response.data);
      } catch (error) {
        console.error('Error fetching images:', error);
      }
    };
    fetchImages();
  }, []);

  // Handle file change
  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  // Handle image upload
  const handleUpload = async () => {
    if (!file) {
      alert('Please select a file to upload');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);

    try {
      await axios.post('http://localhost:5000/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setFile(null);
      document.getElementById('file-input').value = ''; // Clear the input field
      alert('Image uploaded successfully');
      setUploading(false);
    } catch (error) {
      console.error('Error uploading image:', error);
      setUploading(false);
    }
  };

  return (
    <div className="App">
      <h1>Image Upload & Share App</h1>

      {/* Upload Section */}
      <div>
        <input
          id="file-input"
          type="file"
          onChange={handleFileChange}
        />
        <button onClick={handleUpload} disabled={uploading}>
          {uploading ? 'Uploading...' : 'Upload Image'}
        </button>
      </div>

      {/* Display All Images */}
      <h2>Uploaded Images</h2>
      <div className="gallery">
        {images.map((image) => (
          <div key={image._id} className="card">
            {/* Fetch image from backend */}
            <img
              src={`http://localhost:5000/image/${image._id}`}
              alt={image.filename}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
