import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  Typography, 
  Avatar, 
  Box, 
  IconButton,
  Menu,
  MenuItem,
  TextField,
  Button,
  ImageList,
  ImageListItem,
  Chip
} from '@mui/material';
import { 
  MoreVert, 
  Delete, 
  Edit,
  Close,
  Check 
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { postsAPI } from '../services/api';

const PostCard = ({ post, onPostDeleted, onPostUpdated }) => {
  const { user } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editLoading, setEditLoading] = useState(false);

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = () => {
    setEditContent(post.content);
    setIsEditing(true);
    handleMenuClose();
  };

  const handleSaveEdit = async () => {
    if (!editContent.trim()) return;
    
    setEditLoading(true);
    try {
      const response = await postsAPI.update(post.id, editContent);
      if (onPostUpdated) {
        onPostUpdated(response.data);
      }
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating post:', error);
    } finally {
      setEditLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditContent(post.content);
  };

  const handleDelete = async () => {
    try {
      await postsAPI.delete(post.id);
      if (onPostDeleted) {
        onPostDeleted();
      }
    } catch (error) {
      console.error('Error deleting post:', error);
    }
    handleMenuClose();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  const isAuthor = user?.id === post.user_id;

  return (
    <Card sx={{ 
      mb: 2, 
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      borderRadius: 3,
      border: '1px solid #f0f0f0',
      '&:hover': {
        boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
        transition: 'box-shadow 0.3s ease'
      }
    }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
            <Avatar 
              component={Link}
              to={`/profile/${post.user_id}`}
              sx={{ 
                bgcolor: '#0077b5',
                width: 52,
                height: 52,
                fontSize: '1.3rem',
                cursor: 'pointer',
                textDecoration: 'none',
                boxShadow: '0 2px 8px rgba(0,119,181,0.3)'
              }}
            >
              {post.author_name?.charAt(0).toUpperCase()}
            </Avatar>
            <Box>
              <Typography 
                variant="h6" 
                component={Link}
                to={`/profile/${post.user_id}`}
                sx={{ 
                  fontWeight: 600, 
                  textDecoration: 'none',
                  color: '#1a1a1a',
                  '&:hover': {
                    color: '#0077b5',
                    textDecoration: 'underline'
                  }
                }}
              >
                {post.author_name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {formatDate(post.created_at)}
              </Typography>
            </Box>
          </Box>
          
          {isAuthor && (
            <IconButton size="small" onClick={handleMenuClick}>
              <MoreVert />
            </IconButton>
          )}
        </Box>
        
        {isEditing ? (
          <Box sx={{ mb: 2 }}>
            <TextField
              fullWidth
              multiline
              rows={3}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              variant="outlined"
              sx={{ mb: 2 }}
            />
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              <Button
                size="small"
                onClick={handleCancelEdit}
                startIcon={<Close />}
                sx={{ textTransform: 'none' }}
              >
                Cancel
              </Button>
              <Button
                size="small"
                variant="contained"
                onClick={handleSaveEdit}
                disabled={!editContent.trim() || editLoading}
                startIcon={<Check />}
                sx={{ 
                  textTransform: 'none',
                  bgcolor: '#0077b5',
                  '&:hover': { bgcolor: '#005885' }
                }}
              >
                {editLoading ? 'Saving...' : 'Save'}
              </Button>
            </Box>
          </Box>
        ) : (
          <Typography variant="body1" sx={{ 
            whiteSpace: 'pre-wrap', 
            mb: 2,
            lineHeight: 1.6,
            color: '#2c2c2c'
          }}>
            {post.content}
          </Typography>
        )}

        {/* Display Images */}
        {post.images && post.images.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <ImageList 
              sx={{ 
                width: '100%', 
                height: 'auto',
                borderRadius: 2,
                overflow: 'hidden'
              }} 
              cols={post.images.length === 1 ? 1 : 2} 
              rowHeight={200}
            >
              {post.images.map((image, index) => (
                <ImageListItem key={index}>
                                     <img
                     src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${image}`}
                     alt={`Post image ${index + 1}`}
                     style={{ 
                       width: '100%', 
                       height: '100%', 
                       objectFit: 'cover'
                     }}
                   />
                </ImageListItem>
              ))}
            </ImageList>
          </Box>
        )}
        
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleEdit}>
            <Edit sx={{ mr: 1 }} />
            Edit
          </MenuItem>
          <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
            <Delete sx={{ mr: 1 }} />
            Delete
          </MenuItem>
        </Menu>
      </CardContent>
    </Card>
  );
};

export default PostCard; 