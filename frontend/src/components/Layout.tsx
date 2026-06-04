import { ReactNode, useState } from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Tooltip,
} from '@mui/material';
import {
  VideoLibrary as VideoLibraryIcon,
  Analytics as AnalyticsIcon,
  Menu as MenuIcon,
  LockOpen as LockOpenIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: ReactNode;
}

const drawerWidth = 220;

const navigationItems = [
  { path: '/', label: 'Encoding Jobs', icon: <VideoLibraryIcon fontSize="small" /> },
  { path: '/analytics', label: 'Analytics',    icon: <AnalyticsIcon fontSize="small" /> },
];

function SidebarContent() {
  const location = useLocation();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Brand */}
      <Box sx={{ px: 3, pt: 3, pb: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#22d3ee',
              boxShadow: '0 0 8px #22d3ee',
              flexShrink: 0,
            }}
          />
          <Typography
            sx={{
              fontFamily: "'Syne', sans-serif",
              fontSize: '0.65rem',
              fontWeight: 700,
              letterSpacing: '0.18em',
              color: '#22d3ee',
              textTransform: 'uppercase',
            }}
          >
            3Speak
          </Typography>
        </Box>
        <Typography
          sx={{
            fontFamily: "'Syne', sans-serif",
            fontSize: '1rem',
            fontWeight: 800,
            color: '#e2eaf4',
            letterSpacing: '-0.01em',
            lineHeight: 1.2,
          }}
        >
          Encoding<br />Monitor
        </Typography>
      </Box>

      {/* Separator */}
      <Box sx={{ mx: 2, mb: 2, height: '1px', backgroundColor: '#1a2d45' }} />

      {/* Nav items */}
      <List disablePadding sx={{ flex: 1, px: 1 }}>
        {navigationItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={Link}
                to={item.path}
                selected={active}
                sx={{
                  borderRadius: '6px',
                  py: 1,
                  px: 1.5,
                  borderLeft: active ? '2px solid #22d3ee' : '2px solid transparent',
                  '&.Mui-selected': {
                    borderLeft: '2px solid #22d3ee',
                    ml: 0,
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 34 }}>{item.icon}</ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ fontSize: '0.83rem', fontWeight: active ? 600 : 400 }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Footer */}
      <Box sx={{ px: 2.5, pb: 2.5 }}>
        <Typography sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.62rem', color: '#1a2d45', letterSpacing: '0.06em' }}>
          v2.0 · INFRA
        </Typography>
      </Box>
    </Box>
  );
}

function LoginDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { login } = useAuth();
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError(false);
    const ok = await login(password);
    setLoading(false);
    if (ok) {
      setPassword('');
      onClose();
    } else {
      setError(true);
    }
  };

  const handleClose = () => {
    setPassword('');
    setError(false);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontFamily: "'Syne', sans-serif", fontWeight: 700 }}>
        Admin Login
      </DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          type="password"
          label="Password"
          value={password}
          onChange={e => { setPassword(e.target.value); setError(false); }}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          error={error}
          helperText={error ? 'Incorrect password' : ''}
          sx={{ mt: 1, '& input': { fontFamily: "'JetBrains Mono', monospace" } }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} sx={{ color: '#4a6180' }}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={!password || loading}>
          {loading ? 'Checking…' : 'Login'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function Layout({ children }: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
        }}
      >
        <Toolbar sx={{ minHeight: 52, px: 2 }}>
          <IconButton
            edge="start"
            onClick={() => setMobileOpen(!mobileOpen)}
            sx={{ mr: 1, display: { sm: 'none' } }}
          >
            <MenuIcon fontSize="small" />
          </IconButton>
          <Typography
            sx={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.7rem',
              fontWeight: 500,
              letterSpacing: '0.12em',
              color: '#4a6180',
              textTransform: 'uppercase',
              flexGrow: 1,
            }}
          >
            3Speak · Encoding Monitor
          </Typography>
          <Tooltip title={isAuthenticated ? 'Admin — click to logout' : 'Admin login'} arrow>
            <IconButton
              size="small"
              onClick={() => isAuthenticated ? logout() : setLoginOpen(true)}
              sx={{
                color: isAuthenticated ? '#10b981' : '#4a6180',
                '&:hover': {
                  color: isAuthenticated ? '#f43f5e' : '#22d3ee',
                  backgroundColor: isAuthenticated ? 'rgba(244,63,94,0.08)' : 'rgba(34,211,238,0.08)',
                },
              }}
            >
              {isAuthenticated ? <LockOpenIcon fontSize="small" /> : <LockIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        </Toolbar>
        <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
      </AppBar>

      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { width: drawerWidth },
          }}
        >
          <SidebarContent />
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { width: drawerWidth },
          }}
          open
        >
          <SidebarContent />
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          minHeight: '100vh',
          pt: '52px',
        }}
      >
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
