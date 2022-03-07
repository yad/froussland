import * as React from 'react';
import Dialog from '@mui/material/Dialog';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import Slide from '@mui/material/Slide';

const Transition = React.forwardRef(function Transition(props, ref) {
    return <Slide direction="up" ref={ref} {...props} />;
});

const images = {
    "Tazer": "/images/e9782014613377_i0008.jpg",
    "Bombe au poivre": "/images/e9782014613377_i0007.jpg",
    "Téléphone portable": "/images/e9782014613377_i0006.jpg",
    "Électropass": "/images/e9782014613377_i0005.jpg",

    "Étiquette de la veste": "/images/e9782014613377_i0017.jpg",
    "Lettre codée": "/images/e9782014613377_i0018.jpg",
    "Livre de Lépine": null,
    "Laissez-passer": "/images/e9782014613377_i0041.jpg",
    "Brassard trèfle": null,
    "Brassard cœur": null,
    "Épée de l'homme de pique": null,
    "Épée de l'homme de cœur": null,
    "Épée de l'homme de carreau": null,

    "Échantillon de la pâtisserie": null,
    "Échantillon du hangar": null,
    "Bocal": null,
    "Tube à essai": null,
    "Trousseau de clefs": null,
    "Lettre du bureau": null,
    "Boîte à outils": null,
    "Blanquette de veau": null,
    "Crochet de fer": null
};

const Item = (props) => {
    const { item, onCloseItem, openItem } = props;

    const image = images[item];
    if (image === null) {
        //handled but no image
        onCloseItem();
    };

    const handleClose = () => {
        onCloseItem();
    };

    return (
        <Dialog
            style={{ backgroundColor: "#CECDC8" }}
            fullScreen
            open={openItem}
            onClose={handleClose}
            TransitionComponent={Transition}
        >
            <AppBar sx={{ position: 'relative' }} style={{ backgroundColor: "#340029" }}>
                <Toolbar>
                    <IconButton
                        edge="start"
                        color="inherit"
                        onClick={handleClose}
                        aria-label="close"
                    >
                        <CloseIcon />
                    </IconButton>
                    <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div">
                        {item}
                    </Typography>
                </Toolbar>
            </AppBar>
            <CardMedia
                onClick={handleClose}
                component="div"
                sx={{
                    height: window.innerHeight - 100,
                    width: "100%",
                    backgroundSize: "contain",
                    backgroundPosition: "top",
                }}
                image={image}
                alt={item}
            />
        </Dialog>
    );
};

export default Item;