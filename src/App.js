import React from 'react';
import { useNavigate } from "react-router-dom";

import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Routes, Route } from "react-router-dom";

import Books from './components/Books';
import Paragraph from './components/Paragraph';

import series from "./core/books/series.json";
import books from "./core/books/books.json";

import './App.css';

const theme = createTheme();

const App = () => {
  const navigate = useNavigate();

  const selectSeries = (newSeries) => {
    navigate(`/${newSeries.title}/`);
  };

  const selectBook = (newBook) => {
    console.log(newBook);
    navigate(`/${newBook.series}/${newBook.title}?id=1`);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg">
        {/* <Header title="Blog" /> */}
        <main className="App">
          <Routes>
            <Route path="/:series/:title" element={<Paragraph></Paragraph>} />
            <Route path="/:series" element={<Books books={books} onClick={selectBook}></Books>} />
            <Route path="/" element={<Books books={series} onClick={selectSeries}></Books>} />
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
