import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Nav.css';

const Nav = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const userRole = localStorage.getItem('userRole');
  const userName = localStorage.getItem('userName');

  // Hide login/signup buttons on dashboard or admin page
  const hideAuthButtons =
    location.pathname === '/dashboard' || location.pathname === '/admin';

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    navigate('/');
  };

  const handleLogoClick = () => {
    if (!userRole) {
      navigate('/'); // Only navigate when logged out
    }
  };

  return (
    <AppBar position="static" className="navbar">
      <Toolbar className="nav-toolbar">
        {/* Logo / Title */}
        <Typography
          variant="h5"
          className="nav-title"
          style={{
            cursor: userRole ? 'default' : 'pointer', // Pointer only if clickable
            opacity: userRole ? 0.7 : 1, // Slightly faded when inactive
          }}
          onClick={handleLogoClick}
        >
          StudySync
        </Typography>

        {/* Right side buttons */}
        <Box className="nav-btn-group">
          {!hideAuthButtons && !userRole && (
            <>
              <Button component={Link} to="/login" className="pill-btn">
                Login
              </Button>
              <Button component={Link} to="/signup" className="pill-btn filled">
                Sign Up
              </Button>
            </>
          )}

          {userRole && (
            <>
              <Typography
                variant="subtitle1"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  marginRight: 2,
                  fontWeight: 500,
                }}
              >
                {userRole === 'admin'
                  ? '👑 Hi, Admin'
                  : `👤 Hi, ${userName || 'User'}`}
              </Typography>
              <Button
                onClick={handleLogout}
                className="pill-btn filled"
                style={{ background: '#d9534f', borderColor: '#d43f3a' }}
              >
                Logout
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Nav;
