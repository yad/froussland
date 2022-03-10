import React from 'react';

import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Routes, Route } from "react-router-dom";

import List from './components/List';
import Paragraph from './components/Paragraph';

import './App.css';

const theme = createTheme();

const App = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg">
        <main className="App">
          <Routes>
            <Route path="/:series/:title/:character" element={<Paragraph/>} />
            <Route path="/:series/:title" element={<List/>} />
            <Route path="/:series" element={<List/>} />
            <Route path="/" element={<List/>} />
          </Routes>
        </main>
      </Container>
    </ThemeProvider>
  );
};

export default App;
