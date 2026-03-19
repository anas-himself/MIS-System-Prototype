import React from 'react';
import { Box, Drawer, AppBar, Toolbar, Typography, IconButton, Avatar, Chip, useMediaQuery, Tooltip } from '@mui/material';
import { Menu as MenuIcon, Logout, Notifications, Settings } from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import { toggleSidebar, logout } from '../store';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';

const DRAWER_WIDTH = 260;

const roleLabels = {
  executive: 'Executive',
  production_manager: 'Production Manager',
  quality_officer: 'Quality Officer',
  inventory_clerk: 'Inventory Clerk',
  hr_manager: 'HR Manager',
  finance_manager: 'Finance Manager',
  admin: 'Administrator',
};

export default function Layout({ children }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { sidebarOpen } = useSelector((s) => s.ui);
  const isMobile = useMediaQuery('(max-width:900px)');

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', background: '#0A0E1A' }}>
      {/* Sidebar */}
      <Drawer
        variant={isMobile ? 'temporary' : 'persistent'}
        open={sidebarOpen}
        onClose={() => dispatch(toggleSidebar())}
        sx={{
          width: DRAWER_WIDTH, flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH, boxSizing: 'border-box',
            background: 'linear-gradient(180deg, #0F1629 0%, #0A0E1A 100%)',
            borderRight: '1px solid rgba(148,163,184,0.08)',
          },
        }}
      >
        <Sidebar />
      </Drawer>

      {/* Main */}
      <Box component="main" sx={{ flexGrow: 1, transition: 'margin 0.3s', ml: sidebarOpen && !isMobile ? 0 : `-${DRAWER_WIDTH}px` }}>
        {/* Top Bar */}
        <AppBar position="sticky" elevation={0} sx={{
          background: 'rgba(10,14,26,0.8)', backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(148,163,184,0.08)',
        }}>
          <Toolbar sx={{ justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconButton color="inherit" onClick={() => dispatch(toggleSidebar())}>
                <MenuIcon />
              </IconButton>
              <Typography variant="h6" sx={{ background: 'linear-gradient(135deg, #00BFA6, #7C4DFF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 700 }}>
                Sun Pharma MIS
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Chip label={roleLabels[user?.role] || user?.role} size="small" sx={{ background: 'rgba(0,191,166,0.12)', color: '#00BFA6', fontWeight: 600 }} />
              <Tooltip title="Notifications"><IconButton color="inherit" size="small"><Notifications /></IconButton></Tooltip>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Avatar sx={{ width: 32, height: 32, background: 'linear-gradient(135deg, #00BFA6, #7C4DFF)', fontSize: '0.85rem', fontWeight: 700 }}>
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </Avatar>
                <Typography variant="body2" sx={{ color: '#F1F5F9', display: { xs: 'none', sm: 'block' } }}>
                  {user?.firstName} {user?.lastName}
                </Typography>
              </Box>
              <Tooltip title="Logout">
                <IconButton color="inherit" size="small" onClick={handleLogout}><Logout /></IconButton>
              </Tooltip>
            </Box>
          </Toolbar>
        </AppBar>

        {/* Content */}
        <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1600, mx: 'auto' }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
