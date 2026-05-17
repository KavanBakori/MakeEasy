import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import PinLock from './components/PinLock';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Goals from './pages/Goals';
import Blog from './pages/Blog';
import LongTerm from './pages/LongTerm';
import Creative from './pages/Creative';
import Builder from './pages/Builder';

function App() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      setIsUnlocked(true);
    }
    setChecking(false);
  }, []);

  if (checking) return null;

  if (!isUnlocked) {
    return <PinLock onUnlock={() => setIsUnlocked(true)} />;
  }

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/long-term" element={<LongTerm />} />
          <Route path="/creative" element={<Creative />} />
          <Route path="/builder" element={<Builder />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
