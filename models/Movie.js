const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Movie title is required'],
    trim: true
  },
  director: {
    type: String,
    required: [true, 'Director name is required'],
    trim: true
  },
  genre: {
    type: String,
    trim: true
  },
  year: {
    type: Number,
    min: [1888, 'Year must be 1888 or later'],
    max: [new Date().getFullYear() + 5, 'Year cannot be more than 5 years in the future']
  },
  description: {
    type: String,
    trim: true
  },
  rating: {
    type: Number,
    min: 0,
    max: 10
  },
  imageURL: {
    type: String,
    trim: true
  },
  featured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Movie', movieSchema);
