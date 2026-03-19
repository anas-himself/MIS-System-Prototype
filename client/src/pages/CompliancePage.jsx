import React, { useState, useEffect } from 'react';
import { Box, Typography, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Tabs, Tab } from '@mui/material';
import { Security, Description, ChangeCircle, History } from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import KPICard from '../components/KPICard';
import api from '../services/api';

const COLORS = ['#00BFA6','#7C4DFF','#3B82F6','#F59E0B','#EF4444','#10B981','#EC4899','#06B6D4','#8B5CF6'];

export default function CompliancePage() {
  const [tab, setTab] = useState(0);
  const [dashboard, setDashboard] = useState(null);
  const [sops, setSOPs] = useState([]);
  const [ccs, setCCs] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  useEffect(() => {
    api.get('/compliance/dashboard').then(r => setDashboard(r.data));
    api.get('/compliance/sops').then(r => setSOPs(r.data));
    api.get('/compliance/change-controls').then(r => setCCs(r.data));
    api.get('/compliance/audit-logs').then(r => setAuditLogs(r.data.logs));
  }, []);

  return (
    <Box>
      <Typography variant="h4" className="fade-in-up" sx={{ mb: 0.5 }}>Regulatory Compliance</Typography>
      <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3 }}>SOPs, change controls, and audit trail</Typography>

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3, '& .Mui-selected': { color: '#00BFA6' }, '& .MuiTabs-indicator': { backgroundColor: '#00BFA6' } }}>
        <Tab label="Dashboard" /><Tab label="SOPs" /><Tab label="Change Controls" /><Tab label="Audit Trail" />
      </Tabs>

      {tab === 0 && dashboard && (
        <Box>
          <Box className="dashboard-grid dashboard-grid-4" sx={{ mb: 4 }}>
            <KPICard title="Active SOPs" value={dashboard.kpis.activeSOPs} icon={<Description />} color="#3B82F6" delay={1} subtitle={`of ${dashboard.kpis.totalSOPs} total`} />
            <KPICard title="Expiring SOPs" value={dashboard.kpis.expiringSOPs} icon={<Security />} color="#EF4444" delay={1} />
            <KPICard title="Pending Changes" value={dashboard.kpis.pendingChanges} icon={<ChangeCircle />} color="#F59E0B" delay={2} />
            <KPICard title="Audit Entries" value={dashboard.kpis.totalAuditEntries} icon={<History />} color="#10B981" delay={2} />
          </Box>
          <Box className="dashboard-grid dashboard-grid-2">
            <Box className="chart-container">
              <Typography variant="h6" sx={{ mb: 2 }}>SOPs by Department</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dashboard.sopsByDepartment}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)"/>
                  <XAxis dataKey="department" tick={{ fill: '#94A3B8', fontSize: 11 }}/><YAxis tick={{ fill: '#94A3B8' }}/>
                  <Tooltip contentStyle={{ background: 'rgba(17,24,39,0.95)', borderRadius: 8, border: '1px solid rgba(148,163,184,0.2)' }}/>
                  <Bar dataKey="count" name="SOPs" fill="#00BFA6" radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </Box>
            <Box className="chart-container">
              <Typography variant="h6" sx={{ mb: 2 }}>Audit Activity by Entity</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={dashboard.auditSummary} dataKey="count" nameKey="entity" cx="50%" cy="50%" outerRadius={100} label>
                    {dashboard.auditSummary?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
                  </Pie>
                  <Tooltip/><Legend/>
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </Box>
      )}

      {tab === 1 && (
        <TableContainer component={Paper} sx={{ background: 'transparent', borderRadius: 3, border: '1px solid rgba(148,163,184,0.08)' }}>
          <Table>
            <TableHead><TableRow>
              <TableCell>Doc #</TableCell><TableCell>Title</TableCell><TableCell>Department</TableCell>
              <TableCell>Version</TableCell><TableCell>Status</TableCell><TableCell>Effective Date</TableCell><TableCell>Expiry</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {sops.map(s => (
                <TableRow key={s.id} hover>
                  <TableCell sx={{ color: '#00BFA6', fontWeight: 600 }}>{s.documentNumber}</TableCell>
                  <TableCell>{s.title}</TableCell>
                  <TableCell>{s.department}</TableCell>
                  <TableCell>{s.version}</TableCell>
                  <TableCell><Chip label={s.status} size="small" className={`status-${s.status}`}/></TableCell>
                  <TableCell>{s.effectiveDate ? new Date(s.effectiveDate).toLocaleDateString() : '—'}</TableCell>
                  <TableCell sx={{ color: s.expiryDate && new Date(s.expiryDate) < new Date(Date.now() + 90*86400000) ? '#EF4444' : 'inherit' }}>
                    {s.expiryDate ? new Date(s.expiryDate).toLocaleDateString() : '—'}
                  </TableCell>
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
              <TableCell>CC #</TableCell><TableCell>Title</TableCell><TableCell>Type</TableCell>
              <TableCell>Status</TableCell><TableCell>Requested By</TableCell><TableCell>Related SOP</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {ccs.map(cc => (
                <TableRow key={cc.id} hover>
                  <TableCell sx={{ color: '#7C4DFF', fontWeight: 600 }}>{cc.changeNumber}</TableCell>
                  <TableCell>{cc.title}</TableCell>
                  <TableCell><Chip label={cc.type} size="small" color={cc.type === 'critical' ? 'error' : cc.type === 'major' ? 'warning' : 'default'}/></TableCell>
                  <TableCell><Chip label={cc.status} size="small" className={`status-${cc.status}`}/></TableCell>
                  <TableCell>{cc.requestedBy}</TableCell>
                  <TableCell>{cc.relatedSop?.documentNumber || '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {tab === 3 && (
        <TableContainer component={Paper} sx={{ background: 'transparent', borderRadius: 3, border: '1px solid rgba(148,163,184,0.08)' }}>
          <Table>
            <TableHead><TableRow>
              <TableCell>Timestamp</TableCell><TableCell>Action</TableCell><TableCell>Entity</TableCell>
              <TableCell>Entity ID</TableCell><TableCell>IP Address</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {auditLogs?.map(a => (
                <TableRow key={a.id} hover>
                  <TableCell>{new Date(a.timestamp).toLocaleString()}</TableCell>
                  <TableCell><Chip label={a.action} size="small" variant="outlined"/></TableCell>
                  <TableCell>{a.entity}</TableCell>
                  <TableCell>{a.entityId}</TableCell>
                  <TableCell sx={{ color: '#94A3B8' }}>{a.ipAddress}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
