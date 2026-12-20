import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';

import { getItemImage } from '../core/items';

/** Sac à dos : feuille qui monte du bas de l'écran, facile à atteindre au pouce. */
const InventorySheet = ({ open, items, onClose, onSelect, onRestart }) => (
  <Drawer
    anchor="bottom"
    open={open}
    onClose={onClose}
    slotProps={{
      paper: {
        sx: {
          maxHeight: '75dvh',
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          maxWidth: 600,
          mx: 'auto',
          width: '100%',
          pb: 'env(safe-area-inset-bottom)',
        },
      },
    }}
  >
    <Box sx={{ p: 2, pb: 1 }}>
      <Typography component="h2" variant="h6">
        Mon sac
      </Typography>
    </Box>
    <Divider />
    {items.length === 0 ? (
      <Typography sx={{ p: 2 }} color="text.secondary">
        Ton sac est vide.
      </Typography>
    ) : (
      <List disablePadding>
        {items.map((item) => (
          <ListItemButton key={item} onClick={() => onSelect(item)} sx={{ minHeight: 56 }}>
            <ListItemAvatar>
              <Avatar
                variant="rounded"
                src={getItemImage(item) ?? undefined}
                alt=""
                sx={{ bgcolor: 'primary.main' }}
              >
                {item[0]}
              </Avatar>
            </ListItemAvatar>
            <ListItemText primary={item} />
          </ListItemButton>
        ))}
      </List>
    )}
    <Divider />
    <Box sx={{ p: 1, display: 'flex', justifyContent: 'space-between' }}>
      <Button color="error" onClick={onRestart}>
        Recommencer le livre
      </Button>
      <Button onClick={onClose}>Fermer</Button>
    </Box>
  </Drawer>
);

export default InventorySheet;
