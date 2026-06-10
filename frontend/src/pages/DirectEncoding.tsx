import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Alert,
  CircularProgress,
  Grid,
  Pagination,
  Card,
  CardContent,
  Tooltip,
  Link,
  Stack,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Snackbar,
  LinearProgress
} from '@mui/material';
import {
  CheckCircle,
  Error as ErrorIcon,
  Warning,
  VideoLibrary,
  Timer,
  Speed,
  Refresh
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { EmbedServiceHealth } from '../components/GatewayHealthLED';

interface EmbedJob {
  _id: string;
  owner: string;
  permlink: string;
  status: 'completed' | 'failed' | 'processing';
  assignedWorker: string;
  encoderHiveAccount: string | null;
  encoderJobId: string;
  assignedAt: string;
  attemptCount: number;
  lastError: string | null;
  encodingProgress: number | null;
  encodingStage: string | null;
  webhookReceivedAt?: string;
  createdAt: string;
  updatedAt: string;
  video?: {
    _id: string;
    frontend_app?: string;
    status: string;
    input_cid?: string;
    manifest_cid?: string;
    thumbnail_url?: string;
    short?: boolean;
    duration?: number;
    size?: number;
    encodingProgress?: number;
    embed_url?: string;
    processed?: boolean;
    views?: number;
  };
}

interface Stats {
  totalToday: number;
  completedToday: number;
  failedToday: number;
  processingNow: number;
  onlineEncoders: number;
  encoderDistribution: Array<{ encoder: string; hiveAccount: string | null; count: number }>;
  avgEncodingTimeMs: number;
}

function LoadMeter({ processingNow, onlineEncoders }: { processingNow: number; onlineEncoders: number }) {
  const ratio = onlineEncoders > 0 ? processingNow / onlineEncoders : 0;

  let color: string;
  let ledClass: string;
  let label: string;

  if (onlineEncoders === 0) {
    color = '#4a6180'; ledClass = ''; label = 'No Encoders';
  } else if (ratio <= 2) {
    color = '#10b981'; ledClass = 'led-online'; label = 'Healthy';
  } else if (ratio <= 4) {
    color = '#f59e0b'; ledClass = 'led-cyan';   label = 'Busy';
  } else {
    color = '#f97316'; ledClass = 'led-offline'; label = 'Heavy Load';
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2.5, py: 1.5, border: '1px solid #1a2d45', borderRadius: '8px', backgroundColor: '#0c1525' }}>
      <Box className={ledClass} sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: color, flexShrink: 0 }} />
      <Box>
        <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', fontWeight: 600, color, letterSpacing: '0.1em', textTransform: 'uppercase', lineHeight: 1.2 }}>
          {label}
        </Typography>
        <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.6rem', color: '#4a6180', lineHeight: 1.2 }}>
          {processingNow} active · {onlineEncoders} encoder{onlineEncoders !== 1 ? 's' : ''}
        </Typography>
      </Box>
    </Box>
  );
}

