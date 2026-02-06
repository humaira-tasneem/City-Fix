const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET; // must be set in Render

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ================= HEALTH CHECK =================
app.get('/', (req, res) => {
  res.send('CityFix API running 🚀');
});

// ================= DATABASE =================
const db = new sqlite3.Database(path.join(__dirname, 'cityfix.db'));

// ================= CREATE TABLES =================
db.serialize(() => {

  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'citizen',
    location TEXT,
    latitude REAL,
    longitude REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    category TEXT NOT NULL,
    photo TEXT,
    location TEXT,
    latitude REAL,
    longitude REAL,
    description TEXT,
    status TEXT DEFAULT 'submitted',
    assigned_worker_id INTEGER,
    admin_notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (assigned_worker_id) REFERENCES users (id)
  )`);

  // ================= CREATE OR UPDATE ADMIN =================
  const adminPassword = bcrypt.hashSync('admin123', 10);
  db.run(
    `INSERT INTO users (name, email, password, role)
     VALUES ('Admin', 'admin@cityfix.com', ?, 'admin')
     ON CONFLICT(email) DO UPDATE SET password=excluded.password`,
    [adminPassword],
    (err) => {
      if (err) console.error('Error creating admin:', err.message);
      else console.log('Admin user ensured in DB');
    }
  );
});

// ================= UPLOADS FOLDER =================
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// ================= MULTER =================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) =>
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(file.originalname))
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files allowed'));
  }
});

// ================= AUTH MIDDLEWARE =================
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Token required' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

// ================= AUTH ROUTES =================

// Register
app.post('/api/register', async (req, res) => {
  const { name, email, password, role = 'citizen' } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role],
      function (err) {
        if (err) {
          if (err.message.includes('UNIQUE'))
            return res.status(400).json({ error: 'Email already exists' });
          return res.status(500).json({ error: 'Registration failed' });
        }

        const token = jwt.sign(
          { id: this.lastID, email, role },
          JWT_SECRET,
          { expiresIn: '24h' }
        );

        res.json({ token, user: { id: this.lastID, name, email, role } });
      }
    );
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) return res.status(500).json({ error: 'Server error' });

    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  });
});

// ================= REPORT ROUTES =================
app.post('/api/reports', authenticateToken, upload.single('photo'), (req, res) => {
  const { category, location, latitude, longitude, description } = req.body;
  const photo = req.file ? req.file.filename : null;

  db.run(
    `INSERT INTO reports (user_id, category, photo, location, latitude, longitude, description)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, category, photo, location, latitude, longitude, description],
    function (err) {
      if (err) return res.status(500).json({ error: 'Report failed' });
      res.json({ reportId: this.lastID });
    }
  );
});

// Get reports (filtered by user role)
app.get('/api/reports', authenticateToken, (req, res) => {
  let query = `
    SELECT r.*, u.name as reporter_name, w.name as worker_name 
    FROM reports r 
    LEFT JOIN users u ON r.user_id = u.id 
    LEFT JOIN users w ON r.assigned_worker_id = w.id
  `;
  let params = [];
  
  if (req.user.role === 'citizen') {
    query += ' WHERE r.user_id = ?';
    params.push(req.user.id);
  } else if (req.user.role === 'worker') {
    query += ' WHERE r.assigned_worker_id = ?';
    params.push(req.user.id);
  }
  
  query += ' ORDER BY r.created_at DESC';
  
  db.all(query, params, (err, reports) => {
    if (err) {
      console.error('Error fetching reports:', err);
      return res.status(500).json({ error: 'Failed to fetch reports' });
    }
    res.json(reports);
  });
});

// Update report status
app.put('/api/reports/:id/status', authenticateToken, (req, res) => {
  const { status, adminNotes, assignedWorkerId } = req.body;
  const reportId = req.params.id;
  
  if (req.user.role !== 'admin' && req.user.role !== 'worker') {
    return res.status(403).json({ error: 'Unauthorized' });
  }
  
  let query = 'UPDATE reports SET status = ?, updated_at = CURRENT_TIMESTAMP';
  let params = [status];
  
  if (adminNotes) {
    query += ', admin_notes = ?';
    params.push(adminNotes);
  }
  
  if (assignedWorkerId) {
    query += ', assigned_worker_id = ?';
    params.push(assignedWorkerId);
  }
  
  query += ' WHERE id = ?';
  params.push(reportId);
  
  db.run(query, params, function(err) {
    if (err) {
      console.error('Error updating report:', err);
      return res.status(500).json({ error: 'Failed to update report' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }
    
    res.json({ message: 'Report updated successfully' });
  });
});

// Get workers (admin only)
app.get('/api/workers', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized' });
  }
  
  db.all('SELECT id, name, email, location, latitude, longitude FROM users WHERE role = "worker"', (err, workers) => {
    if (err) {
      console.error('Error fetching workers:', err);
      return res.status(500).json({ error: 'Failed to fetch workers' });
    }
    res.json(workers);
  });
});

// Create new worker (admin only)
app.post('/api/workers', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  const { name, email, password, location, latitude, longitude } = req.body;
  
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    db.run(
      'INSERT INTO users (name, email, password, role, location, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, email, hashedPassword, 'worker', location, latitude, longitude],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Email already exists' });
          }
          console.error('Error creating worker:', err);
          return res.status(500).json({ error: 'Failed to create worker' });
        }
        
        res.json({
          message: 'Worker created successfully',
          workerId: this.lastID,
          worker: { id: this.lastID, name, email, role: 'worker', location, latitude, longitude }
        });
      }
    );
  } catch (error) {
    console.error('Error creating worker:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get nearby workers (admin only)
app.get('/api/workers/nearby', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  const { latitude, longitude, radius = 10 } = req.query; // radius in km
  
  if (!latitude || !longitude) {
    return res.status(400).json({ error: 'Latitude and longitude are required' });
  }

  // Calculate distance using Haversine formula
  const query = `
    SELECT id, name, email, location, latitude, longitude,
    (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
    cos(radians(longitude) - radians(?)) + sin(radians(?)) * 
    sin(radians(latitude)))) AS distance
    FROM users 
    WHERE role = 'worker' AND latitude IS NOT NULL AND longitude IS NOT NULL
    HAVING distance < ?
    ORDER BY distance
  `;

  db.all(query, [latitude, longitude, latitude, radius], (err, workers) => {
    if (err) {
      console.error('Error fetching nearby workers:', err);
      return res.status(500).json({ error: 'Failed to fetch nearby workers' });
    }
    res.json(workers);
  });
});

// ================= SERVER =================
app.listen(PORT, () => {
  console.log(`🚀 CityFix server running on port ${PORT}`);
});
