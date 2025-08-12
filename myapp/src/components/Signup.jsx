import React, { useState } from 'react';
import { TextField, Button, Typography } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Login.css'; // reuse Login.css styles

const Signup = () => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSignup = async () => {
    try {
      await axios.post('http://localhost:5000/api/auth/signup', {
        email,
        name,
        password
      });
      alert('Signup successful. You can now login.');
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.error || 'Signup failed');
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
          SIGNUP
        </Typography>
        <TextField label="Email" variant="outlined" className="input-field" value={email} onChange={e => setEmail(e.target.value)} />
        <TextField label="Name" variant="outlined" className="input-field" value={name} onChange={e => setName(e.target.value)} />
        <TextField label="Password" type="password" variant="outlined" className="input-field" value={password} onChange={e => setPassword(e.target.value)} />
        <Button variant="contained" className="login-button" onClick={handleSignup}>SIGNUP</Button>
      </div>
    </div>
  );
};

export default Signup;
