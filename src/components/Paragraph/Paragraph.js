import * as React from 'react';
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { styled, useTheme } from '@mui/material/styles';

import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';

import Drawer from '@mui/material/Drawer';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Close from '@mui/icons-material/Close';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Icon from '@mui/material/Icon';

import Number from "../Number/index";
import Selector from "../Selector/index";
import Item from "../Item/index"

import { addItem, addItems, removeItems, getInventory } from "../../core/ItemManager";
import { setProgress, getProgress } from "../../core/ProgressManager";

const drawerWidth = 240;

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
  transition: theme.transitions.create(['margin', 'width'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    width: `calc(100% - ${drawerWidth}px)`,
    marginLeft: `${drawerWidth}px`,
    transition: theme.transitions.create(['margin', 'width'], {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(0, 1),
  // necessary for content to be below app bar
  ...theme.mixins.toolbar,
  justifyContent: 'flex-end',
}));

const getParagraphById = (book, id) => {
  for (let chapter of book.chapters) {
    for (let paragraph of chapter.paragraphs) {
      if (paragraph.identifier === id.toString()) {
        const title = chapter.paragraphs.indexOf(paragraph) === 0 ? chapter.title : null;
        return { title, ...paragraph };
      }
    }
  }
};

const Paragraph = () => {
  const { series, title, character } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const theme = useTheme();

  const book = require(`../../core/books/${series}/${title}.json`);

  const key = `/${series}/${title}/${character}`;
  const id = params.get("id") || "1";
  const paragraph = getParagraphById(book, id);

  const [openDrawer, setOpenDrawer] = React.useState(false);
  const handleDrawerOpen = () => {
    setOpenDrawer(true);
  };
  const handleDrawerClose = () => {
    setOpenDrawer(false);
  };


  const [openSelector, setOpenSelector] = React.useState(false);
  const handleCloseSelector = (value) => {
    if (value) {
      setOpenSelector(false);
      addItem(key, value);
      goToNext(openSelector);
    }
  };


  const [openNumber, setOpenNumber] = React.useState(false);
  const handleCloseNumber = (value) => {
    setOpenNumber(false);
    if (value) {
      goToNext(openNumber);
    }
  };


  const [openItem, setOpenItem] = React.useState("");
  const handleClickItem = (item) => setOpenItem(item);
  const handleCloseItem = () => setOpenItem("");


  const goToNext = (newId) => {
    if (newId) {
      setProgress(key, newId);
      navigate(`/${series}/${title}/${character}?id=${newId}`);
    } else {
      setProgress(key, "1");
      navigate(`/${series}`);
    }
    window.scrollTo(0, 0);
  };


  React.useEffect(() => {
    if (!params.get("id")) {
      const progress = getProgress(key);
      goToNext(progress);
    }
  });


  paragraph.addItems && addItems(key, paragraph.addItems);
  paragraph.chooseItems && removeItems(key, paragraph.chooseItems);
  paragraph.removeItems && removeItems(key, paragraph.removeItems);


  const inventory = getInventory(key);

  const nextParagraphs = [...paragraph.nextParagraphs
    .filter((nextParagraph) => !nextParagraph.condition
    || nextParagraph.condition === character
    || nextParagraph.condition === "hidden"
    || inventory.includes(nextParagraph.condition)
  )].map((nextParagraph) => {
    return {
      ...nextParagraph,
      "label": nextParagraph.condition === "hidden" ? "N° ?" : nextParagraph.identifier
    };
  });

  if (nextParagraphs.length === 0) {
    nextParagraphs.push({ "label": "FIN !" });
  } else if (nextParagraphs.length === 1) {
    Object.assign(nextParagraphs[0], { "label": ">" });
  }


  const selectParagraph = (newId) => {
    if (!newId) {
      goToNext(newId);
    }
    else if (paragraph.nextParagraphs.find(p => p.identifier ===  newId).condition === "hidden") {
      setOpenNumber(newId);
    } else if (paragraph.chooseItems) {
      if (paragraph.chooseItems.length === 1) {
        addItem(key, paragraph.chooseItems[0]);
        goToNext(newId);
      } else {
        setOpenSelector(newId);
      }
    }
    else {
      goToNext(newId);
    }
  };


  return (
    <Grid item xs={12} md={12}>
      <Drawer
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
          },
        }}
        variant="persistent"
        anchor="left"
        open={openDrawer}
      >
        <DrawerHeader>
          <IconButton onClick={handleDrawerClose}>
            {theme.direction === 'ltr' ? <Close /> : <Close />}
          </IconButton>
        </DrawerHeader>
        <Divider />
        <List>
          {inventory.map((item, index) => (<div key={index}>
            <ListItem button>
              <ListItemText primary={item} onClick={() => handleClickItem(item)} />
            </ListItem>
            <Divider />
          </div>))}
        </List>
      </Drawer>
      <Card open={openDrawer}
        sx={{
          display: 'flex',
          flexDirection: {
            xs: "column",
            sm: "row"
          },
          backgroundColor: "#CECDC8",
          marginBottom: "64px",
          minHeight: window.innerHeight - 80,
          marginTop: "5px",
        }}>
        <DrawerHeader />
        <CardContent sx={{ flex: 1 }} onClick={handleDrawerClose}>

          <Typography component="h1" variant="h3" color="inherit" gutterBottom>
            {paragraph.title}
          </Typography>

          {paragraph.texts.map((text, id) =>
          (<Typography key={id} variant="h5" color="inherit" paragraph>
            {text}
          </Typography>)
          )}
        </CardContent>

        <CardContent sx={{
          flex: 1,
          display: {
            xs: "block",
            sm: paragraph.image ? "block" : "none"
          },
          left: {
            xs: "inherit",
            sm: "50%"
          },
          width: {
            xs: "100%",
            sm: "50%"
          },
          minHeight: {
            xs: window.innerHeight - 100,
            sm: window.innerHeight - 100
          }
        }} onClick={handleDrawerClose}>
          <CardMedia
            component="div"
            sx={{
              height: window.innerHeight - 100,
              width: "100%",
              backgroundSize: "contain",
              backgroundPosition: "top",
            }}
            image={paragraph.image}
            alt={paragraph.legend}
          />
          <Typography variant="h6" component="div">
            {paragraph.legend}
          </Typography>
        </CardContent>
      </Card>
      <Selector
        items={paragraph.chooseItems}
        openSelector={Boolean(openSelector)}
        onCloseSelector={handleCloseSelector}
      />
      <Number
        hidden={openNumber}
        openNumber={Boolean(openNumber)}
        onCloseNumber={handleCloseNumber}
      />
      <Item
        item={openItem}
        openItem={Boolean(openItem)}
        onCloseItem={handleCloseItem}
      />
      <Paper sx={{ position: 'fixed', bottom: 0, left: 0, right: 0 }} elevation={3}>
        <AppBar position="static" style={{ backgroundColor: "#989898", bottom: 0 }} open={openDrawer}>
          <Toolbar>
            <Button
              color="inherit"
              style={{ left: 0, height: "100%", backgroundColor: "#340029", position: "absolute" }}
              aria-label="open drawer"
              onClick={handleDrawerOpen}
              edge="start"
              sx={{
                mr: 2,
                '& .MuiIcon-root': { height: '100%', width: '100%' },
                ...(openDrawer && { display: 'none' })
              }}
            >
              <Icon>
                <img src="/logo-weekend.svg" style={{ height: "100%", width: "100%" }} alt="" />
              </Icon>
            </Button>
            <div style={{ textAlign: "center", width: "100%", visibility: openDrawer ? "hidden" : "visible" }}>
              {nextParagraphs.map(({ identifier, label }, id) =>
              (<Button style={{ margin: 2, backgroundColor: "#340029" }} key={id} variant="contained" onClick={() => selectParagraph(identifier)}>
                {label}
              </Button>)
              )}
            </div>
          </Toolbar>
        </AppBar>
      </Paper>
    </Grid>
  );
};

export default Paragraph;