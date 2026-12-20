import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import App from './App';
import ItemPicker from './components/ItemPicker';
import NumberDialog from './components/NumberDialog';

// Le lecteur suspend pendant le chargement du livre : React 19 exige un act asynchrone.
const renderAt = async (path) => {
  await act(async () => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    );
  });
};

const book = '/Week-End%20d\'Enfer/Le%20Cauchemar%20de%20Mme%20Henry/Mimi%20Merlin';

describe('navigation', () => {
  it('liste les séries puis les livres', async () => {
    const user = userEvent.setup();
    await renderAt('/');
    await user.click(await screen.findByRole('link', { name: /Week-End d'Enfer/ }));
    expect(await screen.findByRole('heading', { name: "Week-End d'Enfer" })).toBeInTheDocument();
    expect(screen.getAllByText('Bientôt disponible').length).toBeGreaterThan(0);
  });

  it('affiche une page claire pour une adresse inconnue', async () => {
    await renderAt('/nimporte/quoi/du/tout');
    expect(await screen.findByText("Cette page n'existe pas.")).toBeInTheDocument();
  });

  it("signale un livre pas encore disponible au lieu de planter", async () => {
    await renderAt("/Week-End%20d'Enfer/Voix%20sans%20issue/Mimi%20Merlin?id=1");
    expect(await screen.findByText(/pas encore disponible/)).toBeInTheDocument();
  });
});

describe('lecteur', () => {
  it('reprend à la progression sauvegardée', async () => {
    localStorage.setItem(`progress--/Week-End d'Enfer/Le Cauchemar de Mme Henry/Mimi Merlin`, '2');
    await renderAt(book);
    expect(await screen.findByText('Paragraphe 2')).toBeInTheDocument();
  });

  it('ne plante pas sur un paragraphe inexistant', async () => {
    await renderAt(`${book}?id=99999`);
    expect(await screen.findByText('Paragraphe introuvable')).toBeInTheDocument();
  });

  it('avance, enregistre la progression et remplit le sac', async () => {
    const user = userEvent.setup();
    await renderAt(`${book}?id=1`);
    await screen.findByText('Paragraphe 1');

    await waitFor(() => {
      const bag = JSON.parse(
        localStorage.getItem(`inventory--/Week-End d'Enfer/Le Cauchemar de Mme Henry/Mimi Merlin`),
      );
      expect(bag).toContain('Tazer');
    });

    await user.click(screen.getByRole('button', { name: /Continuer|Aller au paragraphe/ }));
    await waitFor(() =>
      expect(
        localStorage.getItem(`progress--/Week-End d'Enfer/Le Cauchemar de Mme Henry/Mimi Merlin`),
      ).not.toBe('1'),
    );
  });

});

describe('sélecteurs', () => {
  it("ItemPicker se ferme sans choix (Échap) et renvoie l'objet choisi", async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    const onCancel = vi.fn();
    render(<ItemPicker items={['Bocal', 'Tube à essai']} onPick={onPick} onCancel={onCancel} />);

    await user.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Bocal' }));
    expect(onPick).toHaveBeenCalledWith('Bocal');
  });

  it('NumberDialog reste ouvert tant que le numéro est faux', async () => {
    const user = userEvent.setup();
    const onValid = vi.fn();
    render(<NumberDialog expected="185" onValid={onValid} onCancel={() => {}} />);

    await user.type(screen.getByLabelText('N° ?'), '184');
    await user.click(screen.getByRole('button', { name: 'Valider' }));
    expect(screen.getByText("Ce n'est pas le bon numéro.")).toBeInTheDocument();
    expect(onValid).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText('N° ?'));
    await user.type(screen.getByLabelText('N° ?'), '185');
    await user.click(screen.getByRole('button', { name: 'Valider' }));
    expect(onValid).toHaveBeenCalled();
  });
});
