require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Basic body validators (no external libs)
function isString(x) { return typeof x === 'string'; }
function hasOnlyAllowedUsernameChars(s) { return /^[A-Za-z0-9_.-]+$/.test(s); }

function validateJsonContent(req, res, next) {
  // Only validate if the request declares JSON. If not, return 415 Unsupported Media Type.
  if (!req.is('application/json')) {
    return res.status(415).json({ error: 'Content-Type must be application/json' });
  }
  next();
}

function validateRegisterBody(req, res, next) {
  const { username, password } = req.body || {};
  const errors = [];

  if (!isString(username)) errors.push('username must be a string');
  if (!isString(password)) errors.push('password must be a string');

  if (isString(username)) {
    const u = username.trim();
    if (u.length < 3 || u.length > 30) errors.push('username must be 3-30 characters');
    if (!hasOnlyAllowedUsernameChars(u)) errors.push('username may only contain letters, numbers, underscore, dot, or hyphen');
  }

  if (isString(password)) {
    if (password.length < 8) errors.push('password must be at least 8 characters');
    if (password.length > 72) errors.push('password must be 72 characters or less');
    if (/\s/.test(password)) errors.push('password must not contain spaces');
  }

  if (errors.length) return res.status(400).json({ error: errors[0], details: errors });
  next();
}

function validateLoginBody(req, res, next) {
  const { username, password } = req.body || {};
  const errors = [];
  if (!isString(username)) errors.push('username must be a string');
  if (!isString(password)) errors.push('password must be a string');
  if (errors.length) return res.status(400).json({ error: errors[0], details: errors });
  next();
}

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/test', (req, res) => {
  res.send('Server and MongoDB are working!');
});

// Startup function
async function startServer() {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected successfully');
    
    // Import models after connection
    const User = require('./models/User');
    const Movie = require('./models/Movie');
    console.log('✅ User model loaded');
    console.log('✅ Movie model loaded');
    
    // Wait a bit to ensure connection is stable
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('✅ Connection stabilized');
    
    // Register route
    app.post('/register', validateJsonContent, validateRegisterBody, async (req, res) => {
      try {
        console.log('📝 Register attempt for username:', req.body.username);
        
        // Check if user already exists
        const existingUser = await User.findOne({ username: req.body.username });
        if (existingUser) {
          console.log('❌ User already exists:', req.body.username);
          return res.status(400).json({ error: 'Username already exists' });
        }
        
        const user = new User(req.body);
        await user.save();
        console.log('✅ User registered successfully:', req.body.username);
        res.status(201).json({ message: 'User registered successfully' });
      } catch (err) {
        console.error('❌ Register error:', err);
        res.status(400).json({ error: err.message });
      }
    });

    // Login route
    app.post('/login', validateJsonContent, validateLoginBody, async (req, res) => {
      try {
        console.log('🔐 Login attempt for username:', req.body.username);
        const user = await User.findOne({ username: req.body.username });
        
        if (!user) {
          console.log('❌ User not found:', req.body.username);
          return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isMatch = await user.comparePassword(req.body.password);
        if (!isMatch) {
          console.log('❌ Invalid password for:', req.body.username);
          return res.status(401).json({ error: 'Invalid credentials' });
        }

        console.log('✅ Login successful:', req.body.username);
        res.json({ message: 'Login successful' });
      } catch (err) {
        console.error('❌ Login error:', err);
        res.status(500).json({ error: err.message });
      }
    });

    // ============================================================
    // MOVIE ENDPOINTS
    // ============================================================

    // GET all movies
    app.get('/movies', async (req, res) => {
      try {
        console.log('📽️  Fetching all movies...');
        const movies = await Movie.find();
        console.log(`✅ Found ${movies.length} movies`);
        res.json(movies);
      } catch (err) {
        console.error('❌ Error fetching movies:', err);
        res.status(500).json({ error: err.message });
      }
    });

    // GET movie by ID
    app.get('/movies/:id', async (req, res) => {
      try {
        console.log('📽️  Fetching movie with ID:', req.params.id);
        const movie = await Movie.findById(req.params.id);
        
        if (!movie) {
          console.log('❌ Movie not found');
          return res.status(404).json({ error: 'Movie not found' });
        }
        
        console.log('✅ Movie found:', movie.title);
        res.json(movie);
      } catch (err) {
        console.error('❌ Error fetching movie:', err);
        res.status(500).json({ error: err.message });
      }
    });

    // POST create new movie
    app.post('/movies', validateJsonContent, async (req, res) => {
      try {
        console.log('📝 Creating new movie:', req.body.title);
        
        const movie = new Movie(req.body);
        await movie.save();
        
        console.log('✅ Movie created successfully:', movie.title);
        res.status(201).json(movie);
      } catch (err) {
        console.error('❌ Error creating movie:', err);
        res.status(400).json({ error: err.message });
      }
    });

    // PUT update movie by ID
    app.put('/movies/:id', validateJsonContent, async (req, res) => {
      try {
        console.log('📝 Updating movie with ID:', req.params.id);
        
        const movie = await Movie.findByIdAndUpdate(
          req.params.id,
          req.body,
          { new: true, runValidators: true }
        );
        
        if (!movie) {
          console.log('❌ Movie not found');
          return res.status(404).json({ error: 'Movie not found' });
        }
        
        console.log('✅ Movie updated successfully:', movie.title);
        res.json(movie);
      } catch (err) {
        console.error('❌ Error updating movie:', err);
        res.status(400).json({ error: err.message });
      }
    });

    // DELETE movie by ID
    app.delete('/movies/:id', async (req, res) => {
      try {
        console.log('🗑️  Deleting movie with ID:', req.params.id);
        
        const movie = await Movie.findByIdAndDelete(req.params.id);
        
        if (!movie) {
          console.log('❌ Movie not found');
          return res.status(404).json({ error: 'Movie not found' });
        }
        
        console.log('✅ Movie deleted successfully:', movie.title);
        res.json({ message: 'Movie deleted successfully', movie });
      } catch (err) {
        console.error('❌ Error deleting movie:', err);
        res.status(500).json({ error: err.message });
      }
    });
    
    // Start the server
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
      console.log('✅ Ready to accept requests');
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n⏹️  Shutting down...');
  await mongoose.connection.close();
  process.exit(0);
});

// Start the server
startServer();

// Handle connection events
mongoose.connection.on('error', err => {
  console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});


