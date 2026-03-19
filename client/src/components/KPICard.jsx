import React from 'react';
import { Box, Typography } from '@mui/material';
import { TrendingUp, TrendingDown, Remove } from '@mui/icons-material';

export default function KPICard({ title, value, subtitle, icon, trend, trendValue, color = '#00BFA6', delay = 0 }) {
  const trendIcon = trend === 'up' ? <TrendingUp sx={{ fontSize: 16 }} /> : trend === 'down' ? <TrendingDown sx={{ fontSize: 16 }} /> : <Remove sx={{ fontSize: 16 }} />;
  const trendColor = trend === 'up' ? '#10B981' : trend === 'down' ? '#EF4444' : '#94A3B8';

  return (
    <Box className={`kpi-card fade-in-up-delay-${delay}`} sx={{
      background: 'linear-gradient(145deg, rgba(17,24,39,0.9) 0%, rgba(17,24,39,0.6) 100%)',
      backdropFilter: 'blur(20px)', borderRadius: 3, p: 3,
      border: '1px solid rgba(148,163,184,0.08)',
      transition: 'all 0.3s ease', position: 'relative', overflow: 'hidden',
      '&:hover': { border: `1px solid ${color}33`, transform: 'translateY(-3px)', boxShadow: `0 8px 32px ${color}15` },
    }}>
      {/* Top gradient line */}
      <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${color}, ${color}66)` }} />
      
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Box>
          <Typography variant="body2" sx={{ color: '#94A3B8', fontSize: '0.75rem', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', mb: 0.5 }}>
            {title}
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#F1F5F9', lineHeight: 1.2 }}>
            {value}
          </Typography>
        </Box>
        <Box sx={{
          width: 48, height: 48, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: `${color}15`, color: color,
        }}>
          {icon}
        </Box>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {trendValue && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, color: trendColor, fontSize: '0.8rem', fontWeight: 600 }}>
            {trendIcon} {trendValue}
          </Box>
        )}
        {subtitle && (
          <Typography variant="caption" sx={{ color: '#94A3B8', ml: trendValue ? 0.5 : 0 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
