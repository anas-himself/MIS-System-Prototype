import React, { useState, useEffect } from 'react';
import { Box, Typography, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Tabs, Tab } from '@mui/material';
import { People, EventBusy, PersonAdd, CheckCircle } from '@mui/icons-material';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import KPICard from '../components/KPICard';
import api from '../services/api';

const COLORS = ['#00BFA6','#7C4DFF','#3B82F6','#F59E0B','#EF4444','#10B981','#EC4899','#06B6D4','#8B5CF6'];
const formatMonth = (m) => { const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return months[parseInt(m.split('-')[1])-1]; };

export default function HRPage() {
  const [tab, setTab] = useState(0);
  const [dashboard, setDashboard] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [leaves, setLeaves] = useState([]);

  useEffect(() => {
    api.get('/hr/dashboard').then(r => setDashboard(r.data));
    api.get('/hr/employees').then(r => setEmployees(r.data));
    api.get('/hr/leave-requests').then(r => setLeaves(r.data));
  }, []);

  return (
    <Box>
      <Typography variant="h4" className="fade-in-up" sx={{ mb: 0.5 }}>Human Resources</Typography>
      <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3 }}>Employee management, attendance, and leaves</Typography>

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3, '& .Mui-selected': { color: '#00BFA6' }, '& .MuiTabs-indicator': { backgroundColor: '#00BFA6' } }}>
        <Tab label="Dashboard" /><Tab label="Employees" /><Tab label="Leave Requests" />
      </Tabs>

      {tab === 0 && dashboard && (
        <Box>
          <Box className="dashboard-grid dashboard-grid-4" sx={{ mb: 4 }}>
            <KPICard title="Total Employees" value={dashboard.kpis.totalEmployees} icon={<People />} color="#3B82F6" delay={1} />
            <KPICard title="Avg Attendance" value={`${dashboard.kpis.avgAttendance}%`} icon={<CheckCircle />} trend="up" color="#10B981" delay={1} />
            <KPICard title="Pending Leaves" value={dashboard.kpis.pendingLeaves} icon={<EventBusy />} color="#F59E0B" delay={2} />
            <KPICard title="New Hires (6M)" value={dashboard.kpis.newHires} icon={<PersonAdd />} color="#7C4DFF" delay={2} />
          </Box>
          <Box className="dashboard-grid dashboard-grid-2">
            <Box className="chart-container">
              <Typography variant="h6" sx={{ mb: 2 }}>Department Distribution</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={dashboard.departmentDistribution} dataKey="count" nameKey="department" cx="50%" cy="50%" outerRadius={100} label>
                    {dashboard.departmentDistribution?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip /><Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
            <Box className="chart-container">
              <Typography variant="h6" sx={{ mb: 2 }}>Absenteeism Trend</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dashboard.absenteeismTrend?.map(d => ({ ...d, monthLabel: formatMonth(d.month) }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                  <XAxis dataKey="monthLabel" tick={{ fill: '#94A3B8' }} />
                  <YAxis tick={{ fill: '#94A3B8' }} />
                  <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', borderRadius: 8, border: '1px solid rgba(148,163,184,0.2)' }} />
                  <Line type="monotone" dataKey="absenteeismRate" stroke="#EF4444" strokeWidth={3} name="Absenteeism %" dot={{ fill: '#EF4444', r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </Box>
      )}

      {tab === 1 && (
        <TableContainer component={Paper} sx={{ background: 'transparent', borderRadius: 3, border: '1px solid rgba(148,163,184,0.08)' }}>
          <Table>
            <TableHead><TableRow>
              <TableCell>ID</TableCell><TableCell>Name</TableCell><TableCell>Department</TableCell>
              <TableCell>Designation</TableCell><TableCell>Status</TableCell><TableCell>Join Date</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {employees.map(e => (
                <TableRow key={e.id} hover>
                  <TableCell sx={{ color: '#00BFA6', fontWeight: 600 }}>{e.employeeId}</TableCell>
                  <TableCell>{e.firstName} {e.lastName}</TableCell>
                  <TableCell><Chip label={e.department} size="small" variant="outlined" /></TableCell>
                  <TableCell>{e.designation}</TableCell>
                  <TableCell><Chip label={e.status} size="small" className={`status-${e.status}`} /></TableCell>
                  <TableCell>{new Date(e.joinDate).toLocaleDateString()}</TableCell>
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
              <TableCell>Employee</TableCell><TableCell>Type</TableCell><TableCell>Start</TableCell>
              <TableCell>End</TableCell><TableCell>Days</TableCell><TableCell>Status</TableCell><TableCell>Reason</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {leaves.map(l => (
                <TableRow key={l.id} hover>
                  <TableCell>{l.employee ? `${l.employee.firstName} ${l.employee.lastName}` : '—'}</TableCell>
                  <TableCell><Chip label={l.leaveType} size="small" variant="outlined" /></TableCell>
                  <TableCell>{l.startDate}</TableCell>
                  <TableCell>{l.endDate}</TableCell>
                  <TableCell>{l.days}</TableCell>
                  <TableCell><Chip label={l.status} size="small" className={`status-${l.status}`} /></TableCell>
                  <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.reason}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
