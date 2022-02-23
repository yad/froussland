import React, { useState } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { useSearchParams, useNavigate } from "react-router-dom";
import { Routes, Route } from "react-router-dom";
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

  const navigate = useNavigate();
  let [params] = useSearchParams();

  const onChange = (id) => {
    const newParagraph = getParagraphById(id);
    setParagraph(newParagraph);
    navigate(`/paragraph?id=${id}`);
    window.scrollTo(0, 0)
  };

  if (!paragraph) {
    const id = params.get("id") || 1;
    onChange(id.toString());
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg">
        {/* <Header title="Blog" /> */}
        <main className="App">
        <Routes>
        <Route path="/" element={<Paragraph paragraph={paragraph} onChange={onChange}></Paragraph>}>
          {/* <Route index element={<Home />} /> */}
          <Route path="paragraph" element={<Paragraph paragraph={paragraph} onChange={onChange}></Paragraph>} />
          {/* <Route path="dashboard" element={<Dashboard />} /> */}
          {/* <Route path="*" element={<NoMatch />} /> */}
        </Route>
      </Routes>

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
