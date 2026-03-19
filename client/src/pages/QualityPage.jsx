import React, { useState, useEffect } from 'react';
import { Box, Typography, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField, Tabs, Tab, Button, Dialog, DialogTitle, DialogContent, DialogActions, MenuItem, FormControl, InputLabel, Select } from '@mui/material';
import { Science, Add, Search, BugReport, CheckCircle, Warning } from '@mui/icons-material';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import KPICard from '../components/KPICard';
import api from '../services/api';

const COLORS = ['#00BFA6','#7C4DFF','#3B82F6','#F59E0B','#EF4444','#10B981'];
const formatMonth = (m) => { const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return months[parseInt(m.split('-')[1])-1]; };

export default function QualityPage() {
  const [tab, setTab] = useState(0);
  const [dashboard, setDashboard] = useState(null);
  const [tests, setTests] = useState([]);
  const [ncs, setNcs] = useState([]);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ testName: '', testType: 'finished_product', batchId: '', parameter: '', specification: '' });

  useEffect(() => {
    api.get('/quality/dashboard').then(r => setDashboard(r.data));
    api.get('/quality/tests?limit=100').then(r => setTests(r.data.tests));
    api.get('/quality/non-conformances').then(r => setNcs(r.data));
  }, []);

  const handleCreate = async () => {
    try {
      await api.post('/quality/tests', { ...form, testNumber: `QC-${Date.now()}` });
      setDialogOpen(false);
      api.get('/quality/tests?limit=100').then(r => setTests(r.data.tests));
    } catch (err) { alert(err.response?.data?.error || 'Error'); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" className="fade-in-up">Quality Control</Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>Test results, defect tracking, and compliance</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => setDialogOpen(true)}>New Test</Button>
      </Box>

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3, '& .Mui-selected': { color: '#00BFA6' }, '& .MuiTabs-indicator': { backgroundColor: '#00BFA6' } }}>
        <Tab label="Dashboard" /><Tab label="Tests" /><Tab label="Non-Conformances" />
      </Tabs>

      {tab === 0 && dashboard && (
        <Box>
          <Box className="dashboard-grid dashboard-grid-4" sx={{ mb: 4 }}>
            <KPICard title="Total Tests" value={dashboard.kpis.totalTests} icon={<Science />} color="#3B82F6" delay={1} />
            <KPICard title="Pass Rate" value={`${dashboard.kpis.passRate}%`} icon={<CheckCircle />} trend="up" color="#10B981" delay={1} />
            <KPICard title="Pending Tests" value={dashboard.kpis.pendingTests} icon={<Warning />} color="#F59E0B" delay={2} />
            <KPICard title="Open NCs" value={dashboard.kpis.openNCs} icon={<BugReport />} color="#EF4444" delay={2} />
          </Box>
          <Box className="dashboard-grid dashboard-grid-2">
            <Box className="chart-container">
              <Typography variant="h6" sx={{ mb: 2 }}>Defect Rate Trend</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dashboard.defectRateTrend?.map(d => ({ ...d, monthLabel: formatMonth(d.month) }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                  <XAxis dataKey="monthLabel" tick={{ fill: '#94A3B8' }} />
                  <YAxis tick={{ fill: '#94A3B8' }} />
                  <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', borderRadius: 8, border: '1px solid rgba(148,163,184,0.2)' }} />
                  <Line type="monotone" dataKey="defectRate" stroke="#EF4444" strokeWidth={3} dot={{ fill: '#EF4444', r: 5 }} name="Defect Rate %" />
                </LineChart>
              </ResponsiveContainer>
            </Box>
            <Box className="chart-container">
              <Typography variant="h6" sx={{ mb: 2 }}>Tests by Type</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={dashboard.typeDistribution} dataKey="count" nameKey="type" cx="50%" cy="50%" outerRadius={100} label>
                    {dashboard.typeDistribution?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip /><Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </Box>
      )}

      {tab === 1 && (
        <Box>
          <TextField size="small" placeholder="Search tests..." value={search} onChange={e => setSearch(e.target.value)} sx={{ mb: 2, maxWidth: 400 }} fullWidth InputProps={{ startAdornment: <Search sx={{ color: '#94A3B8', mr: 1 }} /> }} />
          <TableContainer component={Paper} sx={{ background: 'transparent', borderRadius: 3, border: '1px solid rgba(148,163,184,0.08)' }}>
            <Table>
              <TableHead><TableRow>
                <TableCell>Test #</TableCell><TableCell>Test Name</TableCell><TableCell>Type</TableCell>
                <TableCell>Batch</TableCell><TableCell>Status</TableCell><TableCell>Result</TableCell><TableCell>Tested By</TableCell>
              </TableRow></TableHead>
              <TableBody>
                {tests.filter(t => !search || t.testNumber.includes(search) || t.testName?.toLowerCase().includes(search.toLowerCase())).slice(0, 50).map(t => (
                  <TableRow key={t.id} hover sx={{ '&:hover': { background: 'rgba(0,191,166,0.04)' } }}>
                    <TableCell sx={{ fontWeight: 600, color: '#00BFA6' }}>{t.testNumber}</TableCell>
                    <TableCell>{t.testName}</TableCell>
                    <TableCell><Chip label={t.testType?.replace('_', ' ')} size="small" variant="outlined" /></TableCell>
                    <TableCell>{t.batch?.batchNumber || '—'}</TableCell>
                    <TableCell><Chip label={t.status} size="small" className={`status-${t.status}`} /></TableCell>
                    <TableCell>{t.result || '—'}</TableCell>
                    <TableCell>{t.testedBy || '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {tab === 2 && (
        <Box>
          <TableContainer component={Paper} sx={{ background: 'transparent', borderRadius: 3, border: '1px solid rgba(148,163,184,0.08)' }}>
            <Table>
              <TableHead><TableRow>
                <TableCell>NC #</TableCell><TableCell>Batch</TableCell><TableCell>Type</TableCell>
                <TableCell>Severity</TableCell><TableCell>Status</TableCell><TableCell>Description</TableCell>
              </TableRow></TableHead>
              <TableBody>
                {ncs.map(nc => (
                  <TableRow key={nc.id} hover>
                    <TableCell sx={{ color: '#EF4444', fontWeight: 600 }}>{nc.ncNumber}</TableCell>
                    <TableCell>{nc.batch?.batchNumber || '—'}</TableCell>
                    <TableCell><Chip label={nc.type} size="small" variant="outlined" /></TableCell>
                    <TableCell><Chip label={nc.severity} size="small" color={nc.severity === 'critical' ? 'error' : nc.severity === 'major' ? 'warning' : 'default'} /></TableCell>
                    <TableCell><Chip label={nc.status} size="small" className={`status-${nc.status}`} /></TableCell>
                    <TableCell sx={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nc.description}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { background: '#111827', borderRadius: 3 } }}>
        <DialogTitle>Record New QC Test</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          <TextField label="Test Name" value={form.testName} onChange={e => setForm({ ...form, testName: e.target.value })} fullWidth />
          <FormControl fullWidth><InputLabel>Test Type</InputLabel>
            <Select value={form.testType} onChange={e => setForm({ ...form, testType: e.target.value })} label="Test Type">
              {['raw_material','in_process','finished_product','stability','environmental'].map(t => <MenuItem key={t} value={t}>{t.replace('_', ' ')}</MenuItem>)}
            </Select>
          </FormControl>
          <TextField label="Parameter" value={form.parameter} onChange={e => setForm({ ...form, parameter: e.target.value })} fullWidth />
          <TextField label="Specification" value={form.specification} onChange={e => setForm({ ...form, specification: e.target.value })} fullWidth />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>Submit Test</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
