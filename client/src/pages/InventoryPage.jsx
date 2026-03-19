import React, { useState, useEffect } from 'react';
import { Box, Typography, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Tabs, Tab, Alert } from '@mui/material';
import { Inventory2, Warning, TrendingDown, LocalShipping } from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import KPICard from '../components/KPICard';
import api from '../services/api';

const COLORS = ['#00BFA6','#7C4DFF','#3B82F6','#F59E0B','#EF4444','#10B981'];
const formatCurrency = (v) => v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${v?.toLocaleString()}`;
const formatMonth = (m) => { const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return months[parseInt(m.split('-')[1])-1]; };

export default function InventoryPage() {
  const [tab, setTab] = useState(0);
  const [dashboard, setDashboard] = useState(null);
  const [rawMaterials, setRM] = useState([]);
  const [finishedGoods, setFG] = useState([]);

  useEffect(() => {
    api.get('/inventory/dashboard').then(r => setDashboard(r.data));
    api.get('/inventory/raw-materials').then(r => setRM(r.data));
    api.get('/inventory/finished-goods').then(r => setFG(r.data));
  }, []);

  return (
    <Box>
      <Typography variant="h4" className="fade-in-up" sx={{ mb: 0.5 }}>Inventory Management</Typography>
      <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3 }}>Stock levels, movements, and alerts</Typography>

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3, '& .Mui-selected': { color: '#00BFA6' }, '& .MuiTabs-indicator': { backgroundColor: '#00BFA6' } }}>
        <Tab label="Dashboard" /><Tab label="Raw Materials" /><Tab label="Finished Goods" />
      </Tabs>

      {tab === 0 && dashboard && (
        <Box>
          <Box className="dashboard-grid dashboard-grid-4" sx={{ mb: 4 }}>
            <KPICard title="Total Stock Value" value={formatCurrency(dashboard.kpis.totalStockValue)} icon={<Inventory2 />} color="#00BFA6" delay={1} />
            <KPICard title="Low Stock Alerts" value={dashboard.kpis.lowStockAlerts} icon={<Warning />} color="#EF4444" delay={1} />
            <KPICard title="Expiring Items" value={dashboard.kpis.expiringItems} icon={<TrendingDown />} color="#F59E0B" delay={2} />
            <KPICard title="Raw Materials" value={dashboard.kpis.totalRawMaterials} icon={<LocalShipping />} color="#7C4DFF" delay={2} />
          </Box>

          {dashboard.kpis.lowStockAlerts > 0 && (
            <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
              {dashboard.kpis.lowStockAlerts} items are below reorder level! Check low stock alerts below.
            </Alert>
          )}

          <Box className="dashboard-grid dashboard-grid-2" sx={{ mb: 4 }}>
            <Box className="chart-container">
              <Typography variant="h6" sx={{ mb: 2 }}>Stock Value by Category</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={dashboard.stockByCategory} dataKey="value" nameKey="category" cx="50%" cy="50%" outerRadius={100} label={({ category, value }) => `${category}: ${formatCurrency(value)}`}>
                    {dashboard.stockByCategory?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip /><Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
            <Box className="chart-container">
              <Typography variant="h6" sx={{ mb: 2 }}>Monthly Stock Movements</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dashboard.movementTrend?.map(d => ({ ...d, monthLabel: formatMonth(d.month) }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                  <XAxis dataKey="monthLabel" tick={{ fill: '#94A3B8' }} />
                  <YAxis tick={{ fill: '#94A3B8' }} />
                  <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', borderRadius: 8, border: '1px solid rgba(148,163,184,0.2)' }} />
                  <Bar dataKey="inward" name="Inward" fill="#10B981" radius={[4,4,0,0]} />
                  <Bar dataKey="outward" name="Outward" fill="#EF4444" radius={[4,4,0,0]} />
                  <Legend />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>

          {dashboard.lowStockRM?.length > 0 && (
            <Box className="chart-container" sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ mb: 2, color: '#EF4444' }}>⚠ Low Stock Items</Typography>
              <TableContainer><Table size="small">
                <TableHead><TableRow>
                  <TableCell>Name</TableCell><TableCell>Code</TableCell><TableCell>Current</TableCell><TableCell>Reorder Level</TableCell>
                </TableRow></TableHead>
                <TableBody>
                  {[...dashboard.lowStockRM, ...dashboard.lowStockFG].map((item, i) => (
                    <TableRow key={i}>
                      <TableCell>{item.name}</TableCell><TableCell>{item.code}</TableCell>
                      <TableCell sx={{ color: '#EF4444', fontWeight: 600 }}>{item.current}</TableCell>
                      <TableCell>{item.reorder}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table></TableContainer>
            </Box>
          )}
        </Box>
      )}

      {tab === 1 && (
        <TableContainer component={Paper} sx={{ background: 'transparent', borderRadius: 3, border: '1px solid rgba(148,163,184,0.08)' }}>
          <Table>
            <TableHead><TableRow>
              <TableCell>Code</TableCell><TableCell>Name</TableCell><TableCell>Category</TableCell>
              <TableCell>Stock</TableCell><TableCell>Reorder</TableCell><TableCell>Unit Price</TableCell><TableCell>Supplier</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {rawMaterials.map(r => (
                <TableRow key={r.id} hover>
                  <TableCell sx={{ color: '#00BFA6', fontWeight: 600 }}>{r.code}</TableCell>
                  <TableCell>{r.name}</TableCell>
                  <TableCell><Chip label={r.category} size="small" variant="outlined" /></TableCell>
                  <TableCell sx={{ color: r.currentStock <= r.reorderLevel ? '#EF4444' : '#F1F5F9', fontWeight: 600 }}>{r.currentStock?.toFixed(0)} {r.unit}</TableCell>
                  <TableCell>{r.reorderLevel}</TableCell>
                  <TableCell>₹{r.unitPrice?.toLocaleString()}</TableCell>
                  <TableCell>{r.supplier}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {tab === 2 && (
        <TableContainer component={Paper} sx={{ background: 'transparent', borderRadius: 3, border: '1px solid rgba(148,163,184,0.08)' }}>
          <Table>
            <TableHead><TableRow>
              <TableCell>Code</TableCell><TableCell>Name</TableCell><TableCell>Category</TableCell>
              <TableCell>Stock</TableCell><TableCell>Selling Price</TableCell><TableCell>Shelf Life</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {finishedGoods.map(f => (
                <TableRow key={f.id} hover>
                  <TableCell sx={{ color: '#00BFA6', fontWeight: 600 }}>{f.code}</TableCell>
                  <TableCell>{f.name}</TableCell>
                  <TableCell><Chip label={f.category} size="small" variant="outlined" /></TableCell>
                  <TableCell sx={{ color: f.currentStock <= f.reorderLevel ? '#EF4444' : '#F1F5F9', fontWeight: 600 }}>{f.currentStock?.toLocaleString()}</TableCell>
                  <TableCell>₹{f.sellingPrice?.toLocaleString()}</TableCell>
                  <TableCell>{f.shelfLife} months</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
