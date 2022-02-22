import * as React from 'react';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Button from '@mui/material/Button';


function Paragraph(props) {
  const { paragraph, onChange } = props;

  console.log(paragraph.image)

  return (

    <Grid item xs={12} md={12}>
      <CardActionArea component="a" href="#">
        <Card sx={{ display: 'flex' }}>
          <CardContent sx={{ flex: 1 }}>

            <Typography component="h1" variant="h3" color="inherit" gutterBottom>
              {paragraph.title}
            </Typography>

            {paragraph.texts.map((text, id) =>
              (<Typography key={id} variant="h5" color="inherit" paragraph>
                {text}
              </Typography>)
            )}

            {paragraph.next.map((next, id) =>
              (<Button style={{ margin: 2 }} key={id} variant="contained" onClick={() => onChange(next)}>
                {next}
              </Button>)
            )}

          </CardContent>
          <CardMedia
            component="img"
            sx={{ width: 320, display: { xs: 'none', sm: 'block' } }}
            image={paragraph.image}
            alt={paragraph.legend}
          />
        </Card>
      </CardActionArea>
    </Grid>
  );
}

export default Paragraph;