import React from 'react';
import Navbar from './Navbar';
import { useTheme } from '../context/ThemeContext';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <main className="w-full h-full">
        {children}
      </main>
    </div>
  );
};

export default Layout;
