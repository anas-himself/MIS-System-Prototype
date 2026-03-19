import React, { useState, useEffect } from 'react';
import { Box, Typography, Tabs, Tab } from '@mui/material';
import { AccountBalance, TrendingUp, TrendingDown, Payments } from '@mui/icons-material';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import KPICard from '../components/KPICard';
import api from '../services/api';

const COLORS = ['#00BFA6','#7C4DFF','#3B82F6','#F59E0B','#EF4444','#10B981','#EC4899'];
const formatCurrency = (v) => v >= 10000000 ? `₹${(v/10000000).toFixed(1)}Cr` : v >= 100000 ? `₹${(v/100000).toFixed(1)}L` : `₹${v?.toLocaleString()}`;
const formatMonth = (m) => { const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return months[parseInt(m.split('-')[1])-1]; };

export default function FinancePage() {
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    api.get('/finance/dashboard').then(r => setDashboard(r.data));
  }, []);

  if (!dashboard) return <Typography>Loading...</Typography>;

  return (
    <Box>
      <Typography variant="h4" className="fade-in-up" sx={{ mb: 0.5 }}>Finance</Typography>
      <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3 }}>Revenue, expenses, and profitability analysis</Typography>

      <Box className="dashboard-grid dashboard-grid-4" sx={{ mb: 4 }}>
        <KPICard title="Total Revenue" value={formatCurrency(dashboard.kpis.totalRevenue)} icon={<TrendingUp />} trend="up" color="#00BFA6" delay={1} />
        <KPICard title="Total Expenses" value={formatCurrency(dashboard.kpis.totalExpenses)} icon={<TrendingDown />} color="#EF4444" delay={1} />
        <KPICard title="Net Profit" value={formatCurrency(dashboard.kpis.netProfit)} icon={<AccountBalance />} trend={dashboard.kpis.netProfit > 0 ? 'up' : 'down'} trendValue={`${dashboard.kpis.profitMargin}%`} color="#7C4DFF" delay={2} />
        <KPICard title="Outstanding" value={formatCurrency(dashboard.kpis.outstandingRevenue)} icon={<Payments />} color="#F59E0B" delay={2} />
      </Box>

      <Box className="dashboard-grid dashboard-grid-2">
        <Box className="chart-container">
          <Typography variant="h6" sx={{ mb: 2 }}>Revenue vs Expenses vs Profit</Typography>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={dashboard.financeTrend?.map(d => ({ ...d, monthLabel: formatMonth(d.month) }))}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#00BFA6" stopOpacity={0.3}/><stop offset="95%" stopColor="#00BFA6" stopOpacity={0}/></linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/><stop offset="95%" stopColor="#EF4444" stopOpacity={0}/></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)"/>
              <XAxis dataKey="monthLabel" tick={{ fill: '#94A3B8' }}/><YAxis tick={{ fill: '#94A3B8' }} tickFormatter={formatCurrency}/>
              <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', borderRadius: 8, border: '1px solid rgba(148,163,184,0.2)' }}/>
              <Area type="monotone" dataKey="revenue" stroke="#00BFA6" fill="url(#revGrad)" strokeWidth={2} name="Revenue"/>
              <Area type="monotone" dataKey="expenses" stroke="#EF4444" fill="url(#expGrad)" strokeWidth={2} name="Expenses"/>
              <Legend />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
        <Box className="chart-container">
          <Typography variant="h6" sx={{ mb: 2 }}>Expenses by Category</Typography>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie data={dashboard.expensesByCategory} dataKey="amount" nameKey="category" cx="50%" cy="50%" outerRadius={120} label={({ category, amount }) => `${category}: ${formatCurrency(amount)}`}>
                {dashboard.expensesByCategory?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </Box>
      </Box>
    </Box>
  );
}
