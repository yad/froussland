import { Component } from 'react';

import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <Paper sx={{ p: 3, my: 2 }} role="alert">
        <Stack spacing={2} alignItems="flex-start">
          <Typography component="h1" variant="h5">
            Le chargement a échoué
          </Typography>
          <Typography>Vérifie ta connexion puis réessaie.</Typography>
          <Button variant="contained" onClick={() => window.location.reload()}>
            Réessayer
          </Button>
        </Stack>
      </Paper>
    );
  }
}
