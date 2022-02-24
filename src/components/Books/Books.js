import { useParams } from "react-router-dom";

import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';

const Books = (props) => {
    const { books, onClick } = props;

    const { series } = useParams();

    return (
        <Grid item xs={12} md={12}>
            {books.filter((book) => !series || (book.series === series)).map((book, id) =>
            (<CardActionArea key={id} disabled={!book.enabled} component="a" onClick={() => onClick(book)}>
                <Card sx={{ display: 'flex' }}>
                    <CardMedia
                        component="img"
                        style={{ filter: `grayscale(${(book.enabled ? 0 : 1)})` }}
                        sx={{ width: 160 }}
                        image={book.image}
                        alt={book.imageLabel}
                    />
                    <CardContent sx={{ flex: 1 }}>
                        <Typography component="h2" variant="h5">
                            {book.title}
                        </Typography>
                        <Typography variant="subtitle1" paragraph>
                            {book.description}
                        </Typography>
                    </CardContent>
                </Card>
            </CardActionArea>)
            )}
        </Grid>
    );
}

export default Books;