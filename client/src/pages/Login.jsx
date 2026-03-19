import React, { useState } from 'react';
import { Box, TextField, Button, Typography, CircularProgress, Alert, Paper } from '@mui/material';
import { LocalPharmacy, Email, Lock } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { login, clearError } from '../store';
import { useNavigate } from 'react-router-dom';

const demoAccounts = [
  { label: 'Executive', email: 'exec@sunpharma.com' },
  { label: 'Production Mgr', email: 'prod.mgr@sunpharma.com' },
  { label: 'QC Officer', email: 'qc.officer@sunpharma.com' },
  { label: 'Inventory Clerk', email: 'inv.clerk@sunpharma.com' },
];

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(login({ email, password }));
    if (result.meta.requestStatus === 'fulfilled') navigate('/');
  };

  return (
    <Box className="login-bg">
      <Box sx={{ width: '100%', maxWidth: 440, p: 3 }} className="fade-in-up">
        <Paper elevation={0} sx={{
          p: 4, borderRadius: 4,
          background: 'linear-gradient(145deg, rgba(17,24,39,0.95) 0%, rgba(17,24,39,0.8) 100%)',
          backdropFilter: 'blur(40px)',
          border: '1px solid rgba(148,163,184,0.1)',
          boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
        }}>
          {/* Logo */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box sx={{
              width: 64, height: 64, borderRadius: 3, mx: 'auto', mb: 2,
              background: 'linear-gradient(135deg, #00BFA6 0%, #00897B 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 32px rgba(0,191,166,0.3)',
            }}>
              <LocalPharmacy sx={{ color: '#fff', fontSize: 32 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>Sun Pharmaceuticals</Typography>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>Management Information System</Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => dispatch(clearError())}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <TextField fullWidth label="Email" value={email} onChange={(e) => setEmail(e.target.value)}
              sx={{ mb: 2 }} InputProps={{ startAdornment: <Email sx={{ color: '#94A3B8', mr: 1, fontSize: 20 }} /> }}
            />
            <TextField fullWidth label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              sx={{ mb: 3 }} InputProps={{ startAdornment: <Lock sx={{ color: '#94A3B8', mr: 1, fontSize: 20 }} /> }}
            />
            <Button fullWidth variant="contained" type="submit" disabled={loading} size="large"
              sx={{ py: 1.5, fontSize: '1rem', borderRadius: 2 }}>
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
            </Button>
          </form>

          {/* Demo Accounts */}
          <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid rgba(148,163,184,0.1)' }}>
            <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', textAlign: 'center', mb: 1.5 }}>
              Quick Demo Login (password: demo123)
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
              {demoAccounts.map((acc) => (
                <Button key={acc.email} size="small" variant="outlined"
                  onClick={() => { setEmail(acc.email); setPassword('demo123'); }}
                  sx={{
                    fontSize: '0.7rem', borderColor: 'rgba(0,191,166,0.3)', color: '#00BFA6',
                    '&:hover': { borderColor: '#00BFA6', background: 'rgba(0,191,166,0.08)' },
                  }}>
                  {acc.label}
                </Button>
              ))}
            </Box>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
