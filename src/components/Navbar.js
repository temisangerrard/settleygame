import React from "react";
import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

const Navbar = () => {
  return (
    <nav className="bg-white dark:bg-gradient-to-r dark:from-purple-900/90 dark:to-gray-900 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <img
              src="https://res.cloudinary.com/dlfbw1snm/image/upload/v1764335566/settley-Icon_mtj6c1.png"
              alt="Settley"
              className="h-8"
            />
            <span className="text-xl text-gray-900 dark:text-white settley-brand">
              Settley.
            </span>
          </Link>

          <div className="flex items-center space-x-4">
            <Link to="/dashboard" className="nav-link">
              Dashboard
            </Link>
            <Link to="/properties" className="nav-link">
              Properties
            </Link>
            <Link to="/settings" className="nav-link">
              Settings
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
