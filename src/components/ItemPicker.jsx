import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';

/** Choix d'un objet à emporter. Se ferme sans rien choisir (fond, Échap). */
const ItemPicker = ({ items, onPick, onCancel }) => (
  <Dialog open onClose={onCancel} fullWidth maxWidth="xs" aria-labelledby="picker-title">
    <DialogTitle id="picker-title">Quel objet emportes-tu ?</DialogTitle>
    <List sx={{ pt: 0 }}>
      {items.map((item) => (
        <ListItemButton key={item} onClick={() => onPick(item)} sx={{ minHeight: 56 }}>
          <ListItemText primary={item} />
        </ListItemButton>
      ))}
    </List>
  </Dialog>
);

export default ItemPicker;
