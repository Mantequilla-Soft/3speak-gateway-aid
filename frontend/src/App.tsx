import { Routes, Route } from 'react-router-dom';
import { Box } from '@mui/material';
import { Layout } from './components';
import { Analytics, DirectEncoding } from './pages';
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <Layout>
          <Routes>
            <Route path="/" element={<DirectEncoding />} />
            <Route path="/analytics" element={<Analytics />} />
          </Routes>
        </Layout>
      </Box>
    </AuthProvider>
  );
}

export default App;
