const mongoose = require('mongoose');

const beauticianSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,  // ✅ ONLY email should be unique
        lowercase: true,
        trim: true,
        index: true
    },
    password: {
        type: String,
        required: true
        // ❌ NO unique: true here!
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    location: {
        type: String,
        required: true,
        trim: true
    },
    specialty: {
        type: String,
        required: true
    },
    experience: {
        type: String,
        required: true
    },
    bio: {
        type: String,
        default: ''
    },
    services: {
        type: [String],
        required: true,
        default: []
    },
    priceRange: {
        type: String,
        default: ''
    },
    availability: {
        type: [String],
        default: []
    },
    certifications: {
        type: [String],
        default: []
    },
    profilepic: {
        type: String,
        default: null
    },
    portfolio: {
        type: [String],
        default: [],
        validate: {
            validator: function(v) {
                return v.length <= 20; // Limit to 20 images
            },
            message: 'Portfolio cannot contain more than 20 images'
        }
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    role: {
        type: String,
        required: true,
        default: "beautician"
        // ❌ NO unique: true here! Multiple users can have the same role
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const beauticians = mongoose.model("beauticians", beauticianSchema);

module.exports = beauticians;