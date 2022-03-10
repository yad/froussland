import * as React from 'react';
import DialogTitle from '@mui/material/DialogTitle';
import Dialog from '@mui/material/Dialog';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';

const Number = (props) => {
  const { hidden, onCloseNumber, openNumber } = props;

  const [value, setValue] = React.useState("");


  const handleChange = (event) => {
    setValue(event.target.value);
  };

  if (!hidden) {
    return (<React.Fragment></React.Fragment>);
  }

  const handleClose = () => {
    onCloseNumber(null);
  };

  const handleValidate = () => {
    onCloseNumber(hidden === value ? hidden : null);
  };

  const error = hidden !== value;

  return (
    <Dialog onClose={handleClose} open={openNumber}>
      <DialogTitle>Saisir le numéro de paragraphe</DialogTitle>
      <Box
        component="form"
        style={{display: "inline"}}
        sx={{
          '& .MuiTextField-root': { m: 1, width: '25ch' },
          '& .MuiButton-root': { m: 1, width: '6.125ch' },
        }}
        noValidate
        autoComplete="off"
      >
          <TextField
            error={error}
            onChange={handleChange}
            label="N° ?"
            defaultValue=""
          />
          <Button
            style={{"position": "absolute", "bottom": 0, "right": 0, "fontSize": "1.5rem", "color": error ? "#D32F2F" : "#1976D2"}}
            error={error}
            onClick={handleValidate}>
              {error ? "✕" : "✓"}
          </Button>

      </Box>
    </Dialog>
  );
}

export default Number;