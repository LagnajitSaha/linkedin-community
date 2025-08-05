import React from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';
import { LinkedIn } from '@mui/icons-material';

const Loader = ({ message = 'Loading...' }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        gap: 3
      }}
    >
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <CircularProgress
          size={60}
          thickness={4}
          sx={{
            color: '#0077b5',
            '& .MuiCircularProgress-circle': {
              strokeLinecap: 'round',
            }
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <LinkedIn
            sx={{
              fontSize: 28,
              color: '#0077b5',
              animation: 'pulse 2s infinite'
            }}
          />
        </Box>
      </Box>
      
      <Typography
        variant="h6"
        sx={{
          color: '#0077b5',
          fontWeight: 600,
          textAlign: 'center',
          animation: 'fadeInOut 2s infinite'
        }}
      >
        {message}
      </Typography>
      
      <style>
        {`
          @keyframes pulse {
            0%, 100% {
              transform: scale(1);
              opacity: 1;
            }
            50% {
              transform: scale(1.1);
              opacity: 0.8;
            }
          }
          
          @keyframes fadeInOut {
            0%, 100% {
              opacity: 0.7;
            }
            50% {
              opacity: 1;
            }
          }
        `}
      </style>
    </Box>
  );
};

export default Loader; 