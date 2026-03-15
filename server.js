const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Student = require('./models/Student');
const User = require('./models/User');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- Auth Middleware ---
const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select('-password');
            return next();
        } catch (error) {
            console.error(error);
            return res.status(401).json({ error: 'Not authorized, token failed' });
        }
    }
    return res.status(401).json({ error: 'Not authorized, no token' });
};

// --- AI Service Logic ---
const aiBrain = {
    getResponse: async (msg, userId) => {
        const input = msg.toLowerCase();
        // Fetch current data for AI context
        const studentData = await Student.findOne({ id: userId });
        if (!studentData) return "I'm having trouble accessing your student profile. Please try logging in again.";

        // --- Integrated Intelligence Logic ---
        
        // 1. Academic & Grades
        if (input.includes('gpa') || input.includes('grade') || input.includes('performance')) {
            const status = studentData.gpa >= 3.5 ? "excellent" : "good";
            return `Based on your records, your current GPA is ${studentData.gpa}. This is ${status}! You've completed ${studentData.credits} credits towards your degree. Keep up the momentum!`;
        }

        // 2. Financials & Fees
        if (input.includes('fee') || input.includes('pay') || input.includes('balance') || input.includes('money')) {
            if (studentData.finance.balance > 0) {
                return `You currently have a balance of $${studentData.finance.balance} in your account. You have ${studentData.finance.scholarships.length} active scholarships helping cover your tuition. Would you like to see the payment options?`;
            } else {
                return "Your tuition is fully paid for this semester! No outstanding balance found.";
            }
        }

        // 3. Courses & Progress
        if (input.includes('course') || input.includes('class') || input.includes('study')) {
            if (studentData.courses.length > 0) {
                const courseList = studentData.courses.map(c => c.name).join(', ');
                return `You are currently enrolled in ${studentData.courses.length} courses: ${courseList}. Your best progress is in ${studentData.courses[0].name} at ${studentData.courses[0].progress}%. Need help with any specific topic?`;
            }
            return "I don't see any active courses in your profile yet. You can add them in the Academic section!";
        }

        // 4. Campus Life & Transport
        if (input.includes('bus') || input.includes('shuttle') || input.includes('transport')) {
            const shuttles = studentData.campus.shuttles;
            if (shuttles.length > 0) {
                return `The ${shuttles[0].route} shuttle is arriving in ${shuttles[0].time}. It's currently ${shuttles[0].status}.`;
            }
            return "The campus shuttle service is running on its regular schedule. Is there a specific building you're trying to reach?";
        }

        // 5. Mental Health & Support
        if (input.includes('help') || input.includes('sad') || input.includes('stress') || input.includes('anxiety')) {
            return `I can feel you're going through a lot. Remember, I'm here for you, ${studentData.name.split(' ')[0]}. We can connect you with a wellness counselor right now, or try a 2-minute breathing exercise together?`;
        }

        // 6. Admissions
        if (input.includes('admissions') || input.includes('apply') || input.includes('requirement')) {
            return "Our admissions process is fully digital! For most programs, you'll need a GPA above 3.0. I can analyze your current stats to check your eligibility for our Master's programs if you'd like.";
        }

        // --- ADVANCED AI ENGINE (Core Enhancements) ---
        
        // 1. Sentiment Detection & Tone Shifting
        const sentimentScore = input.match(/\b(sad|bad|frustrated|angry|hate|fail|lose|hard)\b/i) ? -1 : 
                              input.match(/\b(happy|great|love|pass|win|good|awesome|easy)\b/i) ? 1 : 0;
        
        let prefix = "";
        if (sentimentScore === -1) prefix = "[Compassionate Protocol Active] I sense some stress, " + studentData.name.split(' ')[0] + ". Let's breathe. ";
        else if (sentimentScore === 1) prefix = "[Neural Synergy High] Your positive momentum is contagious! ";

        // 2. Multilingual Shield (Detection & Response)
        const langMap = { 'hola': 'es', 'bonjour': 'fr', 'ciao': 'it', 'hallo': 'de', 'namaste': 'hi' };
        let responseLang = 'en';
        for (const [key, val] of Object.entries(langMap)) {
            if (input.includes(key)) { responseLang = val; break; }
        }

        const trans = {
            'es': '¡Hola! Detecto español. ¿En qué puedo ayudarte hoy?',
            'fr': 'Bonjour! Je détecte le français. Comment puis-je vous aider?',
            'hi': 'नमस्ते! मुझे आपकी भाषा समझ आ रही है। मैं आपकी कैसे मदद कर सकता हूँ?'
        };

        if (responseLang !== 'en') return trans[responseLang];

        // 3. Greeting - Use regex for exact word match
        const greetingRegex = /\b(hi|hello|hey|greetings|howdy)\b/i;
        if (greetingRegex.test(input) && input.length < 30) {
            return `${prefix}Identity confirmed. Greetings, ${studentData.name.split(' ')[0]}. Academic systems are online. I have analyzed your ${studentData.tasksDone} pending tasks. How can I assist your mastery?`;
        }

        // 4. Achievement Sharing Logic (Simulated Meta Data)
        if (input.includes('share') || input.includes('achievements')) {
            return `Generation Achievement Link: "I just achieved a GPA of ${studentData.gpa} on Mindra AI! Check my progress: [Secure-Neural-Link]"`;
        }

        // 5. Schedule Queries
        if (input.includes('schedule') || input.includes('class') || input.includes('timetable') || input.includes('today')) {
            return `${prefix}Thermal scan of your schedule shows 4 active sessions today. Your next class starts at 11:00 AM. Would you like me to set a neural reminder?`;
        }

        // 6. Settings & Preferences
        if (input.includes('setting') || input.includes('dark mode') || input.includes('theme')) {
            return "System settings can be modified in the 'Configuration Node' on your sidebar. There you can toggle Voice protocols and High-Contrast themes.";
        }

        return `${prefix}Query localized. I'm analyzing your academic record... I can report on your GPA (${studentData.gpa}), track your course progress, or manage your financial hub. What is your objective?`;
    }
};

