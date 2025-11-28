import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dice1, Dice5, Chrome, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "../App";
import ThemeToggle from "./ThemeToggle";

const LoginForm = ({ onBack }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isRolling, setIsRolling] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (username && password) {
      setIsRolling(true);
      setTimeout(() => {
        setIsRolling(false);
        localStorage.setItem("hasSeenOnboarding", "true");
        navigate("/game");
      }, 2000);
    }
  };

  return (
    <div className="fixed inset-0 w-full h-full bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-slate-900 overflow-hidden m-0 p-0">
      {/* Playful floating elements - distributed across full viewport */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
        {/* Top left quadrant */}
        <div className="absolute top-[5%] left-[5%] w-32 h-32 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-2xl rotate-12 opacity-20 animate-pulse"></div>
        <div
          className="absolute top-[15%] left-[15%] w-24 h-24 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full opacity-25 animate-bounce"
          style={{ animationDelay: "1s" }}
        ></div>

        {/* Top right quadrant */}
        <div
          className="absolute top-[5%] right-[5%] w-28 h-28 bg-gradient-to-br from-green-400 to-emerald-400 rounded-2xl -rotate-12 opacity-30 animate-pulse"
          style={{ animationDelay: "1.5s" }}
        ></div>
        <div
          className="absolute top-[20%] right-[15%] w-20 h-20 bg-gradient-to-br from-indigo-400 to-blue-400 rounded-full opacity-35 animate-bounce"
          style={{ animationDelay: "0.5s" }}
        ></div>

        {/* Bottom left quadrant */}
        <div
          className="absolute bottom-[5%] left-[5%] w-36 h-36 bg-gradient-to-br from-cyan-400 to-teal-400 rounded-xl rotate-45 opacity-25 animate-pulse"
          style={{ animationDelay: "2s" }}
        ></div>
        <div
          className="absolute bottom-[15%] left-[20%] w-28 h-28 bg-gradient-to-br from-orange-400 to-amber-400 rounded-full opacity-25 animate-bounce"
          style={{ animationDelay: "0.8s" }}
        ></div>

        {/* Bottom right quadrant */}
        <div
          className="absolute bottom-[5%] right-[5%] w-32 h-32 bg-gradient-to-br from-lime-400 to-green-400 rounded-2xl rotate-12 opacity-20 animate-pulse"
          style={{ animationDelay: "0.3s" }}
        ></div>
        <div
          className="absolute bottom-[20%] right-[15%] w-24 h-24 bg-gradient-to-br from-sky-400 to-blue-400 rounded-full opacity-30 animate-bounce"
          style={{ animationDelay: "1.2s" }}
        ></div>

        {/* Middle left */}
        <div
          className="absolute top-[40%] left-[8%] w-28 h-28 bg-gradient-to-br from-emerald-400 to-green-400 rounded-xl -rotate-12 opacity-25 animate-pulse"
          style={{ animationDelay: "1.8s" }}
        ></div>

        {/* Middle right */}
        <div
          className="absolute top-[50%] right-[8%] w-32 h-32 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full opacity-30 animate-bounce"
          style={{ animationDelay: "0.6s" }}
        ></div>

        {/* Center patterns */}
        <div
          className="absolute top-[30%] left-[35%] w-40 h-40 border-4 border-blue-200 rounded-full opacity-20 animate-spin"
          style={{ animationDuration: "20s" }}
        ></div>
        <div className="absolute top-[55%] left-[25%] w-36 h-36 border-4 border-cyan-200 rounded-xl rotate-45 opacity-15 animate-pulse"></div>
        <div
          className="absolute top-[35%] right-[30%] w-32 h-32 border-4 border-green-200 rounded-full opacity-20 animate-spin"
          style={{ animationDuration: "25s" }}
        ></div>
      </div>

      {/* Centered login form */}
      <div className="absolute inset-0 flex items-center justify-center w-full h-full p-4">
        <div className="w-full max-w-md relative z-10">
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 md:p-10 transition-all border border-gray-100 dark:border-gray-700">
            {/* Back Button */}
            {onBack && (
              <button
                onClick={onBack}
                className="absolute top-4 left-4 p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}

            <ThemeToggle />

            {/* Logo */}
            <motion.div
              className="flex items-center justify-center mb-8"
              initial={{ y: -20 }}
              animate={{ y: 0 }}
              transition={{ type: "spring", bounce: 0.5 }}
            >
              <img
                src="https://res.cloudinary.com/dlfbw1snm/image/upload/v1764335566/settley-Icon_mtj6c1.png"
                alt="Settley"
                className="h-14 md:h-16"
              />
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
                  className="w-full px-4 py-3 rounded-xl text-base border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-400"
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
                  className="w-full px-4 py-3 rounded-xl text-base border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-400"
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
                  className="w-full px-4 py-3 bg-gray-900 dark:bg-blue-600 text-white rounded-xl flex items-center justify-center text-base font-medium hover:bg-gray-800 dark:hover:bg-blue-700 transition-all hover:scale-[1.02] shadow-lg"
                  disabled={isRolling}
                >
                  {isRolling ? (
                    <motion.div
                      animate={{
                        rotate: 360,
                        scale: [1, 1.2, 1],
                      }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      <Dice5 className="w-5 h-5" />
                    </motion.div>
                  ) : (
                    <motion.div
                      className="flex items-center"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Dice1 className="w-5 h-5 mr-2" />
                      <span>Roll to Start Your Adventure!</span>
                    </motion.div>
                  )}
                </Button>
              </motion.div>

              {/* Social Login */}
              <div className="mt-6 text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Or sign in with
                </p>
                <motion.button
                  type="button"
                  className="p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Chrome className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </motion.button>
              </div>

              {/* Bottom Text */}
              <motion.div
                className="mt-6"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <p className="text-center text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 py-3 px-4 rounded-lg">
                  Ready to build your empire and become a property tycoon?
                </p>
              </motion.div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
