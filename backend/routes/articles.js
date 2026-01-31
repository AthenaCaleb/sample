const express = require('express');
const router = express.Router();
const Article = require('../models/Article');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// Create new article (CONTRIBUTOR only)
router.post('/', auth, roleCheck('CONTRIBUTOR'), async (req, res) => {
    try {
        const { title, content } = req.body;

        // Validate input
        if (!title || !content) {
            return res.status(400).json({
                success: false,
                message: 'Title and content are required.'
            });
        }

        // Create article
        const article = new Article({
            title,
            content,
            author: req.userId,
            status: 'PENDING'
        });

        await article.save();

        // Populate author details
        await article.populate('author', 'email role');

        res.status(201).json({
            success: true,
            message: 'Article created successfully. Waiting for admin approval.',
            data: article
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to create article.',
            error: error.message
        });
    }
});

// Get contributor's own articles
router.get('/my-articles', auth, roleCheck('CONTRIBUTOR'), async (req, res) => {
    try {
        const articles = await Article.find({ author: req.userId })
            .populate('author', 'email role')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: articles
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch articles.',
            error: error.message
        });
    }
});

// Get pending articles (ADMIN only)
router.get('/pending', auth, roleCheck('ADMIN'), async (req, res) => {
    try {
        const articles = await Article.find({ status: 'PENDING' })
            .populate('author', 'email role')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: articles
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch pending articles.',
            error: error.message
        });
    }
});

// Get published/approved articles (accessible to all authenticated users)
router.get('/published', auth, async (req, res) => {
    try {
        const articles = await Article.find({ status: 'APPROVED' })
            .populate('author', 'email role')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: articles
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch published articles.',
            error: error.message
        });
    }
});

// Approve article (ADMIN only)
router.put('/:id/approve', auth, roleCheck('ADMIN'), async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article) {
            return res.status(404).json({
                success: false,
                message: 'Article not found.'
            });
        }

        article.status = 'APPROVED';
        await article.save();
        await article.populate('author', 'email role');

        res.status(200).json({
            success: true,
            message: 'Article approved and published.',
            data: article
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to approve article.',
            error: error.message
        });
    }
});

// Reject article (ADMIN only)
router.put('/:id/reject', auth, roleCheck('ADMIN'), async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article) {
            return res.status(404).json({
                success: false,
                message: 'Article not found.'
            });
        }

        article.status = 'REJECTED';
        await article.save();
        await article.populate('author', 'email role');

        res.status(200).json({
            success: true,
            message: 'Article rejected.',
            data: article
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to reject article.',
            error: error.message
        });
    }
});

module.exports = router;
