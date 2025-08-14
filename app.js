const express = require('express');
const expressWs = require('express-ws');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');

// Import models
const User = require('./models/User');
const Notification = require('./models/Notification');

// Create Express app
const app = express();
const expressWsInstance = expressWs(app);

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/notification_app', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log('Connected to MongoDB');
}).catch(err => {
    console.error('MongoDB connection error:', err);
});

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration
app.use(session({
    secret: 'your-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Store WebSocket connections
const wsConnections = new Set();

// WebSocket endpoint
app.ws('/ws', (ws, req) => {
    console.log('New WebSocket connection');
    wsConnections.add(ws);
    
    ws.on('close', () => {
        console.log('WebSocket connection closed');
        wsConnections.delete(ws);
    });
    
    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        wsConnections.delete(ws);
    });
});

// Function to broadcast notifications to all connected clients
function broadcastNotification(notification) {
    const message = JSON.stringify({
        type: 'notification',
        content: notification.content,
        timestamp: notification.timestamp,
        sender: notification.sender
    });
    
    wsConnections.forEach(ws => {
        if (ws.readyState === ws.OPEN) {
            ws.send(message);
        }
    });
}

// Authentication middleware
function requireAuth(req, res, next) {
    if (req.session.userId) {
        next();
    } else {
        res.redirect('/');
    }
}

// Admin middleware
function requireAdmin(req, res, next) {
    if (req.session.userId && req.session.isAdmin) {
        next();
    } else {
        res.status(403).send('Access denied. Admin privileges required.');
    }
}

// Routes

// Home page
app.get('/', (req, res) => {
    if (req.session.userId) {
        res.redirect('/dashboard');
    } else {
        res.render('index', { error: null });
    }
});

// Registration page
app.get('/register', (req, res) => {
    if (req.session.userId) {
        res.redirect('/dashboard');
    } else {
        res.render('register', { error: null });
    }
});

// Registration POST
app.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.render('register', { error: 'Username and password are required' });
        }
        
        // Check if user already exists
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.render('register', { error: 'Username already exists' });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create new user
        const user = new User({
            username,
            password: hashedPassword,
            joinDate: new Date(),
            isAdmin: username === 'admin' // Make 'admin' user an admin
        });
        
        await user.save();
        
        // Set session
        req.session.userId = user._id;
        req.session.username = user.username;
        req.session.isAdmin = user.isAdmin;
        
        res.redirect('/dashboard');
    } catch (error) {
        console.error('Registration error:', error);
        res.render('register', { error: 'Registration failed. Please try again.' });
    }
});

// Login POST
app.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.render('index', { error: 'Username and password are required' });
        }
        
        // Find user
        const user = await User.findOne({ username });
        if (!user) {
            return res.render('index', { error: 'Invalid username or password' });
        }
        
        // Check password
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.render('index', { error: 'Invalid username or password' });
        }
        
        // Set session
        req.session.userId = user._id;
        req.session.username = user.username;
        req.session.isAdmin = user.isAdmin;
        
        res.redirect('/dashboard');
    } catch (error) {
        console.error('Login error:', error);
        res.render('index', { error: 'Login failed. Please try again.' });
    }
});

// Dashboard
app.get('/dashboard', requireAuth, async (req, res) => {
    try {
        // Get recent notifications
        const notifications = await Notification.find()
            .sort({ timestamp: -1 })
            .limit(50);
        
        res.render('dashboard', {
            username: req.session.username,
            isAdmin: req.session.isAdmin,
            notifications
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.render('dashboard', {
            username: req.session.username,
            isAdmin: req.session.isAdmin,
            notifications: []
        });
    }
});

// Admin panel
app.get('/admin', requireAuth, requireAdmin, (req, res) => {
    res.render('admin', {
        username: req.session.username,
        isAdmin: req.session.isAdmin
    });
});

// Send notification (admin only)
app.post('/admin/send-notification', requireAuth, requireAdmin, async (req, res) => {
    try {
        const { content } = req.body;
        
        if (!content || content.trim() === '') {
            return res.status(400).json({ error: 'Notification content is required' });
        }
        
        // Create notification
        const notification = new Notification({
            content: content.trim(),
            timestamp: new Date(),
            sender: req.session.username
        });
        
        await notification.save();
        
        // Broadcast to all connected clients
        broadcastNotification(notification);
        
        res.json({ success: true, message: 'Notification sent successfully' });
    } catch (error) {
        console.error('Send notification error:', error);
        res.status(500).json({ error: 'Failed to send notification' });
    }
});

// Logout
app.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
        }
        res.redirect('/');
    });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

module.exports = app;
