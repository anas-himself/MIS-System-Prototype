import React, { useState, useEffect } from 'react';
import { Box, Typography, Grid } from '@mui/material';
import { TrendingUp, Factory, Science, ShoppingCart, People, AccountBalance, Assessment, CheckCircle } from '@mui/icons-material';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import KPICard from '../components/KPICard';
import api from '../services/api';

const COLORS = ['#00BFA6', '#7C4DFF', '#3B82F6', '#F59E0B', '#EF4444', '#10B981', '#EC4899', '#8B5CF6'];

const formatCurrency = (v) => v >= 10000000 ? `₹${(v / 10000000).toFixed(1)}Cr` : v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${v?.toLocaleString()}`;
const formatMonth = (m) => { const [y, mo] = m.split('-'); const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return `${months[parseInt(mo)-1]} ${y.slice(2)}`; };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <Box sx={{ background: 'rgba(17,24,39,0.95)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 2, p: 1.5 }}>
      <Typography variant="caption" sx={{ color: '#94A3B8' }}>{label}</Typography>
      {payload.map((p, i) => (
        <Typography key={i} variant="body2" sx={{ color: p.color, fontWeight: 600 }}>
          {p.name}: {typeof p.value === 'number' && p.value > 1000 ? formatCurrency(p.value) : p.value}
        </Typography>
      ))}
    </Box>
  );
};

export default function ExecutiveDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/executive').then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', pt: 10 }}><Typography>Loading dashboard...</Typography></Box>;
  if (!data) return <Typography color="error">Failed to load dashboard</Typography>;

  const { kpis, revenueTrend } = data;

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ mb: 0.5 }} className="fade-in-up">Executive Dashboard</Typography>
        <Typography variant="body2" sx={{ color: '#94A3B8' }}>Company-wide performance overview — Last 6 months</Typography>
      </Box>

      {/* KPI Cards */}
      <Box className="dashboard-grid dashboard-grid-4" sx={{ mb: 4 }}>
        <KPICard title="Total Revenue" value={formatCurrency(kpis.totalRevenue)} icon={<TrendingUp />} trend="up" trendValue="+12.5%" subtitle="vs last period" color="#00BFA6" delay={1} />
        <KPICard title="Net Profit" value={formatCurrency(kpis.netProfit)} icon={<AccountBalance />} trend={kpis.netProfit > 0 ? 'up' : 'down'} trendValue={`${kpis.profitMargin}%`} subtitle="profit margin" color="#7C4DFF" delay={1} />
        <KPICard title="Batch Completion" value={`${kpis.batchCompletion}%`} icon={<Factory />} trend="up" trendValue="+3.2%" subtitle="completion rate" color="#3B82F6" delay={2} />
        <KPICard title="Quality Pass Rate" value={`${kpis.qualityPassRate}%`} icon={<Science />} trend="up" trendValue="+1.5%" subtitle="across all tests" color="#10B981" delay={2} />
        <KPICard title="Order Fulfillment" value={`${kpis.orderFulfillment}%`} icon={<ShoppingCart />} trend="up" trendValue="+2.1%" subtitle="on-time delivery" color="#F59E0B" delay={3} />
        <KPICard title="OEE Score" value={`${kpis.avgOEE}%`} icon={<Assessment />} trend="up" trendValue="+4.8%" subtitle="equipment efficiency" color="#EC4899" delay={3} />
        <KPICard title="Headcount" value={kpis.headcount} icon={<People />} subtitle="active employees" color="#8B5CF6" delay={3} />
        <KPICard title="Total Orders" value={kpis.totalOrders} icon={<CheckCircle />} subtitle="in 6 months" color="#06B6D4" delay={3} />
      </Box>

      {/* Charts */}
      <Box className="dashboard-grid dashboard-grid-2">
        {/* Revenue Trend */}
        <Box className="chart-container fade-in-up-delay-2">
          <Typography variant="h6" sx={{ mb: 3 }}>Revenue vs Expenses Trend</Typography>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={revenueTrend?.map(r => ({ ...r, monthLabel: formatMonth(r.month) }))}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00BFA6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00BFA6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
              <XAxis dataKey="monthLabel" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickFormatter={(v) => formatCurrency(v)} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#00BFA6" fill="url(#colorRevenue)" strokeWidth={2} name="Revenue" />
              <Area type="monotone" dataKey="expenses" stroke="#EF4444" fill="url(#colorExpenses)" strokeWidth={2} name="Expenses" />
            </AreaChart>
          </ResponsiveContainer>
        </Box>

        {/* Profit Trend */}
        <Box className="chart-container fade-in-up-delay-3">
          <Typography variant="h6" sx={{ mb: 3 }}>Monthly Profit</Typography>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={revenueTrend?.map(r => ({ ...r, monthLabel: formatMonth(r.month) }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
              <XAxis dataKey="monthLabel" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickFormatter={(v) => formatCurrency(v)} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="profit" name="Profit" radius={[6, 6, 0, 0]}>
                {revenueTrend?.map((entry, i) => (
                  <Cell key={i} fill={entry.profit >= 0 ? '#10B981' : '#EF4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Box>
    </Box>
  );
}
