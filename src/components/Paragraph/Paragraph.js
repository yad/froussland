import * as React from 'react';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import BottomNavigation from '@mui/material/BottomNavigation';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';


const Paragraph = (props) => {
  const { paragraph, onChange } = props;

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
          }
        }}>
          <CardMedia
            component="img"
            sx={{
              maxHeight: window.innerHeight - 100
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
          {paragraph.next.map((next, id) =>
          (<Button style={{ margin: 2 }} key={id} variant="contained" onClick={() => onChange(next)}>
            {next}
          </Button>)
          )}
        </BottomNavigation>
      </Paper>
    </Grid>
  );
};

export default Paragraph;