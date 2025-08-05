const express = require('express');
const { pool } = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// Search users by name
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.trim().length === 0) {
      return res.json({
        success: true,
        users: []
      });
    }

    // Search for users with name similar to query (case-insensitive)
    const users = await pool.query(`
      SELECT id, name, email, bio, created_at
      FROM users 
      WHERE LOWER(name) LIKE LOWER($1)
      ORDER BY 
        CASE 
          WHEN LOWER(name) = LOWER($1) THEN 1
          WHEN LOWER(name) LIKE LOWER($1) || '%' THEN 2
          WHEN LOWER(name) LIKE '%' || LOWER($1) || '%' THEN 3
          ELSE 4
        END,
        name ASC
      LIMIT 10
    `, [`%${q.trim()}%`]);

    res.json({
      success: true,
      users: users.rows
    });
  } catch (error) {
    console.error('Error searching users:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

// Get user profile by ID with follower counts
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get user info
    const user = await pool.query(
      'SELECT id, name, email, bio, created_at FROM users WHERE id = $1',
      [id]
    );
    
    if (user.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get follower and following counts
    const [followersCount, followingCount] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM followers WHERE following_id = $1', [id]),
      pool.query('SELECT COUNT(*) FROM followers WHERE follower_id = $1', [id])
    ]);

    const userProfile = {
      ...user.rows[0],
      followers: parseInt(followersCount.rows[0].count),
      following: parseInt(followingCount.rows[0].count)
    };
    
    res.json(userProfile);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user bio
router.put('/bio', auth, async (req, res) => {
  try {
    const { bio } = req.body;
    
    if (bio === undefined) {
      return res.status(400).json({ message: 'Bio is required' });
    }

    // Update user bio
    const updatedUser = await pool.query(
      'UPDATE users SET bio = $1 WHERE id = $2 RETURNING id, name, email, bio, created_at',
      [bio, req.user.id]
    );

    res.json(updatedUser.rows[0]);
  } catch (error) {
    console.error('Error updating bio:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 