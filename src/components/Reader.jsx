import { use, useEffect, useState } from 'react';
import { Link as RouterLink, Navigate, useNavigate, useParams, useSearchParams } from 'react-router';

import ArrowBack from '@mui/icons-material/ArrowBack';
import Backpack from '@mui/icons-material/BackpackOutlined';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { applyParagraph, findParagraph, getChoices } from '../core/game';
import { clearInventory, getInventory, saveInventory } from '../core/inventory';
import { bookPath, getCharacters, loadBook } from '../core/library';
import { clearProgress, getProgress, setProgress } from '../core/progress';
import InventorySheet from './InventorySheet';
import ItemDialog from './ItemDialog';
import ItemPicker from './ItemPicker';
import NotFound from './NotFound';
import NumberDialog from './NumberDialog';

const ChoiceBar = ({ choices, itemCount, onChoice, onOpenBag }) => (
  <Paper
    component="nav"
    aria-label="Suite de l'histoire"
    square
    elevation={8}
    sx={{
      position: 'sticky',
      bottom: 0,
      mx: -2,
      mt: 'auto',
      px: 1.5,
      pt: 1,
      pb: 'max(8px, env(safe-area-inset-bottom))',
      bgcolor: 'grey.500',
      display: 'flex',
      alignItems: 'center',
      gap: 1,
    }}
  >
    <IconButton
      onClick={onOpenBag}
      aria-label={`Ouvrir mon sac (${itemCount} objet${itemCount > 1 ? 's' : ''})`}
      sx={{ bgcolor: 'primary.main', color: 'common.white', borderRadius: 2, width: 52, height: 52,
        '&:hover': { bgcolor: 'primary.dark' } }}
    >
      <Badge badgeContent={itemCount} color="secondary" showZero={false}>
        <Backpack />
      </Badge>
    </IconButton>
    <Box sx={{ flex: 1, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}>
      {choices.map((choice) => (
        <Button
          key={choice.end ? 'end' : `${choice.identifier}-${choice.hidden}`}
          variant="contained"
          onClick={() => onChoice(choice)}
          aria-label={
            choice.end
              ? "Terminer l'aventure"
              : choice.hidden
                ? 'Saisir un numéro de paragraphe'
                : choice.label === '>'
                  ? 'Continuer'
                  : `Aller au paragraphe ${choice.identifier}`
          }
          sx={{ minWidth: 56, fontSize: '1.05rem' }}
        >
          {choice.label}
        </Button>
      ))}
    </Box>
  </Paper>
);

const Page = ({ paragraph, storageKey, basePath, seriesPath, bookTitle, character }) => {
  const navigate = useNavigate();

  // Objets gagnés / perdus en arrivant ici. Calculé une fois par paragraphe (la page est
  // remontée à chaque changement de numéro) et enregistré dans l'effet ci-dessous.
  const [inventory] = useState(() => applyParagraph(getInventory(storageKey), paragraph));
  const [dialog, setDialog] = useState(null);
  const [bagOpen, setBagOpen] = useState(false);

  useEffect(() => {
    saveInventory(storageKey, inventory);
    setProgress(storageKey, paragraph.identifier);
    window.scrollTo(0, 0);
  }, [storageKey, inventory, paragraph.identifier]);

  const choices = getChoices(paragraph, inventory, character);
  const goTo = (id) => navigate(`${basePath}?id=${encodeURIComponent(id)}`);

  const finish = () => {
    clearProgress(storageKey);
    clearInventory(storageKey);
    navigate(seriesPath);
  };

  const restart = () => {
    clearProgress(storageKey);
    clearInventory(storageKey);
    setDialog(null);
    setBagOpen(false);
    navigate(basePath);
  };

  const onChoice = (choice) => {
    if (choice.end) return finish();
    if (choice.hidden) return setDialog({ type: 'number', target: choice.identifier });

    const toChoose = paragraph.chooseItems ?? [];
    if (toChoose.length === 1) {
      saveInventory(storageKey, [...inventory, toChoose[0]]);
      return goTo(choice.identifier);
    }
    if (toChoose.length > 1) return setDialog({ type: 'pick', target: choice.identifier });
    return goTo(choice.identifier);
  };

  const hasImage = Boolean(paragraph.image);

  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', pt: 1 }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <IconButton
          component={RouterLink}
          to={seriesPath}
          aria-label="Retour à la liste des livres"
          edge="start"
          sx={{ color: 'common.white', bgcolor: 'rgba(0,0,0,.35)' }}
        >
          <ArrowBack />
        </IconButton>
        <Typography variant="subtitle2" sx={{ color: 'common.white', textShadow: '0 1px 3px #000' }} noWrap>
          {bookTitle} · {character}
        </Typography>
      </Stack>

      <Paper
        component="article"
        sx={{
          p: { xs: 2, sm: 3 },
          mb: 2,
          display: 'grid',
          gap: 3,
          gridTemplateColumns: { xs: '1fr', md: hasImage ? 'minmax(0, 1fr) 320px' : '1fr' },
          alignItems: 'start',
        }}
      >
        <Box>
          <Typography variant="overline" color="text.secondary">
            Paragraphe {paragraph.identifier}
          </Typography>
          {paragraph.title && (
            <Typography
              component="h1"
              variant="h4"
              gutterBottom
              sx={{ fontSize: { xs: '1.6rem', sm: '2.125rem' } }}
            >
              {paragraph.title}
            </Typography>
          )}
          {paragraph.texts.map((text, index) => (
            <Typography key={index} variant="story" component="p" className="story-text" sx={{ mb: 2 }}>
              {text}
            </Typography>
          ))}
        </Box>

        {hasImage && (
          <Box component="figure" sx={{ m: 0, textAlign: 'center', position: { md: 'sticky' }, top: { md: 16 } }}>
            <Box
              component="img"
              src={paragraph.image}
              alt={paragraph.legend ?? ''}
              sx={{ maxWidth: '100%', height: 'auto', borderRadius: 1 }}
            />
            {paragraph.legend && (
              <Typography component="figcaption" variant="caption" sx={{ display: 'block', mt: 1 }}>
                {paragraph.legend}
              </Typography>
            )}
          </Box>
        )}
      </Paper>

      <ChoiceBar
        choices={choices}
        itemCount={inventory.length}
        onChoice={onChoice}
        onOpenBag={() => setBagOpen(true)}
      />

      <InventorySheet
        open={bagOpen}
        items={inventory}
        onClose={() => setBagOpen(false)}
        onSelect={(item) => setDialog({ type: 'item', item })}
        onRestart={() => setDialog({ type: 'restart' })}
      />

      {dialog?.type === 'item' && <ItemDialog item={dialog.item} onClose={() => setDialog(null)} />}

      {dialog?.type === 'pick' && (
        <ItemPicker
          items={paragraph.chooseItems}
          onCancel={() => setDialog(null)}
          onPick={(item) => {
            saveInventory(storageKey, [...inventory, item]);
            setDialog(null);
            goTo(dialog.target);
          }}
        />
      )}

      {dialog?.type === 'number' && (
        <NumberDialog
          expected={dialog.target}
          onCancel={() => setDialog(null)}
          onValid={() => {
            setDialog(null);
            goTo(dialog.target);
          }}
        />
      )}

      {dialog?.type === 'restart' && (
        <Dialog open onClose={() => setDialog(null)} aria-labelledby="restart-title">
          <DialogTitle id="restart-title">Recommencer le livre ?</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Ta progression et ton sac seront effacés pour ce personnage.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialog(null)}>Annuler</Button>
            <Button color="error" onClick={restart}>
              Recommencer
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};

const Reader = () => {
  const { series, title, character } = useParams();
  const [params] = useSearchParams();

  const book = use(loadBook(series, title));
  if (!book) return <NotFound message="Ce livre n'est pas encore disponible." />;
  if (!getCharacters(series).some((c) => c.title === character)) {
    return <NotFound message="Ce personnage n'existe pas dans cette série." />;
  }

  // Même clé qu'avant la refonte : les sauvegardes existantes restent valides.
  const storageKey = `/${series}/${title}/${character}`;
  const basePath = bookPath(series, title, character);
  const seriesPath = bookPath(series);

  const id = params.get('id');
  if (!id) {
    return <Navigate replace to={`${basePath}?id=${encodeURIComponent(getProgress(storageKey))}`} />;
  }

  const paragraph = findParagraph(book, id);
  if (!paragraph) {
    // Sauvegarde obsolète ou lien erroné : on propose de repartir du début.
    return (
      <Paper sx={{ p: 3, my: 2 }}>
        <Stack spacing={2} alignItems="flex-start">
          <Typography component="h1" variant="h5">
            Paragraphe introuvable
          </Typography>
          <Typography>Le paragraphe {id} n'existe pas dans ce livre.</Typography>
          <Button
            variant="contained"
            onClick={() => {
              clearProgress(storageKey);
              clearInventory(storageKey);
              window.location.assign(basePath);
            }}
          >
            Recommencer au début
          </Button>
        </Stack>
      </Paper>
    );
  }

  return (
    <Page
      key={`${storageKey}#${paragraph.identifier}`}
      paragraph={paragraph}
      storageKey={storageKey}
      basePath={basePath}
      seriesPath={seriesPath}
      bookTitle={title}
      character={character}
    />
  );
};

export default Reader;