interface EncoderStatus {
  name: string;
  access: 'managed' | 'community';
  operator: string | null;
  lastSeenAt: string | null;
}

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const s = Math.floor(diffMs / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function EncoderStatusPanel() {
  const [encoders, setEncoders] = useState<EncoderStatus[]>([]);

  useEffect(() => {
    const fetch_ = async () => {
      try {
        const res = await fetch('/api/encoders/status');
        const data = await res.json();
        if (data.success && Array.isArray(data.encoders)) setEncoders(data.encoders);
      } catch { /* silently ignore */ }
    };
    fetch_();
    const id = setInterval(fetch_, 30000);
    return () => clearInterval(id);
  }, []);

  if (encoders.length === 0) return null;

  const ONLINE_THRESHOLD_MS = 5 * 60 * 1000;

  return (
    <Paper sx={{ p: 2.5, mb: 3 }}>
      <Typography variant="overline" sx={{ color: '#4a6180', mb: 1.5, display: 'block' }}>
        Encoder Network
      </Typography>
      <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
        {encoders.map((enc) => {
          const isManaged = enc.access === 'managed';
          const isOnline = !isManaged && enc.lastSeenAt != null &&
            Date.now() - new Date(enc.lastSeenAt).getTime() < ONLINE_THRESHOLD_MS;

          const color = isManaged ? '#22d3ee' : isOnline ? '#10b981' : '#4a6180';
          const ledClass = isManaged ? 'led-cyan' : isOnline ? 'led-online' : '';
          const label = isManaged ? 'MANAGED' : isOnline ? 'ONLINE' : 'OFFLINE';
          const subLabel = isManaged
            ? enc.name
            : enc.operator
              ? `@${enc.operator}`
              : enc.name;
          const tooltip = isManaged
            ? 'Push-dispatched — no heartbeat'
            : enc.lastSeenAt
              ? `Last seen ${relativeTime(enc.lastSeenAt)}`
              : 'Never seen';

          return (
            <Tooltip key={enc.name} title={tooltip} arrow>
              <Box sx={{
                display: 'flex', alignItems: 'center', gap: 1,
                px: 1.5, py: 0.75,
                border: `1px solid ${isManaged || isOnline ? color + '33' : '#1a2d45'}`,
                borderRadius: '6px', backgroundColor: '#111e30', cursor: 'default',
              }}>
                <Box className={ledClass} sx={{
                  width: 7, height: 7, borderRadius: '50%',
                  backgroundColor: color, flexShrink: 0,
                }} />
                <Box>
                  <Typography sx={{
                    fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem',
                    color: isManaged || isOnline ? color : '#4a6180',
                    fontWeight: 600, lineHeight: 1.2,
                  }}>
                    {subLabel}
                  </Typography>
                  <Typography sx={{
                    fontFamily: "'JetBrains Mono', monospace", fontSize: '0.6rem',
                    color: '#4a6180', lineHeight: 1.2, textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                  }}>
                    {label}{!isManaged && enc.lastSeenAt ? ` · ${relativeTime(enc.lastSeenAt)}` : ''}
                  </Typography>
                </Box>
              </Box>
            </Tooltip>
          );
        })}
      </Stack>
    </Paper>
  );
}

const PAGE_SIZE = 30;

export function DirectEncoding() {
  const { isAuthenticated, authHeader } = useAuth();
  const [jobs, setJobs] = useState<EmbedJob[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [redispatchDialog, setRedispatchDialog] = useState<{ open: boolean; job: EmbedJob | null }>({
    open: false,
    job: null
  });
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  const fetchData = useCallback(async () => {
    try {
      const [jobsResponse, statsResponse] = await Promise.all([
        fetch(`/api/direct-encoding/jobs?page=${page}&limit=${PAGE_SIZE}`),
        fetch('/api/direct-encoding/stats')
      ]);

      if (!jobsResponse.ok || !statsResponse.ok) {
        throw new Error('Failed to fetch data');
      }

      const jobsData = await jobsResponse.json();
      const statsData = await statsResponse.json();

      if (jobsData.success) {
        setJobs(jobsData.data);
        if (jobsData.pagination) {
          setTotalPages(jobsData.pagination.totalPages);
          setTotalJobs(jobsData.pagination.total);
        }
      }

      if (statsData.success) {
        setStats(statsData.data);
      }

      setLastRefreshed(new Date());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const getEncodingTime = (job: EmbedJob) => {
    if (!job.assignedAt || !job.webhookReceivedAt) return null;
    const duration = new Date(job.webhookReceivedAt).getTime() - new Date(job.assignedAt).getTime();
    return formatDuration(duration);
  };

  const getStatusChip = (job: EmbedJob) => {
    const jobStatus = job.status;
    const videoStatus = job.video?.status;

    if (jobStatus === 'completed' && videoStatus === 'published') {
      return <Chip icon={<CheckCircle />} label="Success" color="success" size="small" />;
    } else if (jobStatus === 'completed' && videoStatus === 'failed') {
      return <Chip icon={<Warning />} label="Encoded (Publish Failed)" color="warning" size="small" />;
    } else if (jobStatus === 'failed') {
      return <Chip icon={<ErrorIcon />} label="Failed" color="error" size="small" />;
    } else if (jobStatus === 'completed' && !videoStatus) {
      return <Chip icon={<Timer />} label="Awaiting Enrichment" color="info" size="small" />;
    } else {
      return <Chip label={jobStatus} size="small" />;
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  const getEncoderColor = (encoder: string) => {
    const colors: { [key: string]: string } = {
      'Eddie': '#1976d2',
      'Snapie': '#9c27b0',
      'default': '#757575'
    };
    return colors[encoder] || colors.default;
  };

  const handleRedispatchClick = (job: EmbedJob) => {
    setRedispatchDialog({ open: true, job });
  };

  const handleRedispatchConfirm = async () => {
    const job = redispatchDialog.job;
    if (!job) return;

    setRedispatchDialog({ open: false, job: null });

    try {
      // Call backend proxy endpoint which forwards to embed service
      const response = await fetch(
        `/api/direct-encoding/jobs/${job.owner}/${job.permlink}/redispatch`,
        {
          method: 'POST',
          headers: authHeader ? { Authorization: authHeader } : {}
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to redispatch: ${response.status}`);
      }

      setSnackbar({
        open: true,
        message: `Job ${job.owner}/${job.permlink} successfully redispatched`,
        severity: 'success'
      });

      // Refresh the jobs list
      fetchData();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err instanceof Error ? err.message : 'Failed to redispatch job',
        severity: 'error'
      });
    }
  };

  const handleRedispatchCancel = () => {
    setRedispatchDialog({ open: false, job: null });
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2, mb: 2 }}>
        <Box>
          <Typography variant="h4">Encoding Jobs</Typography>
          {lastRefreshed && (
            <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.62rem', color: '#4a6180', mt: 0.25 }}>
              updated {lastRefreshed.toLocaleTimeString()} · auto-refresh 10s
            </Typography>
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          {stats && <LoadMeter processingNow={stats.processingNow} onlineEncoders={stats.onlineEncoders} />}
          <EmbedServiceHealth />
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Stats Cards */}
      {stats && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            { label: 'Jobs Today',       value: stats.totalToday,                        color: '#22d3ee', icon: <VideoLibrary sx={{ color: '#22d3ee', fontSize: 18 }} /> },
            { label: 'Completed',         value: stats.completedToday,                    color: '#10b981', icon: <CheckCircle sx={{ color: '#10b981', fontSize: 18 }} /> },
            { label: 'Failed',            value: stats.failedToday,                       color: '#f43f5e', icon: <ErrorIcon sx={{ color: '#f43f5e', fontSize: 18 }} /> },
            { label: 'Avg Encoding Time', value: formatDuration(stats.avgEncodingTimeMs), color: '#f59e0b', icon: <Speed sx={{ color: '#f59e0b', fontSize: 18 }} /> },
          ].map(({ label, value, color, icon }) => (
            <Grid item xs={12} sm={6} md={3} key={label}>
              <Card>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                    {icon}
                    <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.1em', color: '#4a6180', textTransform: 'uppercase' }}>
                      {label}
                    </Typography>
                  </Stack>
                  <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '2rem', fontWeight: 600, color, lineHeight: 1 }}>
                    {value}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Encoder Network Status */}
      <EncoderStatusPanel />

      {/* Encoder Distribution */}
      {stats && stats.encoderDistribution.length > 0 && (
        <Paper sx={{ p: 2.5, mb: 3 }}>
          <Typography variant="overline" sx={{ color: '#4a6180', mb: 1.5, display: 'block' }}>
            Encoder Workload
          </Typography>
          <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
            {stats.encoderDistribution.map((item) => (
              <Box
                key={item.encoder}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1.5,
                  py: 0.75,
                  border: '1px solid #1a2d45',
                  borderRadius: '6px',
                  backgroundColor: '#111e30',
                }}
              >
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: getEncoderColor(item.encoder), boxShadow: `0 0 6px ${getEncoderColor(item.encoder)}` }} />
                <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', color: '#e2eaf4' }}>
                  @{item.hiveAccount || item.encoder}
                </Typography>
                <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', color: '#4a6180' }}>
                  {item.count}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Paper>
      )}

      {/* Self-Healing Notice */}
      <Alert severity="info" sx={{ mb: 2 }}>
        This is a self-healing system. Errors may auto-resolve during processing.
      </Alert>

      {/* Jobs Table */}
      {/* Column visibility:
          xs  (mobile):  Owner, Status, Encoder, Errors, Actions
          sm  (tablet):  + Video ID, Progress, Enc.Time
          md  (desktop): + Stage, Source App, Size, Views            */}
      <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: { xs: 'unset', sm: 640 } }}>
          <TableHead>
            <TableRow>
              <TableCell>Owner</TableCell>
              <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Video ID</TableCell>
              <TableCell>Status</TableCell>
              <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Progress</TableCell>
              <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Stage</TableCell>
              <TableCell>Encoder</TableCell>
              <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Source App</TableCell>
              <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Size</TableCell>
              <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Enc. Time</TableCell>
              <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Views</TableCell>
              <TableCell>Errors</TableCell>
              {isAuthenticated && <TableCell align="center">Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {jobs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={12} align="center">
                  No jobs found
                </TableCell>
              </TableRow>
            ) : (
              jobs.map((job) => (
                <TableRow key={job._id} hover>
                  <TableCell>
                    <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.78rem' }}>
                      {job.owner}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' }, maxWidth: 160 }}>
                    {job.video?.processed && job.video?.embed_url ? (
                      <Link
                        href={`https://snapie.io/${job.video.embed_url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem' }}
                      >
                        {job.permlink.length > 24 ? job.permlink.slice(0, 24) + '…' : job.permlink}
                      </Link>
                    ) : (
                      <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', color: '#4a6180', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {job.permlink.length > 24 ? job.permlink.slice(0, 24) + '…' : job.permlink}
                      </Typography>
                    )}
                    {job.video?.short && (
                      <Chip label="Short" size="small" sx={{ ml: 0.5, height: 16, fontSize: '0.6rem' }} />
                    )}
                  </TableCell>
                  <TableCell>{getStatusChip(job)}</TableCell>
                  <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                    {job.encodingProgress !== null && job.encodingProgress !== undefined ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 100 }}>
                        <LinearProgress variant="determinate" value={job.encodingProgress} sx={{ flexGrow: 1 }} />
                        <Typography variant="caption">{job.encodingProgress}%</Typography>
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary">—</Typography>
                    )}
                  </TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                    <Typography variant="body2" color={job.encodingStage ? 'text.primary' : 'text.secondary'}>
                      {job.encodingStage || '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={job.encoderHiveAccount ? `@${job.encoderHiveAccount}` : job.assignedWorker}
                      size="small"
                      sx={{ backgroundColor: getEncoderColor(job.assignedWorker), color: 'white', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem' }}
                    />
                  </TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                    {job.video?.frontend_app
                      ? <Chip label={job.video.frontend_app} size="small" variant="outlined" />
                      : <Typography variant="body2" color="text.secondary">—</Typography>}
                  </TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                    <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem' }}>
                      {formatFileSize(job.video?.size)}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                    <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', color: '#4a6180' }}>
                      {getEncodingTime(job) || '—'}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                    <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem' }}>
                      {job.video?.views ?? '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {job.lastError ? (
                      <Tooltip title={job.lastError} arrow>
                        <Warning color="warning" fontSize="small" sx={{ cursor: 'pointer' }} />
                      </Tooltip>
                    ) : (
                      <Typography variant="body2" color="text.secondary">—</Typography>
                    )}
                  </TableCell>
                  {isAuthenticated && (
                    <TableCell align="center">
                      <Tooltip title={job.status === 'completed' ? 'Cannot redispatch completed jobs' : 'Re-dispatch job'}>
                        <span>
                          <IconButton
                            size="small"
                            color="primary"
                            disabled={job.status === 'completed'}
                            onClick={() => handleRedispatchClick(job)}
                          >
                            <Refresh />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      {totalPages > 1 && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'center', sm: 'center' },
            gap: 1,
            px: 2,
            py: 1.5,
            borderTop: '1px solid #1a2d45',
            backgroundColor: '#0c1525',
            borderRadius: '0 0 8px 8px',
          }}
        >
          <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.68rem', color: '#4a6180' }}>
            {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, totalJobs)} of {totalJobs} jobs
          </Typography>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, value) => setPage(value)}
            size="small"
            sx={{
              '& .MuiPaginationItem-root': {
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.72rem',
                color: '#4a6180',
                border: '1px solid #1a2d45',
                '&:hover': { borderColor: '#22d3ee', color: '#22d3ee', backgroundColor: 'rgba(34,211,238,0.06)' },
                '&.Mui-selected': { backgroundColor: 'rgba(34,211,238,0.12)', borderColor: '#22d3ee', color: '#22d3ee' },
              },
            }}
          />
        </Box>
      )}

      {/* Redispatch Confirmation Dialog */}
      <Dialog open={redispatchDialog.open} onClose={handleRedispatchCancel}>
        <DialogTitle>Confirm Re-dispatch</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to re-dispatch job{' '}
            <strong>
              {redispatchDialog.job?.owner}/{redispatchDialog.job?.permlink}
            </strong>
            ? This will reset the job and assign it to another encoder.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleRedispatchCancel}>Cancel</Button>
          <Button onClick={handleRedispatchConfirm} color="primary" variant="contained">
            Re-dispatch
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
