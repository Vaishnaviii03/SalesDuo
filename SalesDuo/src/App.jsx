import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Result from './pages/Result';
import History from './pages/History';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/result/:asin/:id?" element={<Result />} />
        <Route path="/history/:asin" element={<History />} />
      </Routes>
    </BrowserRouter>
  );
}
