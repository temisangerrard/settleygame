import React from 'react';
import GameBoard from './components/GameBoard';
import LandingScreen from './components/LandingScreen';
import HelpPage from './components/HelpPage';
import LoginForm from './components/LoginForm';
import PortfolioScreen from './components/PortfolioScreen';
import { Card, CardContent } from './components/card';
import { Routes, Route } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import WatchScreen from './components/WatchScreen';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import './styles/globals.css';

// Simple Button component (used by other components)
export const Button = ({ type, className, disabled, children, onClick }) => (
  <button
    type={type}
    className={className}
    disabled={disabled}
    onClick={onClick}
  >
    {children}
  </button>
);

function App() {
  return (
    <ThemeProvider>
      <Routes>
        {/* Landing page without layout/header */}
        <Route path="/landing" element={<LandingScreen />} />
        
        {/* Root redirects to landing */}
        <Route path="/" element={<LandingScreen />} />
        
        {/* All other routes with layout/header */}
        <Route path="/*" element={
          <Layout>
            <Routes>
              <Route path="/login" element={<LoginForm />} />
              <Route path="/game" element={<GameBoard />} />
              <Route path="/help" element={<HelpPage />} />
              <Route path="/portfolio" element={<PortfolioScreen />} />
              <Route path="/watch" element={<WatchScreen />} />
            </Routes>
          </Layout>
        } />
      </Routes>
    </ThemeProvider>
  );
}

export default App;