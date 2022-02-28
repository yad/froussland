import React from 'react';

import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Routes, Route } from "react-router-dom";

import Books from './components/Books';
import Paragraph from './components/Paragraph';

import './App.css';

const theme = createTheme();

const App = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg">
        {/* <Header title="Blog" /> */}
        <main className="App">
          <Routes>
            <Route path="/:series/:title/:character" element={<Paragraph></Paragraph>} />
            <Route path="/:series/:title" element={<Books></Books>} />
            <Route path="/:series" element={<Books></Books>} />
            <Route path="/" element={<Books></Books>} />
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
