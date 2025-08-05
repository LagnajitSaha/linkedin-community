const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { pool } = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Create a post with optional images
router.post('/', auth, upload.array('images', 5), async (req, res) => {
  try {
    const { content } = req.body;
    
    console.log('Creating post:', { content, files: req.files?.length || 0 });
    
    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Content is required' });
    }

    // Create post
    const newPost = await pool.query(
      'INSERT INTO posts (user_id, content) VALUES ($1, $2) RETURNING *',
      [req.user.id, content.trim()]
    );

    console.log('Post created:', newPost.rows[0]);

    // Save images if uploaded
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      imageUrls = req.files.map(file => `/uploads/${file.filename}`);
      
      console.log('Saving images:', imageUrls);
      
      for (const imageUrl of imageUrls) {
        await pool.query(
          'INSERT INTO post_images (post_id, image_url) VALUES ($1, $2)',
          [newPost.rows[0].id, imageUrl]
        );
      }
    }

    // Get user info for the post
    const user = await pool.query('SELECT id, name FROM users WHERE id = $1', [req.user.id]);
    
    const postWithUser = {
      ...newPost.rows[0],
      user_id: user.rows[0].id,
      author_name: user.rows[0].name,
      images: imageUrls
    };

    console.log('Final response:', postWithUser);
    res.json(postWithUser);
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all posts (home feed)
router.get('/', async (req, res) => {
  try {
    const posts = await pool.query(`
      SELECT p.*, u.id as user_id, u.name as author_name
      FROM posts p 
      JOIN users u ON p.user_id = u.id 
      ORDER BY p.created_at DESC
    `);
    
    // Get images for each post
    const postsWithImages = await Promise.all(posts.rows.map(async (post) => {
      const images = await pool.query(
        'SELECT image_url FROM post_images WHERE post_id = $1 ORDER BY created_at',
        [post.id]
      );
      
      return {
        ...post,
        images: images.rows.map(img => img.image_url)
      };
    }));
    
    res.json(postsWithImages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get posts by user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const posts = await pool.query(`
      SELECT p.*, u.id as user_id, u.name as author_name
      FROM posts p 
      JOIN users u ON p.user_id = u.id 
      WHERE p.user_id = $1 
      ORDER BY p.created_at DESC
    `, [userId]);
    
    // Get images for each post
    const postsWithImages = await Promise.all(posts.rows.map(async (post) => {
      const images = await pool.query(
        'SELECT image_url FROM post_images WHERE post_id = $1 ORDER BY created_at',
        [post.id]
      );
      
      return {
        ...post,
        images: images.rows.map(img => img.image_url)
      };
    }));
    
    res.json(postsWithImages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update a post (edit)
router.put('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    
    console.log('Update request:', { id, content, userId: req.user.id });
    
    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Content is required' });
    }

    // Check if post exists and belongs to user
    const post = await pool.query('SELECT * FROM posts WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    
    if (post.rows.length === 0) {
      return res.status(404).json({ message: 'Post not found or not authorized' });
    }

    // Update post (without updated_at for now)
    const updatedPost = await pool.query(
      'UPDATE posts SET content = $1 WHERE id = $2 RETURNING id, user_id, content, created_at',
      [content.trim(), id]
    );

    console.log('Updated post:', updatedPost.rows[0]);

    // Get user info
    const user = await pool.query('SELECT id, name FROM users WHERE id = $1', [req.user.id]);
    
    console.log('User info:', user.rows[0]);
    
    // Get existing images for this post
    const images = await pool.query(
      'SELECT image_url FROM post_images WHERE post_id = $1 ORDER BY created_at',
      [id]
    );
    
    console.log('Existing images:', images.rows);
    
    const postWithUser = {
      ...updatedPost.rows[0],
      user_id: user.rows[0].id,
      author_name: user.rows[0].name,
      images: images.rows.map(img => img.image_url)
    };

    console.log('Final response:', postWithUser);
    res.json(postWithUser);
  } catch (error) {
    console.error('Error in PUT /:id:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete a post (only by the author)
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if post exists and belongs to user
    const post = await pool.query('SELECT * FROM posts WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    
    if (post.rows.length === 0) {
      return res.status(404).json({ message: 'Post not found or not authorized' });
    }

    // Note: Image deletion would go here when post_images table is available

    // Delete post (cascade will delete images from database)
    await pool.query('DELETE FROM posts WHERE id = $1', [id]);
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 