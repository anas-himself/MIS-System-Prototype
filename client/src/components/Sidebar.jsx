import React from 'react';
import { Box, List, ListItem, ListItemIcon, ListItemText, ListItemButton, Typography, Divider } from '@mui/material';
import {
  Dashboard, Factory, Science, Inventory2, ShoppingCart, People, AccountBalance,
  Security, Assessment, LocalPharmacy,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

const allMenuItems = [
  { text: 'Executive Dashboard', icon: <Dashboard />, path: '/', roles: ['executive', 'admin'] },
  { text: 'Production', icon: <Factory />, path: '/production', roles: ['executive', 'admin', 'production_manager'] },
  { text: 'Quality Control', icon: <Science />, path: '/quality', roles: ['executive', 'admin', 'production_manager', 'quality_officer'] },
  { text: 'Inventory', icon: <Inventory2 />, path: '/inventory', roles: ['executive', 'admin', 'inventory_clerk'] },
  { text: 'Sales & Distribution', icon: <ShoppingCart />, path: '/sales', roles: ['executive', 'admin', 'finance_manager'] },
  { text: 'Human Resources', icon: <People />, path: '/hr', roles: ['executive', 'admin', 'hr_manager'] },
  { text: 'Finance', icon: <AccountBalance />, path: '/finance', roles: ['executive', 'admin', 'finance_manager'] },
  { text: 'Compliance', icon: <Security />, path: '/compliance', roles: ['executive', 'admin'] },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((s) => s.auth);
  const role = user?.role || '';

  const menuItems = allMenuItems.filter((item) => item.roles.includes(role));

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Logo */}
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 1.5 }} className="logo-pulse">
        <Box sx={{
          width: 40, height: 40, borderRadius: 2,
          background: 'linear-gradient(135deg, #00BFA6 0%, #00897B 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <LocalPharmacy sx={{ color: '#fff', fontSize: 24 }} />
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#F1F5F9', lineHeight: 1.2 }}>
            Sun Pharma
          </Typography>
          <Typography variant="caption" sx={{ color: '#00BFA6', fontWeight: 500 }}>
            MIS Platform
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: 'rgba(148,163,184,0.08)' }} />

      {/* Navigation */}
      <List sx={{ flex: 1, px: 1.5, py: 2 }}>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: 2, py: 1.2, px: 2,
                  background: isActive ? 'linear-gradient(135deg, rgba(0,191,166,0.15) 0%, rgba(124,77,255,0.08) 100%)' : 'transparent',
                  border: isActive ? '1px solid rgba(0,191,166,0.2)' : '1px solid transparent',
                  '&:hover': { background: 'rgba(0,191,166,0.08)' },
                  transition: 'all 0.2s ease',
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: isActive ? '#00BFA6' : '#94A3B8' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: '0.875rem', fontWeight: isActive ? 600 : 400,
                    color: isActive ? '#F1F5F9' : '#94A3B8',
                  }}
                />
                {isActive && (
                  <Box sx={{ width: 4, height: 24, borderRadius: 2, background: 'linear-gradient(180deg, #00BFA6, #7C4DFF)' }} />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* User info */}
      <Box sx={{ p: 2, borderTop: '1px solid rgba(148,163,184,0.08)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, borderRadius: 2, background: 'rgba(148,163,184,0.04)' }}>
          <Box sx={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #00BFA6, #7C4DFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700 }}>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#F1F5F9', fontSize: '0.8rem' }} noWrap>
              {user?.firstName} {user?.lastName}
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8', fontSize: '0.7rem' }} noWrap>
              {user?.email}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
