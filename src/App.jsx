import { Suspense } from 'react';
import { Route, Routes, useLocation } from 'react-router';

import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';

import ErrorBoundary from './components/ErrorBoundary';
import Library from './components/Library';
import NotFound from './components/NotFound';
import Reader from './components/Reader';
import theme from './theme';

const Loading = () => (
  <div style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
    <CircularProgress aria-label="Chargement" sx={{ color: 'common.white' }} />
  </div>
);

const App = () => {
  const { pathname } = useLocation();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="md" disableGutters sx={{ px: 2 }}>
        <main>
          {/* La clé réinitialise la barrière d'erreur quand on change de page. */}
          <ErrorBoundary key={pathname}>
            <Suspense fallback={<Loading />}>
              <Routes>
                <Route path="/" element={<Library />} />
                <Route path="/:series" element={<Library />} />
                <Route path="/:series/:title" element={<Library />} />
                <Route path="/:series/:title/:character" element={<Reader />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
      </Container>
    </ThemeProvider>
  );
};

export default App;
