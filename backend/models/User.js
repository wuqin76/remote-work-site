const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        trim: true,
        minlength: 5
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    },
    phone: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    city: {
        type: String,
        required: true,
        trim: true
    },
    workType: {
        type: String,
        enum: ['part-time', 'full-time'],
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'contacted', 'active', 'rejected'],
        default: 'pending'
    },
    country: {
        type: String,
        default: 'Sweden'
    },
    acceptedTerms: {
        type: Boolean,
        required: true,
        default: false
    },
    registeredAt: {
        type: Date,
        default: Date.now
    },
    notes: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

// Index for faster queries
userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });
userSchema.index({ registeredAt: -1 });

module.exports = mongoose.model('User', userSchema);
