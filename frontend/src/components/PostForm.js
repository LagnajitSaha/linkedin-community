import React, { useState, useRef } from 'react';
import { 
  Card, 
  CardContent, 
  TextField, 
  Button, 
  Box, 
  Avatar,
  Typography,
  IconButton,
  Chip,
  ImageList,
  ImageListItem
} from '@mui/material';
import { 
  PhotoCamera, 
  Close, 
  AddPhotoAlternate 
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { postsAPI } from '../services/api';

const PostForm = ({ onPostCreated }) => {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef();

  const handleImageUpload = (event) => {
    const files = Array.from(event.target.files);
    const validFiles = files.filter(file => 
      file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024
    );
    
    if (validFiles.length + images.length > 5) {
      alert('Maximum 5 images allowed');
      return;
    }

    const newImages = validFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }));
    
    setImages([...images, ...newImages]);
  };

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && images.length === 0) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('content', content.trim());
      
      images.forEach((image, index) => {
        formData.append('images', image.file);
      });

      await postsAPI.create(formData);
      setContent('');
      setImages([]);
      if (onPostCreated) {
        onPostCreated();
      }
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card sx={{ 
      mb: 3, 
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      borderRadius: 3,
      border: '1px solid #e0e0e0'
    }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <Avatar 
            sx={{ 
              bgcolor: '#0077b5',
              width: 56,
              height: 56,
              fontSize: '1.4rem',
              boxShadow: '0 2px 8px rgba(0,119,181,0.3)'
            }}
          >
            {user?.name?.charAt(0).toUpperCase()}
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#1a1a1a' }}>
              {user?.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Share something with your network
            </Typography>
          </Box>
        </Box>
        
        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            multiline
            rows={3}
            placeholder="What do you want to talk about?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            variant="outlined"
            id="post-content"
            name="content"
            sx={{ 
              mb: 2,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                '&:hover fieldset': {
                  borderColor: '#0077b5',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#0077b5',
                },
              }
            }}
          />

          {/* Image Preview */}
          {images.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <ImageList sx={{ width: '100%', height: 'auto' }} cols={3} rowHeight={120}>
                {images.map((image, index) => (
                  <ImageListItem key={index} sx={{ position: 'relative' }}>
                    <img
                      src={image.preview}
                      alt={`Preview ${index + 1}`}
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover',
                        borderRadius: 8
                      }}
                    />
                    <IconButton
                      size="small"
                      onClick={() => removeImage(index)}
                      sx={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        bgcolor: 'rgba(0,0,0,0.6)',
                        color: 'white',
                        '&:hover': {
                          bgcolor: 'rgba(0,0,0,0.8)',
                        }
                      }}
                    >
                      <Close fontSize="small" />
                    </IconButton>
                  </ImageListItem>
                ))}
              </ImageList>
            </Box>
          )}

          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            pt: 2,
            borderTop: '1px solid #f0f0f0'
          }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                id="image-upload"
                name="images"
                style={{ display: 'none' }}
              />
              <Button
                startIcon={<AddPhotoAlternate />}
                onClick={() => fileInputRef.current.click()}
                sx={{
                  color: '#0077b5',
                  textTransform: 'none',
                  '&:hover': {
                    bgcolor: 'rgba(0,119,181,0.1)',
                  }
                }}
              >
                Add Photo
              </Button>
              {images.length > 0 && (
                <Chip 
                  label={`${images.length} image${images.length > 1 ? 's' : ''}`}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              )}
            </Box>
            
            <Button
              type="submit"
              variant="contained"
              disabled={(!content.trim() && images.length === 0) || loading}
              sx={{
                backgroundColor: '#0077b5',
                '&:hover': {
                  backgroundColor: '#005885'
                },
                textTransform: 'none',
                px: 4,
                py: 1,
                borderRadius: 2,
                fontWeight: 600,
                boxShadow: '0 2px 8px rgba(0,119,181,0.3)'
              }}
            >
              {loading ? 'Posting...' : 'Post'}
            </Button>
          </Box>
        </form>
      </CardContent>
    </Card>
  );
};

export default PostForm; 