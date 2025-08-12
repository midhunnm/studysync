import React, { useState } from 'react';
import { TextField, Button, Typography } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password
      });

      if (res.data.role === 'admin') {
        localStorage.setItem('userRole', 'admin');
        navigate('/admin');
      } else if (res.data.role === 'user') {
        localStorage.setItem('userRole', 'user');
        localStorage.setItem('userId', res.data.userId);   // ✅ Needed for fetching tasks
        localStorage.setItem('userName', res.data.name);
        localStorage.setItem('userEmail', email);
        navigate('/dashboard');
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <Typography
          variant="h5"
          className="login-title"
          sx={{
            fontFamily: "'DM Serif Text', serif",
            fontWeight: 400,
            fontStyle: "normal",
            letterSpacing: "0.5px",
            color: "#5c374c",
          }}
        >
          LOGIN
        </Typography>
        <TextField
          label="Email"
          variant="outlined"
          className="input-field"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <TextField
          label="Password"
          type="password"
          variant="outlined"
          className="input-field"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <Button variant="contained" className="login-button" onClick={handleLogin}>
          LOGIN
        </Button>
      </div>
    </div>
  );
};

export default Login;
