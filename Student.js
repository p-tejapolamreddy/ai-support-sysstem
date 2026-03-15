const mongoose = require('mongoose');

const ShuttleSchema = new mongoose.Schema({
    route: String,
    time: String,
    status: String,
    driver: String,
    occupancy: String
});

const EventSchema = new mongoose.Schema({
    title: String,
    fit: Number,
    time: String,
    category: String
});

const HostelSchema = new mongoose.Schema({
    name: String,
    type: String,
    availability: String,
    price: String,
    rating: Number,
    image: String
});

const LocationSchema = new mongoose.Schema({
    name: String,
    description: String,
    coordinates: String,
    category: String,
    image: String
});

const StudentSchema = new mongoose.Schema({
    id: { type: String, unique: true },
    name: String,
    gpa: Number,
    streak: Number,
    tasksDone: Number,
    attendance: String,
    credits: String,
    notifications: [{
        id: Number,
        type: { type: String },
        text: String,
        time: String,
        priority: String
    }],
    courses: [{
        id: String,
        name: String,
        progress: Number,
        nextModule: String
    }],
    finance: {
        tuition: Number,
        dues: Number,
        balance: Number,
        scholarships: [{
            name: String,
            match: Number,
            cover: String
        }],
        transactions: [{
            title: String,
            amount: Number,
            date: String,
            type: { type: String, enum: ['credit', 'debit'] }
        }]
    },
    campus: {
        shuttles: [ShuttleSchema],
        events: [EventSchema],
        hostels: [HostelSchema],
        locations: [LocationSchema]
    }
});

module.exports = mongoose.model('Student', StudentSchema);