// --- NEW ADVANCED AI ENDPOINTS ---

// AI Generated FAQs based on user state
app.get('/api/ai/faqs', protect, async (req, res) => {
    try {
        const student = await Student.findOne({ id: req.user._id });
        const faqs = [
            { q: "How can I improve my current GPA?", a: `Given your ${student.gpa} GPA, focus on Advanced Stats modules to push past the 3.9 threshold.` },
            { q: "When is my next financial deadline?", a: "Your next tuition installment is due in 45 days. No immediate action required." },
            { q: "Can Mindra read my textbooks?", a: "Yes! Use the 'Neural Reader' in the Academic Hub to upload PDFs for AI-summarization." }
        ];
        res.json(faqs);
    } catch (err) {
        res.status(500).json({ error: "FAQ Generation Failed" });
    }
});

// Start connection & seeding
mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('✅ MongoDB Atlas Connected successfully!');
        
        // Seed or Update data
        const studentId = '12345';
        const existing = await Student.findOne({ id: studentId });
        
        const mockData = {
            id: studentId,
            name: 'Alex Johnson',
            gpa: 3.85,
            streak: 12,
            tasksDone: 14,
            attendance: '92%',
            credits: '84/120',
            notifications: [
                { id: 1, type: 'assignment', text: 'Neural Nets Project due in 22h', time: '2h ago', priority: 'high' },
                { id: 2, type: 'scholarship', text: 'New match: Global leader Grant', time: '1d ago', priority: 'med' }
            ],
            courses: [
                { id: 'CS402', name: 'Deep Learning', progress: 82, nextModule: 'Neural Nets II' },
                { id: 'MAT301', name: 'Statistics', progress: 45, nextModule: 'Probability' }
            ],
            finance: {
                tuition: 4250.00,
                dues: 15.50,
                balance: 1425.00,
                scholarships: [
                    { name: 'Global Leadership Grant', match: 95, cover: '50% Tuition' },
                    { name: 'STEM Innovation Award', match: 82, cover: '$2,000' }
                ],
                transactions: [
                    { title: 'Library Fee Payment', amount: -25.50, date: '2023-11-01', type: 'debit' },
                    { title: 'Part-time Wages', amount: 450.00, date: '2023-10-25', type: 'credit' },
                    { title: 'Bookstore Refund', amount: 85.00, date: '2023-10-15', type: 'credit' }
                ]
            },
            campus: {
                shuttles: [
                    { route: 'North (A)', time: '4 Mins', status: 'On Time', driver: 'John Doe', occupancy: '45%' },
                    { route: 'Center (B)', time: '12 Mins', status: 'Delayed', driver: 'Jane Smith', occupancy: '80%' },
                    { route: 'West (C)', time: '18 Mins', status: 'On Time', driver: 'Mike Ross', occupancy: '20%' },
                    { route: 'South (D)', time: '7 Mins', status: 'On Time', driver: 'Sarah Connor', occupancy: '35%' },
                    { route: 'Express (E)', time: '22 Mins', status: 'On Time', driver: 'James Bond', occupancy: '10%' }
                ],
                events: [
                    { title: 'AI Workshop: Prompt Engineering', fit: 98, time: 'Today 5:00 PM', category: 'Academic' },
                    { title: 'Inter-College Finals', fit: 75, time: 'Friday 4:00 PM', category: 'Sports' },
                    { title: 'Networking Night', fit: 88, time: 'Sat 7:00 PM', category: 'Career' },
                    { title: 'Campus Hackathon 2024', fit: 95, time: 'Next Mon 9:00 AM', category: 'Tech' },
                    { title: 'Yoga & Mindfulness', fit: 70, time: 'Every Wed 7:00 AM', category: 'Wellness' },
                    { title: 'Guest Lecture: Future of Fintech', fit: 82, time: 'Thu 2:00 PM', category: 'Academic' }
                ],
                hostels: [
                    { 
                        name: 'Silicon Towers', 
                        type: 'Premium Suite', 
                        availability: '2 Rooms Left', 
                        price: '$1,200/sem', 
                        rating: 4.8, 
                        image: '../assets/images/campus_hostel_room_1773544627024.png' 
                    },
                    { 
                        name: 'Oak Residence', 
                        type: 'Shared Studio', 
                        availability: 'Available', 
                        price: '$800/sem', 
                        rating: 4.5, 
                        image: '../assets/images/hostel_shared_room.png' 
                    },
                    { 
                        name: 'Horizon Hub', 
                        type: 'Smart Studio', 
                        availability: 'Low Stock', 
                        price: '$1,500/sem', 
                        rating: 4.9, 
                        image: '../assets/images/hostel_studio.png' 
                    },
                    { 
                        name: 'Pine Residencies', 
                        type: 'Classic Double', 
                        availability: 'Available', 
                        price: '$750/sem', 
                        rating: 4.3, 
                        image: '../assets/images/campus_hostel_room_1773544627024.png' 
                    },
                    { 
                        name: 'Zen Gardens', 
                        type: 'Meditative Loft', 
                        availability: 'Limited', 
                        price: '$1,350/sem', 
                        rating: 5.0, 
                        image: '../assets/images/hostel_studio.png' 
                    }
                ],
                locations: [
                    { 
                        name: 'Central Library', 
                        description: 'Quiet study zones and AI research lab.', 
                        coordinates: '40.7128, -74.0060', 
                        category: 'Study',
                        image: '../assets/images/campus_map_1773544692245.png'
                    },
                    { 
                        name: 'Sports Complex', 
                        description: 'Olympic size pool and smart gym.', 
                        coordinates: '40.7138, -74.0070', 
                        category: 'Fitness',
                        image: '../assets/images/campus_map_1773544692245.png'
                    }
                ]
            }
        };

        if (!existing) {
            await Student.create(mockData);
            console.log('🌱 Database seeded with Alex Johnson');
        } else {
            await Student.findOneAndUpdate({ id: studentId }, { $set: { campus: mockData.campus } });
            console.log('🔄 Alex Johnson updated');
        }

        // --- REPAIR & SYNC ALL USERS ---
        const allUsers = await User.find({});
        console.log(`🔍 Checking ${allUsers.length} users for student profiles...`);
        
        for (const user of allUsers) {
            const hasProfile = await Student.findOne({ id: user._id.toString() });
            if (!hasProfile) {
                // Create unique missing profile
                const randomGpa = (Math.random() * (4.0 - 3.2) + 3.2).toFixed(2);
                const randomStreak = Math.floor(Math.random() * 20) + 1;
                const randomTasks = Math.floor(Math.random() * 25) + 5;
                
                await Student.create({
                    ...mockData,
                    id: user._id.toString(),
                    name: user.name,
                    gpa: randomGpa,
                    streak: randomStreak,
                    tasksDone: randomTasks,
                    campus: mockData.campus 
                });
                console.log(`✅ Created unique profile for: ${user.name}`);
            } else {
                // FORCE SYNC: Ensure existing accounts have courses and campus data
                const current = await Student.findOne({ id: user._id.toString() });
                if (!current.courses || current.courses.length === 0) {
                    await Student.findOneAndUpdate(
                        { id: user._id.toString() }, 
                        { $set: { courses: mockData.courses, finance: mockData.finance, campus: mockData.campus } }
                    );
                    console.log(`🛠️ Repaired courses/finance for: ${user.name}`);
                } else {
                    await Student.findOneAndUpdate({ id: user._id.toString() }, { $set: { campus: mockData.campus } });
                }
            }
        }
        
        console.log('🌍 All student profiles synced with new Campus Hub data');
    })
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// --- API Endpoints ---

