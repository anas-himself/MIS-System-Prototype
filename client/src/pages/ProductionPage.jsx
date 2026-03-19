import React, { useState, useEffect } from 'react';
import { Box, Typography, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField, MenuItem, Button, Dialog, DialogTitle, DialogContent, DialogActions, Select, FormControl, InputLabel, IconButton, Tabs, Tab } from '@mui/material';
import { Factory, Add, Search, Speed, TrendingUp } from '@mui/icons-material';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import KPICard from '../components/KPICard';
import api from '../services/api';

const COLORS = ['#00BFA6','#7C4DFF','#3B82F6','#F59E0B','#EF4444','#10B981','#EC4899'];
const formatMonth = (m) => { const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; const [y, mo] = m.split('-'); return `${months[parseInt(mo)-1]}`; };

export default function ProductionPage() {
  const [tab, setTab] = useState(0);
  const [dashboard, setDashboard] = useState(null);
  const [batches, setBatches] = useState([]);
  const [lines, setLines] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ productName: '', productCode: '', productionLineId: '', plannedQuantity: '', plannedStartDate: '', plannedEndDate: '', priority: 'medium' });

  useEffect(() => {
    api.get('/production/dashboard').then(r => setDashboard(r.data));
    api.get('/production/batches?limit=100').then(r => setBatches(r.data.batches));
    api.get('/production/lines').then(r => setLines(r.data));
  }, []);

  const handleCreate = async () => {
    try {
      await api.post('/production/batches', { ...form, batchNumber: `B${Date.now()}`, plannedQuantity: parseInt(form.plannedQuantity), productionLineId: parseInt(form.productionLineId) });
      setDialogOpen(false);
      api.get('/production/batches?limit=100').then(r => setBatches(r.data.batches));
    } catch (err) { alert(err.response?.data?.error || 'Error creating batch'); }
  };

  const filtered = batches.filter(b => {
    if (statusFilter && b.status !== statusFilter) return false;
    if (search && !b.batchNumber.toLowerCase().includes(search.toLowerCase()) && !b.productName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const statusColor = (s) => ({ completed: 'success', 'in-progress': 'info', 'on-hold': 'error', planned: 'warning', rejected: 'error' }[s] || 'default');

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" className="fade-in-up">Production Management</Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>Monitor batches, lines, and production metrics</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => setDialogOpen(true)}>New Batch</Button>
      </Box>

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3, '& .MuiTab-root': { color: '#94A3B8' }, '& .Mui-selected': { color: '#00BFA6' }, '& .MuiTabs-indicator': { backgroundColor: '#00BFA6' } }}>
        <Tab label="Dashboard" /><Tab label="Batches" /><Tab label="Production Lines" />
      </Tabs>

      {tab === 0 && dashboard && (
        <Box>
          <Box className="dashboard-grid dashboard-grid-4" sx={{ mb: 4 }}>
            <KPICard title="Total Batches" value={dashboard.kpis.totalBatches} icon={<Factory />} color="#00BFA6" delay={1} />
            <KPICard title="Completion Rate" value={`${dashboard.kpis.completionRate}%`} icon={<TrendingUp />} trend="up" color="#3B82F6" delay={1} />
            <KPICard title="In Progress" value={dashboard.kpis.inProgressBatches} icon={<Speed />} color="#F59E0B" delay={2} />
            <KPICard title="Avg Yield" value={`${dashboard.kpis.avgYield}%`} icon={<TrendingUp />} trend="up" color="#10B981" delay={2} />
          </Box>
          <Box className="dashboard-grid dashboard-grid-2">
            <Box className="chart-container">
              <Typography variant="h6" sx={{ mb: 2 }}>Monthly Production Volume</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dashboard.monthlyProduction?.map(d => ({ ...d, monthLabel: formatMonth(d.month) }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                  <XAxis dataKey="monthLabel" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 8 }} />
                  <Bar dataKey="planned" name="Planned" fill="#3B82F6" radius={[4,4,0,0]} />
                  <Bar dataKey="actual" name="Actual" fill="#00BFA6" radius={[4,4,0,0]} />
                  <Legend />
                </BarChart>
              </ResponsiveContainer>
            </Box>
            <Box className="chart-container">
              <Typography variant="h6" sx={{ mb: 2 }}>Downtime by Reason</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={dashboard.downtimeChart} dataKey="minutes" nameKey="reason" cx="50%" cy="50%" outerRadius={100} label={({ reason, minutes }) => `${reason}: ${minutes}m`}>
                    {dashboard.downtimeChart?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </Box>
      )}

      {tab === 1 && (
        <Box>
          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
            <TextField size="small" placeholder="Search batches..." value={search} onChange={e => setSearch(e.target.value)} InputProps={{ startAdornment: <Search sx={{ color: '#94A3B8', mr: 1 }} /> }} sx={{ flex: 1, maxWidth: 400 }} />
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Status</InputLabel>
              <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} label="Status">
                <MenuItem value="">All</MenuItem>
                {['planned','in-progress','completed','on-hold','rejected'].map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
          <TableContainer component={Paper} sx={{ background: 'transparent', borderRadius: 3, border: '1px solid rgba(148,163,184,0.08)' }}>
            <Table>
              <TableHead><TableRow>
                <TableCell>Batch #</TableCell><TableCell>Product</TableCell><TableCell>Line</TableCell>
                <TableCell>Status</TableCell><TableCell>Planned Qty</TableCell><TableCell>Actual Qty</TableCell>
                <TableCell>Yield</TableCell><TableCell>Priority</TableCell>
              </TableRow></TableHead>
              <TableBody>
                {filtered.slice(0, 50).map(b => (
                  <TableRow key={b.id} hover sx={{ '&:hover': { background: 'rgba(0,191,166,0.04)' } }}>
                    <TableCell sx={{ fontWeight: 600, color: '#00BFA6' }}>{b.batchNumber}</TableCell>
                    <TableCell>{b.productName}</TableCell>
                    <TableCell>{b.productionLine?.name || '—'}</TableCell>
                    <TableCell><Chip label={b.status} size="small" className={`status-${b.status}`} /></TableCell>
                    <TableCell>{b.plannedQuantity?.toLocaleString()}</TableCell>
                    <TableCell>{b.actualQuantity?.toLocaleString()}</TableCell>
                    <TableCell>{b.yield ? `${b.yield}%` : '—'}</TableCell>
                    <TableCell><Chip label={b.priority} size="small" variant="outlined" color={b.priority === 'critical' ? 'error' : b.priority === 'high' ? 'warning' : 'default'} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {tab === 2 && (
        <Box className="dashboard-grid dashboard-grid-3">
          {lines.map(l => (
            <Box key={l.id} className="glass-card">
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6">{l.name}</Typography>
                <Chip label={l.status} size="small" className={`status-${l.status}`} />
              </Box>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>Code: {l.code}</Typography>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>Type: {l.type}</Typography>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>Capacity: {l.capacity?.toLocaleString()} units/hr</Typography>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>Location: {l.location}</Typography>
            </Box>
          ))}
        </Box>
      )}

      {/* New Batch Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { background: '#111827', borderRadius: 3 } }}>
        <DialogTitle>Start New Batch</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          <TextField label="Product Name" value={form.productName} onChange={e => setForm({ ...form, productName: e.target.value })} fullWidth />
          <TextField label="Product Code" value={form.productCode} onChange={e => setForm({ ...form, productCode: e.target.value })} fullWidth />
          <FormControl fullWidth><InputLabel>Production Line</InputLabel>
            <Select value={form.productionLineId} onChange={e => setForm({ ...form, productionLineId: e.target.value })} label="Production Line">
              {lines.map(l => <MenuItem key={l.id} value={l.id}>{l.name}</MenuItem>)}
            </Select>
          </FormControl>
          <TextField label="Planned Quantity" type="number" value={form.plannedQuantity} onChange={e => setForm({ ...form, plannedQuantity: e.target.value })} fullWidth />
          <TextField label="Planned Start Date" type="date" value={form.plannedStartDate} onChange={e => setForm({ ...form, plannedStartDate: e.target.value })} InputLabelProps={{ shrink: true }} fullWidth />
          <TextField label="Planned End Date" type="date" value={form.plannedEndDate} onChange={e => setForm({ ...form, plannedEndDate: e.target.value })} InputLabelProps={{ shrink: true }} fullWidth />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>Create Batch</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
