const express = require('express');
const router = express.Router();
const Blog = require('../models/Blog');

// Create a blog post
router.post('/', async (req, res) => {
  try {
    const { authorId, content } = req.body;
    const newPost = new Blog({ author: authorId, content });
    await newPost.save();
    res.status(201).json({ msg: 'Blog saved successfully' });
  } catch (err) {
    console.error('Blog creation failed:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Get all blogs by a user
router.get('/:userId', async (req, res) => {
  try {
    const blogs = await Blog.find({ author: req.params.userId }).sort({ createdAt: -1 });
    res.status(200).json(blogs);
  } catch (err) {
    console.error('Fetching blogs failed:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
