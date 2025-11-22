import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dice1, Dice5, Chrome, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '../App';
import ThemeToggle from './ThemeToggle';

const LoginForm = ({ onBack }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRolling, setIsRolling] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (username && password) {
      setIsRolling(true);
      setTimeout(() => {
        setIsRolling(false);
        localStorage.setItem('hasSeenOnboarding', 'true');
        navigate('/game');
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#EDE9FF] dark:bg-gray-900 flex items-center justify-center p-4 transition-colors">
      <div className="w-full max-w-md">
        <div className="relative bg-white dark:bg-gradient-to-br dark:from-purple-900 dark:to-gray-900 rounded-3xl shadow-lg p-8 transition-all">
          
          {/* Back Button */}
          {onBack && (
            <button
              onClick={onBack}
              className="absolute top-4 left-4 p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          <ThemeToggle />
          
          {/* Animated corners - adjusted for dark mode */}
          <motion.div 
            className="absolute -top-2 -right-2 w-24 h-24 bg-[#FFD700] dark:bg-purple-400 rounded-full blur-xl opacity-60"
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 90, 0]
            }}
            transition={{ 
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute -bottom-2 -left-2 w-24 h-24 bg-[#4ADE80] dark:bg-purple-600 rounded-full blur-xl opacity-60"
            animate={{ 
              scale: [1.2, 1, 1.2],
              rotate: [0, -90, 0]
            }}
            transition={{ 
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />

          {/* Logo */}
          <motion.div 
            className="flex items-center justify-center mb-8"
            initial={{ y: -20 }}
            animate={{ y: 0 }}
            transition={{ type: "spring", bounce: 0.5 }}
          >
            <img src="/images/settley-Icon.png" alt="Settley" className="h-12" />
          </motion.div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <input
                type="email"
                placeholder="Email"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-4 rounded-xl border border-purple-100 dark:border-purple-500/20 bg-white dark:bg-gray-900/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:focus:ring-purple-400/20 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500"
              />
            </motion.div>
            
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-4 rounded-xl border border-purple-100 dark:border-purple-500/20 bg-white dark:bg-gray-900/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:focus:ring-purple-400/20 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500"
              />
            </motion.div>

            {/* Button */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <Button 
                type="submit" 
                className="w-full p-4 bg-[#6B46C1] dark:bg-purple-500 text-white rounded-xl flex items-center justify-center text-lg font-medium hover:bg-[#5B3AA6] dark:hover:bg-purple-400 transition-all hover:scale-105"
                disabled={isRolling}
              >
                {isRolling ? (
                  <motion.div
                    animate={{ 
                      rotate: 360,
                      scale: [1, 1.2, 1]
                    }}
                    transition={{ 
                      duration: 1, 
                      repeat: Infinity, 
                      ease: "linear" 
                    }}
                  >
                    <Dice5 className="w-6 h-6" />
                  </motion.div>
                ) : (
                  <motion.div
                    className="flex items-center"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Dice1 className="w-6 h-6 mr-2" />
                    Roll to Start Your Adventure!
                  </motion.div>
                )}
              </Button>
            </motion.div>

            {/* Social Login */}
            <div className="mt-8 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-300 mb-4">Or sign in with</p>
              <motion.button 
                type="button"
                className="p-3 rounded-lg border border-gray-200 dark:border-purple-500/20 hover:bg-gray-50 dark:hover:bg-purple-800/20 transition-all"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Chrome className="w-5 h-5 text-gray-600 dark:text-purple-300" />
              </motion.button>
            </div>

            {/* Bottom Text */}
            <motion.div 
              className="mt-8"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <p className="text-center text-purple-600 dark:text-purple-300 font-medium bg-purple-50 dark:bg-purple-900/20 py-4 rounded-xl hover:bg-purple-100 dark:hover:bg-purple-800/30 transition-colors">
                Ready to build your empire and become a property tycoon?
              </p>
            </motion.div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
