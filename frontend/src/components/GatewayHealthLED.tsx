import { useState, useEffect } from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';

interface HealthData {
  alive: boolean;
  responseTime: number;
  lastCheck: string;
}

export function EmbedServiceHealth() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = async () => {
    try {
      const res = await fetch('/api/health/embed');
      const data = await res.json();
      if (data.success) setHealth(data.data);
    } catch {
      setHealth({ alive: false, responseTime: 0, lastCheck: new Date().toISOString() });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
    const id = setInterval(fetchHealth, 30000);
    return () => clearInterval(id);
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2 }}>
        <CircularProgress size={16} thickness={5} sx={{ color: '#22d3ee' }} />
        <Typography sx={{ fontFamily: "'JetBrains Mono'", fontSize: '0.7rem', color: '#4a6180' }}>
          checking…
        </Typography>
      </Box>
    );
  }

  const alive = health?.alive ?? false;
  const color = alive ? '#10b981' : '#f43f5e';
  const ledClass = alive ? 'led-online' : 'led-offline';

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        px: 2.5,
        py: 1.5,
        border: '1px solid #1a2d45',
        borderRadius: '8px',
        backgroundColor: '#0c1525',
      }}
    >
      {/* Glowing LED orb */}
      <Box
        className={ledClass}
        sx={{
          width: 10,
          height: 10,
          borderRadius: '50%',
          backgroundColor: color,
          flexShrink: 0,
        }}
      />
      <Box>
        <Typography
          sx={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.65rem',
            fontWeight: 600,
            color: color,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            lineHeight: 1.2,
          }}
        >
          {alive ? 'Online' : 'Offline'}
        </Typography>
        <Typography
          sx={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.6rem',
            color: '#4a6180',
            lineHeight: 1.2,
          }}
        >
          embed.3speak.tv
          {alive && health?.responseTime ? ` · ${health.responseTime}ms` : ''}
        </Typography>
      </Box>
    </Box>
  );
}

export function EmbedServiceHealthLED() {
  const [health, setHealth] = useState<HealthData | null>(null);

  useEffect(() => {
    const go = async () => {
      try {
        const res = await fetch('/api/health/embed');
        const data = await res.json();
        if (data.success) setHealth(data.data);
      } catch {
        setHealth({ alive: false, responseTime: 0, lastCheck: new Date().toISOString() });
      }
    };
    go();
    const id = setInterval(go, 30000);
    return () => clearInterval(id);
  }, []);

  const alive = health?.alive ?? false;
  const color = alive ? '#10b981' : '#f43f5e';

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      <Box
        className={alive ? 'led-online' : 'led-offline'}
        sx={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: color }}
      />
      <Typography sx={{ fontFamily: "'JetBrains Mono'", fontSize: '0.65rem', color, letterSpacing: '0.06em' }}>
        {alive ? 'online' : 'offline'}
      </Typography>
    </Box>
  );
}
