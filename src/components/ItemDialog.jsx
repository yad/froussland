import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';

import { getItemImage } from '../core/items';

/** Affiche un objet de l'inventaire (avec son illustration quand elle existe). */
const ItemDialog = ({ item, onClose }) => {
  const image = getItemImage(item);

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="item-title">
      <DialogTitle id="item-title">{item}</DialogTitle>
      <DialogContent sx={{ textAlign: 'center' }}>
        {image ? (
          <Box
            component="img"
            src={image}
            alt={item}
            sx={{ maxWidth: '100%', maxHeight: '60dvh', height: 'auto' }}
          />
        ) : (
          <Typography color="text.secondary">Pas d'illustration pour cet objet.</Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ItemDialog;
