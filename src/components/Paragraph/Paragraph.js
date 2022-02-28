import { useParams, useSearchParams, useNavigate } from "react-router-dom";

import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import BottomNavigation from '@mui/material/BottomNavigation';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';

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

  const book = require(`../../core/books/${series}/${title}.json`);

  const id = params.get("id");
  const paragraph = getParagraphById(book, id);
  const nextParagraphs = [...paragraph.nextParagraphs
    .filter((nextParagraph) => !nextParagraph.character || nextParagraph.character === character)
  ];
  if (nextParagraphs.length === 0) {
    nextParagraphs.push({});
  }

  const selectParagraph = (newId) => {
    if (newId) {
      navigate(`/${series}/${title}/${character}?id=${newId}`);
    } else {
      navigate(`/${series}`);
    }
    window.scrollTo(0, 0);
  };

  return (
    <Grid item xs={12} md={12}>
      <Card sx={{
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
        <CardContent sx={{ flex: 1 }}>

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
        }}>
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
          <Typography style={{ backgroundColor: "#CECDC8" }} variant="h6" component="div">
            {paragraph.legend}
          </Typography>
        </CardContent>
      </Card>

      <Paper sx={{ position: 'fixed', bottom: 0, left: 0, right: 0 }} elevation={3}>
        <BottomNavigation>
          {nextParagraphs.map(({identifier}, id) =>
          (<Button style={{ margin: 2 }} key={id} variant="contained" onClick={() => selectParagraph(identifier)}>
            {nextParagraphs.length === 1 ? ">>" : identifier}
          </Button>)
          )}
        </BottomNavigation>
      </Paper>
    </Grid>
  );
};

export default Paragraph;