// 1. Get Core Student Profile
app.get('/api/student', protect, async (req, res) => {
    try {
        const data = await Student.findOne({ id: req.user._id.toString() });
        if (!data) return res.status(404).json({ error: "Student data not found" });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: "DB Error" });
    }
});

// 2. Intelligent AI Chat
app.post('/api/chat', protect, async (req, res) => {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required" });
    
    try {
        const responseText = await aiBrain.getResponse(message, req.user._id);
        setTimeout(() => res.json({ response: responseText }), 600);
    } catch (err) {
        res.status(500).json({ error: "AI Engine Error" });
    }
});

// 3. Update Student State
app.put('/api/student/update', protect, async (req, res) => {
    try {
        const updates = req.body;
        const updatedData = await Student.findOneAndUpdate(
            { id: req.user._id.toString() },
            { $set: updates },
            { new: true }
        );
        res.json({ message: "Student profile updated successfully", data: updatedData });
    } catch (err) {
        res.status(500).json({ error: "Update failed" });
    }
});

// 4. Finance - Add Funds
app.post('/api/finance/deposit', protect, async (req, res) => {
    try {
        const { amount } = req.body;
        if (!amount || amount <= 0) return res.status(400).json({ error: "Invalid amount" });

        const student = await Student.findOne({ id: req.user._id.toString() });
        if (!student) return res.status(404).json({ error: "Student not found" });

        // Ensure finance object exists
        if (!student.finance) {
            student.finance = { balance: 0, transactions: [], tuition: 4250, dues: 45.50 };
        }
        
        // Fix for potential missing fields
        if (student.finance.balance === undefined || student.finance.balance === null) {
            student.finance.balance = 0;
        }
        
        // Ensure transactions array exists
        if (!student.finance.transactions) {
            student.finance.transactions = [];
        }

        student.finance.balance += Number(amount);
        student.finance.transactions.unshift({
            title: 'AI-Pay Deposit',
            amount: Number(amount),
            date: new Date().toISOString().split('T')[0],
            type: 'credit'
        });

        await student.save();
        res.json({ message: "Deposit successful", newBalance: student.finance.balance });
    } catch (err) {
        console.error("Deposit Error:", err);
        res.status(500).json({ error: "Financial transaction failed" });
    }
});

