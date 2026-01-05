const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(__dirname));

// Connect to MongoDB - USE YOUR PASSWORD HERE
const mongoURI = 'mongodb+srv://oxdeadlock:Only_ghost1$@cluster0.zotqxn0.mongodb.net/login_system?retryWrites=true&w=majority';

mongoose.connect(mongoURI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => console.log('❌ MongoDB error:', err));

// User Schema
const userSchema = new mongoose.Schema({
    email: { type: String, required: true },
    password: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Serve HTML
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Handle login
app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        console.log('Login attempt for:', email);
        
        // Find user
        const user = await User.findOne({ email: email });
        
        if (user) {
            // Check password (in real app, use bcrypt for hashing!)
            if (user.password === password) {
                res.json({ 
                    success: true, 
                    message: 'Login successful!',
                    user: { email: user.email }
                });
            } else {
                res.json({ 
                    success: false, 
                    message: 'Incorrect password' 
                });
            }
        } else {
            res.json({ 
                success: false, 
                message: 'User not found' 
            });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

// Handle signup
app.post('/signup', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        console.log('Signup attempt for:', email);
        
        // Check if user exists
        const existingUser = await User.findOne({ email: email });
        
        if (existingUser) {
            return res.json({ 
                success: false, 
                message: 'Email already registered' 
            });
        }
        
        // Create new user
        const newUser = new User({
            email: email,
            password: password // Hash this in production!
        });
        
        await newUser.save();
        
        res.json({ 
            success: true, 
            message: 'Account created successfully!',
            user: { email: newUser.email }
        });
        
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📧 Login form: http://localhost:${PORT}`);
});