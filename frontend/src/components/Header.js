import React from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Button, 
  Avatar, 
  Menu, 
  MenuItem, 
  Box,
  Container
} from '@mui/material';
import { LinkedIn } from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import SearchBar from './SearchBar';

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleClose();
    navigate('/login');
  };

  const handleProfile = () => {
    handleClose();
    navigate(`/profile/${user.id}`);
  };

  return (
    <AppBar 
      position="static" 
      sx={{ 
        background: 'linear-gradient(135deg, #0077b5 0%, #005885 100%)',
        boxShadow: '0 2px 8px rgba(0,119,181,0.3)'
      }}
    >
      <Container maxWidth="lg">
        <Toolbar sx={{ px: 0 }}>
          {/* Left Section */}
          <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            <Button 
              color="inherit" 
              component={Link} 
              to="/"
              sx={{ 
                textTransform: 'none',
                display: { xs: 'none', sm: 'flex' }
              }}
            >
              Home
            </Button>
          </Box>

          {/* Center Section - LinkedIn Community Branding */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 1,
            flex: 1,
            justifyContent: 'center'
          }}>
            <LinkedIn sx={{ fontSize: 28, color: 'white' }} />
            <Typography 
              variant="h6" 
              component={Link} 
              to="/" 
              sx={{ 
                textDecoration: 'none', 
                color: 'white',
                fontWeight: 800,
                letterSpacing: '0.5px',
                textAlign: 'center',
                '&:hover': {
                  textShadow: '0 0 8px rgba(255,255,255,0.5)'
                }
              }}
            >
              LinkedIn Community
            </Typography>
          </Box>

          {/* Right Section */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, justifyContent: 'flex-end' }}>
            {/* Search Bar - Only show when authenticated */}
            {isAuthenticated && (
              <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                <SearchBar />
              </Box>
            )}
            
            {isAuthenticated ? (
              <Button
                color="inherit"
                onClick={handleMenu}
                sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 1,
                  textTransform: 'none',
                  borderRadius: 2,
                  px: 2,
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.1)'
                  }
                }}
              >
                <Avatar 
                  sx={{ 
                    width: 32, 
                    height: 32, 
                    bgcolor: 'white',
                    color: '#0077b5',
                    fontSize: '0.875rem',
                    fontWeight: 600
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </Avatar>
                <Typography sx={{ display: { xs: 'none', md: 'block' } }}>
                  {user?.name}
                </Typography>
              </Button>
            ) : (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button 
                  color="inherit" 
                  component={Link} 
                  to="/login"
                  sx={{ 
                    textTransform: 'none',
                    borderRadius: 2,
                    '&:hover': {
                      backgroundColor: 'rgba(255,255,255,0.1)'
                    }
                  }}
                >
                  Login
                </Button>
                <Button 
                  variant="outlined" 
                  color="inherit" 
                  component={Link} 
                  to="/register"
                  sx={{ 
                    textTransform: 'none',
                    borderRadius: 2,
                    borderColor: 'white',
                    '&:hover': {
                      borderColor: 'white',
                      backgroundColor: 'rgba(255,255,255,0.1)'
                    }
                  }}
                >
                  Register
                </Button>
              </Box>
            )}
          </Box>

          {/* User Menu */}
          {isAuthenticated && (
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
              PaperProps={{
                sx: {
                  mt: 1,
                  borderRadius: 2,
                  boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                  border: '1px solid #e0e0e0'
                }
              }}
            >
              <MenuItem 
                onClick={handleProfile}
                sx={{ 
                  minWidth: 150,
                  '&:hover': {
                    backgroundColor: '#f5f5f5'
                  }
                }}
              >
                My Profile
              </MenuItem>
              <MenuItem 
                onClick={handleLogout}
                sx={{ 
                  minWidth: 150,
                  '&:hover': {
                    backgroundColor: '#f5f5f5'
                  }
                }}
              >
                Logout
              </MenuItem>
            </Menu>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Header; 