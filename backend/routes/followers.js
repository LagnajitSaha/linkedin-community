const express = require('express');
const { pool } = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// Follow a user
router.post('/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;
    
    // Can't follow yourself
    if (parseInt(userId) === currentUserId) {
      return res.status(400).json({ 
        success: false,
        message: 'You cannot follow yourself' 
      });
    }

    // Check if target user exists
    const userExists = await pool.query('SELECT id FROM users WHERE id = $1', [userId]);
    if (userExists.rows.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    // Check if already following
    const alreadyFollowing = await pool.query(
      'SELECT * FROM followers WHERE follower_id = $1 AND following_id = $2',
      [currentUserId, userId]
    );

    if (alreadyFollowing.rows.length > 0) {
      return res.status(400).json({ 
        success: false,
        message: 'Already following this user' 
      });
    }

    // Use transaction to ensure data consistency
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Create follow relationship
      await client.query(
        'INSERT INTO followers (follower_id, following_id) VALUES ($1, $2)',
        [currentUserId, userId]
      );

      await client.query('COMMIT');

      res.json({ 
        success: true,
        message: 'Successfully followed user',
        action: 'follow'
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error following user:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

// Unfollow a user
router.delete('/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    // Can't unfollow yourself
    if (parseInt(userId) === currentUserId) {
      return res.status(400).json({ 
        success: false,
        message: 'You cannot unfollow yourself' 
      });
    }

    // Check if following
    const following = await pool.query(
      'SELECT * FROM followers WHERE follower_id = $1 AND following_id = $2',
      [currentUserId, userId]
    );

    if (following.rows.length === 0) {
      return res.status(400).json({ 
        success: false,
        message: 'Not following this user' 
      });
    }

    // Use transaction to ensure data consistency
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Remove follow relationship
      await client.query(
        'DELETE FROM followers WHERE follower_id = $1 AND following_id = $2',
        [currentUserId, userId]
      );

      await client.query('COMMIT');

      res.json({ 
        success: true,
        message: 'Successfully unfollowed user',
        action: 'unfollow'
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error unfollowing user:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

// Get followers count for a user
router.get('/:userId/count', async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user exists
    const userExists = await pool.query('SELECT id FROM users WHERE id = $1', [userId]);
    if (userExists.rows.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    const [followersCount, followingCount] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM followers WHERE following_id = $1', [userId]),
      pool.query('SELECT COUNT(*) FROM followers WHERE follower_id = $1', [userId])
    ]);

    res.json({
      success: true,
      followers: parseInt(followersCount.rows[0].count),
      following: parseInt(followingCount.rows[0].count)
    });
  } catch (error) {
    console.error('Error getting follower counts:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

// Get followers list for a user
router.get('/:userId/followers', async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user exists
    const userExists = await pool.query('SELECT id FROM users WHERE id = $1', [userId]);
    if (userExists.rows.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    const followers = await pool.query(`
      SELECT u.id, u.name, u.email, u.bio, u.created_at
      FROM followers f
      JOIN users u ON f.follower_id = u.id
      WHERE f.following_id = $1
      ORDER BY f.created_at DESC
    `, [userId]);

    res.json({
      success: true,
      followers: followers.rows
    });
  } catch (error) {
    console.error('Error getting followers list:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

// Get following list for a user
router.get('/:userId/following', async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user exists
    const userExists = await pool.query('SELECT id FROM users WHERE id = $1', [userId]);
    if (userExists.rows.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    const following = await pool.query(`
      SELECT u.id, u.name, u.email, u.bio, u.created_at
      FROM followers f
      JOIN users u ON f.following_id = u.id
      WHERE f.follower_id = $1
      ORDER BY f.created_at DESC
    `, [userId]);

    res.json({
      success: true,
      following: following.rows
    });
  } catch (error) {
    console.error('Error getting following list:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

// Check if current user is following another user
router.get('/:userId/check', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    // Can't check if following yourself
    if (parseInt(userId) === currentUserId) {
      return res.json({ 
        success: true,
        isFollowing: false,
        message: 'Cannot follow yourself'
      });
    }

    // Check if user exists
    const userExists = await pool.query('SELECT id FROM users WHERE id = $1', [userId]);
    if (userExists.rows.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    const following = await pool.query(
      'SELECT * FROM followers WHERE follower_id = $1 AND following_id = $2',
      [currentUserId, userId]
    );

    res.json({ 
      success: true,
      isFollowing: following.rows.length > 0 
    });
  } catch (error) {
    console.error('Error checking follow status:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

module.exports = router; 