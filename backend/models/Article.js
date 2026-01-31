const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    content: {
        type: String,
        required: [true, 'Content is required']
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['PENDING', 'APPROVED', 'REJECTED'],
        default: 'PENDING',
        required: true
    }
}, {
    timestamps: true
});

// Index for faster queries
articleSchema.index({ status: 1, createdAt: -1 });
articleSchema.index({ author: 1, createdAt: -1 });

module.exports = mongoose.model('Article', articleSchema);
