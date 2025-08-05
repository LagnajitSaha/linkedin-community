import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Alert, 
  Paper,
  Divider,
  Chip
} from '@mui/material';
import { 
  Home as HomeIcon,
  TrendingUp,
  People
} from '@mui/icons-material';
import PostForm from '../components/PostForm';
import PostCard from '../components/PostCard';
import Loader from '../components/Loader';
import SearchBar from '../components/SearchBar';
import { postsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAuthenticated } = useAuth();

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getAll();
      setPosts(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching posts:', error);
      setError('Failed to load posts. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handlePostCreated = () => {
    fetchPosts();
  };

  const handlePostDeleted = () => {
    fetchPosts();
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts(prev => prev.map(post => 
      post.id === updatedPost.id ? updatedPost : post
    ));
  };

  if (loading) {
    return <Loader message="Loading your feed..." />;
  }

  return (
    <Container maxWidth="lg">
      {/* Modern Header Section */}
      <Box sx={{ 
        mt: 4, 
        mb: 6,
        textAlign: 'center'
      }}>
        <Paper
          elevation={0}
          sx={{
            background: 'linear-gradient(135deg, #0077b5 0%, #005885 100%)',
            borderRadius: 4,
            p: 4,
            color: 'white',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
              opacity: 0.3
            }
          }}
        >
          <Typography 
            variant="h3" 
            component="h1" 
            sx={{ 
              fontWeight: 800,
              mb: 1,
              textShadow: '0 2px 4px rgba(0,0,0,0.3)',
              position: 'relative',
              zIndex: 1
            }}
          >
            Your Network, Your Voice.
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              opacity: 0.9,
              fontWeight: 400,
              position: 'relative',
              zIndex: 1
            }}
          >
            Connect, Share, and Grow Together
          </Typography>
        </Paper>
      </Box>

      {/* Mobile Search Bar */}
      {isAuthenticated && (
        <Box sx={{ mb: 4, display: { xs: 'block', md: 'none' } }}>
          <Paper
            elevation={2}
            sx={{
              p: 2,
              borderRadius: 3,
              background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
              border: '1px solid #e0e0e0'
            }}
          >
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: '#1a1a1a' }}>
              Find People
            </Typography>
            <SearchBar />
          </Paper>
        </Box>
      )}

      {/* Stats Section */}
      <Box sx={{ mb: 4 }}>
        <Paper
          elevation={2}
          sx={{
            p: 3,
            borderRadius: 3,
            background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
            border: '1px solid #e0e0e0'
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ textAlign: 'center' }}>
              <Chip
                icon={<HomeIcon />}
                label={`${posts.length} Posts`}
                variant="outlined"
                sx={{
                  borderColor: '#0077b5',
                  color: '#0077b5',
                  fontWeight: 600,
                  '& .MuiChip-icon': { color: '#0077b5' }
                }}
              />
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Chip
                icon={<TrendingUp />}
                label="Active Community"
                variant="outlined"
                sx={{
                  borderColor: '#28a745',
                  color: '#28a745',
                  fontWeight: 600,
                  '& .MuiChip-icon': { color: '#28a745' }
                }}
              />
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Chip
                icon={<People />}
                label="Growing Network"
                variant="outlined"
                sx={{
                  borderColor: '#ffc107',
                  color: '#ffc107',
                  fontWeight: 600,
                  '& .MuiChip-icon': { color: '#ffc107' }
                }}
              />
            </Box>
          </Box>
        </Paper>
      </Box>

      {/* Create Post Section */}
      <Box sx={{ mb: 4 }}>
        <Paper
          elevation={3}
          sx={{
            borderRadius: 3,
            overflow: 'hidden',
            border: '1px solid #e0e0e0'
          }}
        >
          <Box sx={{ 
            p: 2, 
            background: 'linear-gradient(135deg, #0077b5 0%, #005885 100%)',
            color: 'white'
          }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Share Your Thoughts
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Connect with your network by sharing updates, insights, and experiences
            </Typography>
          </Box>
          <Box sx={{ p: 3 }}>
            <PostForm onPostCreated={handlePostCreated} />
          </Box>
        </Paper>
      </Box>

      {/* Posts Section */}
      <Box>
        <Box sx={{ mb: 3 }}>
          <Typography 
            variant="h5" 
            component="h2" 
            sx={{ 
              fontWeight: 700,
              color: '#1a1a1a',
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }}
          >
            <TrendingUp sx={{ color: '#0077b5' }} />
            Latest Posts
          </Typography>
          <Divider sx={{ mt: 1 }} />
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {posts.length === 0 ? (
          <Paper
            elevation={2}
            sx={{
              p: 6,
              textAlign: 'center',
              borderRadius: 3,
              background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
              border: '1px solid #e0e0e0'
            }}
          >
            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
              No posts yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Be the first to share something with your network!
            </Typography>
          </Paper>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {posts.map((post) => (
              <PostCard 
                key={post.id} 
                post={post} 
                onPostDeleted={handlePostDeleted}
                onPostUpdated={handlePostUpdated}
              />
            ))}
          </Box>
        )}
      </Box>
    </Container>
  );
};

export default Home; 