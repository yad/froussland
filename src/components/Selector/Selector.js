import * as React from 'react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import DialogTitle from '@mui/material/DialogTitle';
import Dialog from '@mui/material/Dialog';

const Selector = (props) => {
    const { items, onCloseSelector, openSelector } = props;

    if (!items) {
        return (<React.Fragment></React.Fragment>);
    }

    const handleClose = () => {
        onCloseSelector(null);
    };

    const handleListItemClick = (value) => {
        onCloseSelector(value);
    };

    return (
      <Dialog onClose={handleClose} open={openSelector}>
        <DialogTitle>Sélectionner un objet</DialogTitle>
        <List sx={{ pt: 0 }}>
          {items.map((item) => (
            <ListItem button onClick={() => handleListItemClick(item)} key={item}>
              <ListItemText primary={item} />
            </ListItem>
          ))}
        </List>
      </Dialog>
    );
}

export default Selector;