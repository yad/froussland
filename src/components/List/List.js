import { useParams, useNavigate } from "react-router-dom";

import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';

import allSeries from "../../core/books/series.json";
import allBooks from "../../core/books/books.json";
import allCharacters from "../../core/books/characters.json";

const List = () => {
    const navigate = useNavigate();

    const { series, title, character } = useParams();

    const collection = [];

    if (character) {
        // not used
    } else if (title) {
        collection.push(...allCharacters.filter((book) => book.series === series));
    } else if (series) {
        collection.push(...allBooks.filter((book) => book.series === series));
    } else {
        collection.push(...allSeries);
    }

    const onClick = (item) => {
        if (character) {
            // not used
        } else if (title) {
            navigate(`/${series}/${title}/${item.title}?id=1`);
        } else if (series) {
            navigate(`/${series}/${item.title}`);
        } else {
            navigate(`/${item.title}/`);
        }
    };

    return (
        <Grid item xs={12} md={12}>
            {collection.map((item, id) =>
            (<CardActionArea key={id} disabled={!item.enabled} component="a" onClick={() => onClick(item)}>
                <Card sx={{ display: 'flex' }} style={{backgroundColor: "#CECDC8"}}>
                    <CardMedia
                        component="img"
                        style={{ filter: `grayscale(${(item.enabled ? 0 : 1)})`, margin: "3px" }}
                        sx={{ width: 160 }}
                        image={item.image}
                        alt={item.imageLabel}
                    />
                    <CardContent sx={{ flex: 1 }}>
                        <Typography component="h2" variant="h5">
                            {item.title}
                        </Typography>
                        <Typography variant="subtitle1" paragraph>
                            {item.description}
                        </Typography>
                    </CardContent>
                </Card>
            </CardActionArea>)
            )}
        </Grid>
    );
}

export default List;