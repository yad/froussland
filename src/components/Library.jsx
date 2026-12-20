import { Link as RouterLink, useParams } from 'react-router';

import ArrowBack from '@mui/icons-material/ArrowBack';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import {
  bookPath,
  findBook,
  findSeries,
  getBooks,
  getCharacters,
  getSeries,
} from '../core/library';
import NotFound from './NotFound';

const Cover = ({ src, alt, disabled }) => (
  <Box
    component="img"
    src={src}
    alt={alt}
    loading="lazy"
    sx={{
      width: { xs: 96, sm: 140 },
      flexShrink: 0,
      objectFit: 'cover',
      alignSelf: 'stretch',
      filter: disabled ? 'grayscale(1)' : 'none',
    }}
  />
);

const Entry = ({ item, to }) => {
  const disabled = !item.enabled;
  const content = (
    <Box sx={{ display: 'flex', width: '100%' }}>
      <Cover src={item.image} alt="" disabled={disabled} />
      <CardContent sx={{ flex: 1, minWidth: 0 }}>
        <Typography component="h2" variant="h6" gutterBottom>
          {item.title}
        </Typography>
        <Typography variant="body2" className="story-text" sx={{ mb: disabled ? 1 : 0 }}>
          {item.description}
        </Typography>
        {disabled && <Chip size="small" label="Bientôt disponible" />}
      </CardContent>
    </Box>
  );

  return (
    <Card sx={disabled ? { color: 'text.secondary' } : undefined}>
      {disabled ? (
        <Box aria-disabled="true">{content}</Box>
      ) : (
        <CardActionArea component={RouterLink} to={to}>
          {content}
        </CardActionArea>
      )}
    </Card>
  );
};

const Library = () => {
  const { series, title } = useParams();

  let heading;
  let items;
  let backTo = null;
  let buildPath;

  if (title) {
    const book = findBook(series, title);
    if (!book) return <NotFound />;
    heading = `${book.title} · Choisis ton personnage`;
    items = getCharacters(series);
    backTo = bookPath(series);
    buildPath = (item) => bookPath(series, title, item.title);
  } else if (series) {
    if (!findSeries(series)) return <NotFound />;
    heading = series;
    items = getBooks(series);
    backTo = '/';
    buildPath = (item) => bookPath(series, item.title);
  } else {
    heading = "Frouss' Land";
    items = getSeries();
    buildPath = (item) => bookPath(item.title);
  }

  return (
    <Stack component="section" spacing={2} sx={{ py: 2 }}>
      <Stack direction="row" alignItems="center" spacing={1}>
        {backTo && (
          <IconButton
            component={RouterLink}
            to={backTo}
            aria-label="Retour"
            edge="start"
            sx={{ color: 'common.white', bgcolor: 'rgba(0,0,0,.35)' }}
          >
            <ArrowBack />
          </IconButton>
        )}
        <Typography component="h1" variant="h5" sx={{ color: 'common.white', textShadow: '0 1px 4px #000' }}>
          {heading}
        </Typography>
      </Stack>
      {items.map((item) => (
        <Entry key={item.title} item={item} to={buildPath(item)} />
      ))}
    </Stack>
  );
};

export default Library;
