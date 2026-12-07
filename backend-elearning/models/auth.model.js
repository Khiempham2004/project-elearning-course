const mongoose = require('mongoose');

const authSchema = new mongoose.Schema(
    {
        userName: {
            type: String,
            required: true,
            unique: true
        },
        password: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true,
            unique: true
        },
        role: {
            type: String,
            enum: ['admin', 'teacher', 'student', 'course', 'directory'],
            default: 'student'
        },
        status: {
            type: Boolean,
            default: true,
        },
        avatarUrl: { type: String, default: '' },
        preferences: {
            type: {
                theme: { type: String, enum: ['light', 'dark'], default: 'light' },
                language: { type: String, enum: ['vi', 'en'], default: 'vi' },
                compactMode: { type: Boolean, default: false },
                emailNotifications: { type: Boolean, default: true },
                courseNotifications: { type: Boolean, default: true },
            },
            default: () => ({
                theme: 'light',
                language: 'vi',
                compactMode: false,
                emailNotifications: true,
                courseNotifications: true,
            }),
        },
        tokenVersion : {
            type : Number,
            default : 0
        }
    },
    {
        timestamps: true
    }
);

authSchema.index({ role: 1, status: 1 });
authSchema.index({ userName: 'text', email: 'text' });

module.exports = mongoose.model('Auth', authSchema);
