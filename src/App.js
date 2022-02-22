import React, { useState } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import { createTheme, ThemeProvider } from '@mui/material/styles';

import Paragraph from './components/Paragraph';
import book from "./core/books/Week-End d'Enfer - Reflets Mortels.json";
import './App.css';

const getParagraphById = (id) => {
  for (let chapter of book.chapters) {
    for (let paragraph of chapter.paragraphs) {
      if (paragraph.identifier === id) {
        const title = chapter.paragraphs.indexOf(paragraph) === 0 ? chapter.title : null;
        return { title, ...paragraph };
      }
    }
  }
};

const theme = createTheme();

const App = () => {

  const [paragraph, setParagraph] = useState();

  const onChange = (id) => {
    const newParagraph = getParagraphById(id);
    setParagraph(newParagraph);
    window.scrollTo(0, 0)
  };

  if (!paragraph) {
    onChange("1");
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg">
        {/* <Header title="Blog" /> */}
        <main className="App">
          <Paragraph paragraph={paragraph} onChange={onChange}></Paragraph>
        </main>
      </Container>
      {/* <Footer
        title="Footer"
        description="Something here to give the footer a purpose!"
      /> */}
    </ThemeProvider>
  );
};

export default App;
