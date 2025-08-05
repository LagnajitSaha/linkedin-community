import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Avatar, 
  Card, 
  CardContent,
  CircularProgress,
  Alert,
  Divider,
  Button,
  Grid,
  Chip,
  TextField,
  IconButton,
  Snackbar
} from '@mui/material';
import { 
  PersonAdd, 
  PersonRemove,
  People,
  Visibility,
  Edit,
  Check,
  Close
} from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import PostCard from '../components/PostCard';
import { usersAPI, postsAPI, followersAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const Profile = () => {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [editBio, setEditBio] = useState('');
  const [bioLoading, setBioLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const [userResponse, postsResponse] = await Promise.all([
          usersAPI.getById(userId),
          postsAPI.getByUser(userId)
        ]);
        
        setUser(userResponse.data);
        setPosts(postsResponse.data);
        setError('');

        // Check if current user is following this user
        if (currentUser && currentUser.id !== parseInt(userId)) {
          try {
            const followResponse = await followersAPI.checkFollowing(userId);
            if (followResponse.data.success) {
              setIsFollowing(followResponse.data.isFollowing);
            } else {
              setIsFollowing(false);
            }
          } catch (error) {
            console.error('Error checking follow status:', error);
            setIsFollowing(false);
          }
        } else {
          setIsFollowing(false);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        setError('Failed to load profile. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId, currentUser]);

  const handleFollow = async () => {
    if (!currentUser) return;
    
    setFollowLoading(true);
    try {
      if (isFollowing) {
        // Unfollow user
        const response = await followersAPI.unfollow(userId);
        if (response.data.success) {
          setIsFollowing(false);
          setUser(prev => ({ 
            ...prev, 
            followers: Math.max(0, (prev.followers || 0) - 1) 
          }));
          showSnackbar('Successfully unfollowed user', 'success');
        } else {
          showSnackbar(response.data.message || 'Failed to unfollow user', 'error');
        }
      } else {
        // Follow user
        const response = await followersAPI.follow(userId);
        if (response.data.success) {
          setIsFollowing(true);
          setUser(prev => ({ 
            ...prev, 
            followers: (prev.followers || 0) + 1 
          }));
          showSnackbar('Successfully followed user', 'success');
        } else {
          showSnackbar(response.data.message || 'Failed to follow user', 'error');
        }
      }
    } catch (error) {
      console.error('Error following/unfollowing:', error);
      const errorMessage = error.response?.data?.message || 'An error occurred';
      showSnackbar(errorMessage, 'error');
    } finally {
      setFollowLoading(false);
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handlePostDeleted = () => {
    // Refresh posts after deletion
    postsAPI.getByUser(userId).then(response => {
      setPosts(response.data);
    });
  };

  const handlePostUpdated = (updatedPost) => {
    // Update the post in the list
    setPosts(prev => prev.map(post => 
      post.id === updatedPost.id ? updatedPost : post
    ));
  };

  const handleEditBio = () => {
    setEditBio(user.bio || '');
    setIsEditingBio(true);
  };

  const handleSaveBio = async () => {
    if (!isOwnProfile) return;
    
    setBioLoading(true);
    try {
      const response = await usersAPI.updateBio(editBio);
      setUser(prev => ({ ...prev, bio: response.data.bio }));
      setIsEditingBio(false);
      showSnackbar('Bio updated successfully', 'success');
    } catch (error) {
      console.error('Error updating bio:', error);
      const errorMessage = error.response?.data?.message || 'Failed to update bio';
      showSnackbar(errorMessage, 'error');
    } finally {
      setBioLoading(false);
    }
  };

  const handleCancelBio = () => {
    setIsEditingBio(false);
    setEditBio('');
  };

  if (loading) {
    return (
      <Container maxWidth="md">
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md">
        <Alert severity="error" sx={{ mt: 4 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container maxWidth="md">
        <Alert severity="warning" sx={{ mt: 4 }}>
          User not found
        </Alert>
      </Container>
    );
  }

  const isOwnProfile = currentUser && currentUser.id === parseInt(userId);

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 3, mb: 4 }}>
        <Card sx={{ 
          boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
          borderRadius: 3,
          border: '1px solid #e0e0e0'
        }}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3, mb: 3 }}>
              <Avatar 
                sx={{ 
                  width: 100, 
                  height: 100, 
                  bgcolor: '#0077b5',
                  fontSize: '2.5rem',
                  boxShadow: '0 4px 16px rgba(0,119,181,0.3)'
                }}
              >
                {user.name?.charAt(0).toUpperCase()}
              </Avatar>
              <Box sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                  <Typography variant="h4" component="h1" sx={{ 
                    fontWeight: 700, 
                    color: '#1a1a1a' 
                  }}>
                    {user.name}
                  </Typography>
                  {!isOwnProfile && currentUser && (
                    <Button
                      variant={isFollowing ? "outlined" : "contained"}
                      startIcon={isFollowing ? <PersonRemove /> : <PersonAdd />}
                      onClick={handleFollow}
                      disabled={followLoading}
                      sx={{
                        textTransform: 'none',
                        borderRadius: 2,
                        px: 3,
                        bgcolor: isFollowing ? 'transparent' : '#ffc107',
                        color: isFollowing ? '#d32f2f' : 'white',
                        borderColor: isFollowing ? '#d32f2f' : '#ffc107',
                        '&:hover': {
                          bgcolor: isFollowing ? 'rgba(211,47,47,0.1)' : '#ffb300',
                          borderColor: isFollowing ? '#b71c1c' : '#ffb300'
                        }
                      }}
                    >
                      {followLoading ? '...' : (isFollowing ? 'Unfollow' : 'Follow')}
                    </Button>
                  )}
                </Box>
                
                <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                  {user.email}
                </Typography>
                
                {isEditingBio ? (
                  <Box sx={{ mb: 2 }}>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      variant="outlined"
                      placeholder="Write something about yourself..."
                      id="bio-edit"
                      name="bio"
                      sx={{ mb: 1 }}
                    />
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        size="small"
                        onClick={handleCancelBio}
                        startIcon={<Close />}
                        sx={{ textTransform: 'none' }}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={handleSaveBio}
                        disabled={bioLoading}
                        startIcon={<Check />}
                        sx={{ 
                          textTransform: 'none',
                          bgcolor: '#0077b5',
                          '&:hover': { bgcolor: '#005885' }
                        }}
                      >
                        {bioLoading ? 'Saving...' : 'Save'}
                      </Button>
                    </Box>
                  </Box>
                ) : (
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 2 }}>
                    <Box sx={{ flexGrow: 1 }}>
                      {user.bio ? (
                        <Typography variant="body1" sx={{ color: '#2c2c2c' }}>
                          {user.bio}
                        </Typography>
                      ) : (
                        <Typography variant="body1" sx={{ color: '#999', fontStyle: 'italic' }}>
                          No bio yet
                        </Typography>
                      )}
                    </Box>
                    {isOwnProfile && (
                      <IconButton
                        size="small"
                        onClick={handleEditBio}
                        sx={{ color: '#0077b5' }}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                    )}
                  </Box>
                )}

                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid>
                    <Chip
                      icon={<People />}
                      label={`${user.followers || 0} followers`}
                      variant="outlined"
                      sx={{ 
                        borderColor: '#0077b5',
                        color: '#0077b5',
                        '& .MuiChip-icon': { color: '#0077b5' }
                      }}
                    />
                  </Grid>
                  <Grid>
                    <Chip
                      icon={<Visibility />}
                      label={`${user.following || 0} following`}
                      variant="outlined"
                      sx={{ 
                        borderColor: '#0077b5',
                        color: '#0077b5',
                        '& .MuiChip-icon': { color: '#0077b5' }
                      }}
                    />
                  </Grid>
                </Grid>

                <Typography variant="body2" color="text.secondary">
                  Member since {new Date(user.created_at).toLocaleDateString()}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" component="h2" gutterBottom sx={{ 
          fontWeight: 700,
          color: '#1a1a1a'
        }}>
          Posts ({posts.length})
        </Typography>
        <Divider sx={{ mb: 3 }} />
      </Box>

      {posts.length === 0 ? (
        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Typography variant="h6" color="text.secondary">
            No posts yet
          </Typography>
          <Typography variant="body2" color="text.secondary">
            This user hasn't shared anything yet.
          </Typography>
        </Box>
      ) : (
        <Box>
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

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Profile; 