// 5. Academic Module - Flashcard Gen (Intelligent simulation for 10 cards)
app.post('/api/academic/flashcards', (req, res) => {
    const { content } = req.body;
    const topics = content.split(/[.!?]/).filter(s => s.trim().length > 10).map(s => s.trim());
    
    // Fallback if content is too short
    const baseTopics = topics.length > 0 ? topics : ["Core Concept", "Key Definition", "Practical Application", "Advanced Theory"];
    
    // Generate exactly 10 cards by rotating/extending the user content
    const cards = Array.from({ length: 10 }, (_, i) => {
        const base = baseTopics[i % baseTopics.length];
        const types = ["Definition", "Application", "Case Study", "Key Fact", "Mechanism", "Constraint", "Innovation", "Historical Context", "Standard Protocol", "Strategic Value"];
        const type = types[i];
        
        return {
            front: `${type}: ${base.substring(0, 30)}${base.length > 30 ? '...' : ''}`,
            back: `[${type}] This pertains to: ${base}. In a technical context, it ensures efficiency and accuracy within the ${type.toLowerCase()} framework.`
        };
    });

    res.json({
        topic: "AI Generated Insights",
        cards: cards
    });
});

// 5. Admissions - Eligibility Check
app.post('/api/admissions/check', (req, res) => {
    const { gpa, program } = req.body;
    let probability = "Medium";
    if (gpa >= 3.7) probability = "High";
    if (gpa < 3.0) probability = "Competitive (Supplement with Portfolio)";

    res.json({
        program: program,
        matchScore: Math.round((gpa / 4) * 100),
        status: probability,
        recommendation: gpa >= 3.5 ? "Proceed to Honors Track" : "Standard Track suggested"
    });
});

