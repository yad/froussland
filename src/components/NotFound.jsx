import { Link as RouterLink } from 'react-router';

import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

const NotFound = ({ message = "Cette page n'existe pas." }) => (
  <Paper sx={{ p: 3, my: 2 }}>
    <Stack spacing={2} alignItems="flex-start">
      <Typography component="h1" variant="h5">
        Oups…
      </Typography>
      <Typography>{message}</Typography>
      <Button component={RouterLink} to="/" variant="contained">
        Retour à l'accueil
      </Button>
    </Stack>
  </Paper>
);

export default NotFound;
