import React, { useState, useEffect } from 'react';
import { Box, Typography, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Tabs, Tab, TextField } from '@mui/material';
import { ShoppingCart, TrendingUp, LocalShipping, Search } from '@mui/icons-material';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import KPICard from '../components/KPICard';
import api from '../services/api';

const COLORS = ['#00BFA6','#7C4DFF','#3B82F6','#F59E0B','#EF4444','#10B981'];
const formatCurrency = (v) => v >= 10000000 ? `₹${(v/10000000).toFixed(1)}Cr` : v >= 100000 ? `₹${(v/100000).toFixed(1)}L` : `₹${v?.toLocaleString()}`;
const formatMonth = (m) => { const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return months[parseInt(m.split('-')[1])-1]; };

export default function SalesPage() {
  const [tab, setTab] = useState(0);
  const [dashboard, setDashboard] = useState(null);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/sales/dashboard').then(r => setDashboard(r.data));
    api.get('/sales/orders?limit=100').then(r => setOrders(r.data.orders));
  }, []);

  return (
    <Box>
      <Typography variant="h4" className="fade-in-up" sx={{ mb: 0.5 }}>Sales & Distribution</Typography>
      <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3 }}>Orders, customers, and revenue analytics</Typography>

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3, '& .Mui-selected': { color: '#00BFA6' }, '& .MuiTabs-indicator': { backgroundColor: '#00BFA6' } }}>
        <Tab label="Dashboard" /><Tab label="Orders" /><Tab label="Customers" />
      </Tabs>

      {tab === 0 && dashboard && (
        <Box>
          <Box className="dashboard-grid dashboard-grid-4" sx={{ mb: 4 }}>
            <KPICard title="Total Revenue" value={formatCurrency(dashboard.kpis.totalRevenue)} icon={<TrendingUp />} trend="up" trendValue="+15.2%" color="#00BFA6" delay={1} />
            <KPICard title="Total Orders" value={dashboard.kpis.totalOrders} icon={<ShoppingCart />} color="#3B82F6" delay={1} />
            <KPICard title="Fulfillment Rate" value={`${dashboard.kpis.fulfillmentRate}%`} icon={<LocalShipping />} trend="up" color="#10B981" delay={2} />
            <KPICard title="Avg Order Value" value={formatCurrency(dashboard.kpis.avgOrderValue)} icon={<TrendingUp />} color="#7C4DFF" delay={2} />
          </Box>
          <Box className="dashboard-grid dashboard-grid-2">
            <Box className="chart-container">
              <Typography variant="h6" sx={{ mb: 2 }}>Monthly Sales Trend</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={dashboard.salesTrend?.map(d => ({ ...d, monthLabel: formatMonth(d.month) }))}>
                  <defs><linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#00BFA6" stopOpacity={0.3}/><stop offset="95%" stopColor="#00BFA6" stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)"/>
                  <XAxis dataKey="monthLabel" tick={{ fill: '#94A3B8' }}/><YAxis tick={{ fill: '#94A3B8' }} tickFormatter={formatCurrency}/>
                  <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', borderRadius: 8, border: '1px solid rgba(148,163,184,0.2)' }}/>
                  <Area type="monotone" dataKey="revenue" stroke="#00BFA6" fill="url(#salesGrad)" strokeWidth={2} name="Revenue"/>
                </AreaChart>
              </ResponsiveContainer>
            </Box>
            <Box className="chart-container">
              <Typography variant="h6" sx={{ mb: 2 }}>Top Customers</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dashboard.topCustomers?.slice(0, 8)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)"/>
                  <XAxis type="number" tick={{ fill: '#94A3B8' }} tickFormatter={formatCurrency}/>
                  <YAxis type="category" dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} width={120}/>
                  <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', borderRadius: 8, border: '1px solid rgba(148,163,184,0.2)' }}/>
                  <Bar dataKey="revenue" fill="#7C4DFF" radius={[0,4,4,0]} name="Revenue"/>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
          {dashboard.salesByRegion?.length > 0 && (
            <Box className="chart-container" sx={{ mt: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>Sales by Region</Typography>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={dashboard.salesByRegion}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)"/>
                  <XAxis dataKey="region" tick={{ fill: '#94A3B8', fontSize: 11 }}/><YAxis tick={{ fill: '#94A3B8' }} tickFormatter={formatCurrency}/>
                  <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', borderRadius: 8, border: '1px solid rgba(148,163,184,0.2)' }}/>
                  <Bar dataKey="revenue" name="Revenue" radius={[4,4,0,0]}>
                    {dashboard.salesByRegion?.map((_, i) => <>{React.createElement('rect', { key: i, fill: COLORS[i % COLORS.length] })}</>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          )}
        </Box>
      )}

      {tab === 1 && (
        <Box>
          <TextField size="small" placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)} sx={{ mb: 2, maxWidth: 400 }} fullWidth InputProps={{ startAdornment: <Search sx={{ color: '#94A3B8', mr: 1 }}/> }}/>
          <TableContainer component={Paper} sx={{ background: 'transparent', borderRadius: 3, border: '1px solid rgba(148,163,184,0.08)' }}>
            <Table>
              <TableHead><TableRow>
                <TableCell>Order #</TableCell><TableCell>Customer</TableCell><TableCell>Region</TableCell>
                <TableCell>Status</TableCell><TableCell>Amount</TableCell><TableCell>Payment</TableCell><TableCell>Date</TableCell>
              </TableRow></TableHead>
              <TableBody>
                {orders.filter(o => !search || o.orderNumber.includes(search)).slice(0, 50).map(o => (
                  <TableRow key={o.id} hover sx={{ '&:hover': { background: 'rgba(0,191,166,0.04)' } }}>
                    <TableCell sx={{ color: '#00BFA6', fontWeight: 600 }}>{o.orderNumber}</TableCell>
                    <TableCell>{o.customer?.name}</TableCell>
                    <TableCell>{o.customer?.region}</TableCell>
                    <TableCell><Chip label={o.status} size="small" className={`status-${o.status}`}/></TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>₹{o.netAmount?.toLocaleString()}</TableCell>
                    <TableCell><Chip label={o.paymentStatus} size="small" className={`status-${o.paymentStatus}`}/></TableCell>
                    <TableCell>{new Date(o.orderDate).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {tab === 2 && dashboard && (
        <Box className="dashboard-grid dashboard-grid-3">
          {dashboard.topCustomers?.map((c, i) => (
            <Box key={i} className="glass-card">
              <Typography variant="h6" sx={{ mb: 1 }}>{c.name}</Typography>
              <Typography variant="h5" sx={{ color: '#00BFA6', fontWeight: 700 }}>{formatCurrency(c.revenue)}</Typography>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>Total Revenue</Typography>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