// GET version for easier testing
app.get('/api/admissions/check', (req, res) => {
    const { gpa, program } = req.query;
    if (!gpa) return res.status(400).json({ error: "GPA is required as a query parameter (?gpa=X)" });
    
    const numGpa = parseFloat(gpa);
    let probability = "Medium";
    if (numGpa >= 3.7) probability = "High";
    if (numGpa < 3.0) probability = "Competitive (Supplement with Portfolio)";

    res.json({
        program: program || "General",
        matchScore: Math.round((numGpa / 4) * 100),
        status: probability,
        recommendation: numGpa >= 3.5 ? "Proceed to Honors Track" : "Standard Track suggested"
    });
});

// --- AUTH ROUTES ---

// 1. Signup
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ error: "Email already registered" });

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword
        });

        // Initialize unique student profile for this user
        const randomGpa = (Math.random() * (4.0 - 3.0) + 3.0).toFixed(2);
        const randomStreak = Math.floor(Math.random() * 15) + 1;
        const randomTasks = Math.floor(Math.random() * 20) + 5;

        await Student.create({
            id: newUser._id,
            name: newUser.name,
            gpa: randomGpa,
            streak: randomStreak,
            tasksDone: randomTasks,
            attendance: '85%',
            credits: '0/120',
            notifications: [
                { id: 1, type: 'assignment', text: 'Welcome to AI Mastery!', time: 'Now', priority: 'med' }
            ],
            courses: [
                { id: 'CS101', name: 'Intro to AI', progress: 10, nextModule: 'Neural Basics' }
            ],
            finance: { tuition: 4250, dues: 45.50, balance: 0, scholarships: [] },
            campus: { shuttles: [], events: [] }
        });

        res.status(201).json({ message: "Registration successful! You can now login." });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error during registration" });
    }
});

// 2. Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check user
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ error: "Invalid credentials" });

        // Validate password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

        // Create JWT
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.json({
            token,
            user: { id: user._id, name: user.name, email: user.email }
        });
    } catch (err) {
        res.status(500).json({ error: "Server error during login" });
    }
});

app.listen(PORT, () => {
    console.log(`AI Backend Server active on http://localhost:${PORT}`);
});
