import { useState } from 'react';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';

import { isSameParagraphNumber } from '../core/game';

/** Demande un numéro de paragraphe caché. Reste ouvert tant que le numéro est faux. */
const NumberDialog = ({ expected, onValid, onCancel }) => {
  const [value, setValue] = useState('');
  const [failed, setFailed] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    if (isSameParagraphNumber(value, expected)) {
      onValid();
    } else {
      setFailed(true);
    }
  };

  return (
    <Dialog open onClose={onCancel} fullWidth maxWidth="xs" aria-labelledby="number-title">
      <form onSubmit={submit} noValidate>
        <DialogTitle id="number-title">Saisis le numéro du paragraphe</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            margin="dense"
            label="N° ?"
            value={value}
            error={failed}
            helperText={failed ? "Ce n'est pas le bon numéro." : ' '}
            onChange={(event) => {
              setValue(event.target.value);
              setFailed(false);
            }}
            slotProps={{
              htmlInput: { inputMode: 'numeric', pattern: '[0-9]*', autoComplete: 'off' },
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onCancel}>Annuler</Button>
          <Button type="submit" variant="contained">
            Valider
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default NumberDialog;
