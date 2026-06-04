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
  Card,
  CardContent,
  Grid,
  Button,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import { Refresh as RefreshIcon } from '@mui/icons-material';

interface EncoderEntry {
  encoder: string;
  hiveAccount: string | null;
  count: number;
}

interface PeriodData {
  encoderDistribution: EncoderEntry[];
  avgEncodingTimeMs: number;
  daily: { date: string; total: number; completed: number; failed: number }[];
}

interface AllPeriods {
  today: PeriodData;
  week: PeriodData;
  month: PeriodData;
}

const formatDuration = (ms: number) => {
  if (!ms) return '—';
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  if (minutes >= 60) return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
  return `${seconds}s`;
};

const sumPeriod = (data: PeriodData) => ({
  total: data.daily.reduce((s, d) => s + d.total, 0),
  completed: data.daily.reduce((s, d) => s + d.completed, 0),
  failed: data.daily.reduce((s, d) => s + d.failed, 0),
});

export function Analytics() {
  const [periods, setPeriods] = useState<AllPeriods | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [todayRes, weekRes, monthRes] = await Promise.all([
        fetch('/api/statistics/embed-analytics?days=1'),
        fetch('/api/statistics/embed-analytics?days=7'),
        fetch('/api/statistics/embed-analytics?days=30'),
      ]);

      const [todayData, weekData, monthData] = await Promise.all([
        todayRes.json(),
        weekRes.json(),
        monthRes.json(),
      ]);

      if (todayData.success && weekData.success && monthData.success) {
        setPeriods({
          today: todayData.data,
          week: weekData.data,
          month: monthData.data,
        });
        setLastUpdated(new Date());
      } else {
        setError('Failed to load analytics');
      }
    } catch {
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const formatRelativeTime = (date: Date) => {
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    return `${Math.floor(minutes / 60)}h ago`;
  };

  // Build unified encoder list across all periods
  const allEncoders = periods
    ? [...new Set([
        ...periods.month.encoderDistribution.map(e => e.encoder),
      ])]
    : [];

  const getCount = (dist: EncoderEntry[], encoderName: string) =>
    dist.find(e => e.encoder === encoderName)?.count ?? 0;

  const getHiveAccount = (encoderName: string) =>
    periods?.month.encoderDistribution.find(e => e.encoder === encoderName)?.hiveAccount ?? null;

  const todayTotals = periods ? sumPeriod(periods.today) : null;
  const weekTotals = periods ? sumPeriod(periods.week) : null;
  const monthTotals = periods ? sumPeriod(periods.month) : null;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Analytics</Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {lastUpdated && (
            <Typography variant="caption" color="text.secondary">
              Updated {formatRelativeTime(lastUpdated)}
            </Typography>
          )}
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchAnalytics}
            disabled={loading}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : periods && (
        <>
          {/* Summary totals */}
          <Grid container spacing={2} sx={{ mb: 4 }}>
            {[
              { label: 'Today',      totals: todayTotals, avg: periods.today.avgEncodingTimeMs },
              { label: 'This Week',  totals: weekTotals,  avg: periods.week.avgEncodingTimeMs  },
              { label: 'This Month', totals: monthTotals, avg: periods.month.avgEncodingTimeMs },
            ].map(({ label, totals, avg }) => (
              <Grid item xs={12} md={4} key={label}>
                <Card>
                  <CardContent>
                    <Typography variant="overline" sx={{ color: '#4a6180', display: 'block', mb: 2 }}>
                      {label}
                    </Typography>
                    {[
                      { key: 'Total',     val: totals?.total ?? 0,     color: '#e2eaf4' },
                      { key: 'Completed', val: totals?.completed ?? 0, color: '#10b981' },
                      { key: 'Failed',    val: totals?.failed ?? 0,    color: '#f43f5e' },
                      { key: 'Avg Time',  val: formatDuration(avg),    color: '#f59e0b' },
                    ].map(({ key, val, color }, i, arr) => (
                      <Box key={key}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', py: 1 }}>
                          <Typography sx={{ fontSize: '0.75rem', color: '#4a6180', fontWeight: 500 }}>{key}</Typography>
                          <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '1.1rem', fontWeight: 600, color }}>
                            {val}
                          </Typography>
                        </Box>
                        {i < arr.length - 1 && <Divider />}
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Per-encoder breakdown */}
          {allEncoders.length > 0 && (
            <Paper>
              <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5 }}>
                <Typography variant="overline" sx={{ color: '#4a6180' }}>Encoder Breakdown</Typography>
              </Box>
              <TableContainer sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Encoder</TableCell>
                      <TableCell align="right">Today</TableCell>
                      <TableCell align="right" sx={{ display: { xs: 'none', sm: 'table-cell' } }}>This Week</TableCell>
                      <TableCell align="right">This Month</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {allEncoders.map(encoderName => {
                      const hiveAccount = getHiveAccount(encoderName);
                      const todayCount = getCount(periods.today.encoderDistribution, encoderName);
                      const weekCount = getCount(periods.week.encoderDistribution, encoderName);
                      const monthCount = getCount(periods.month.encoderDistribution, encoderName);
                      return (
                        <TableRow key={encoderName} hover>
                          <TableCell>
                            <Typography variant="body2" fontWeight="medium">
                              {hiveAccount ? `@${hiveAccount}` : encoderName}
                            </Typography>
                            {hiveAccount && (
                              <Typography variant="caption" color="text.secondary">
                                {encoderName}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell align="right">{todayCount || '—'}</TableCell>
                          <TableCell align="right" sx={{ display: { xs: 'none', sm: 'table-cell' } }}>{weekCount || '—'}</TableCell>
                          <TableCell align="right">{monthCount || '—'}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}
        </>
      )}
    </Box>
  );
}
