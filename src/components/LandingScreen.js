import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "./card";
import { Button } from "../App";
import {
  Home,
  CircleDollarSign,
  DollarSign,
  BookOpen,
  Users,
  Trophy,
  Play,
  ArrowRight,
  Sparkles,
  Building2,
  TrendingUp,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import LoginForm from "./LoginForm";

const LandingScreen = () => {
  const navigate = useNavigate();
  const [showLogin, setShowLogin] = useState(false);

  const handleStartPlaying = () => {
    localStorage.setItem("hasSeenOnboarding", "true");
    navigate("/game");
  };

  const handleGetStarted = () => {
    setShowLogin(true);
  };

  if (showLogin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <LoginForm onBack={() => setShowLogin(false)} />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 relative overflow-hidden">
      {/* Playful floating elements - Figma style */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Geometric shapes */}
        <div className="absolute top-20 left-20 w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-2xl rotate-12 opacity-20 animate-pulse"></div>
        <div
          className="absolute top-40 right-32 w-16 h-16 bg-gradient-to-br from-pink-400 to-rose-400 rounded-full opacity-30 animate-bounce"
          style={{ animationDelay: "1s" }}
        ></div>
        <div
          className="absolute bottom-32 left-1/4 w-20 h-20 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-xl rotate-45 opacity-25 animate-pulse"
          style={{ animationDelay: "2s" }}
        ></div>
        <div
          className="absolute top-1/2 right-1/4 w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-400 rounded-full opacity-35 animate-bounce"
          style={{ animationDelay: "0.5s" }}
        ></div>

        {/* Abstract patterns */}
        <div
          className="absolute top-1/3 left-1/3 w-32 h-32 border-4 border-purple-200 rounded-full opacity-20 animate-spin"
          style={{ animationDuration: "20s" }}
        ></div>
        <div className="absolute bottom-1/4 right-1/3 w-28 h-28 border-4 border-blue-200 rounded-xl rotate-45 opacity-15 animate-pulse"></div>
      </div>

      <div className="relative z-10 min-h-screen">
        {/* Header */}
        <header className="px-4 sm:px-8 py-4 sm:py-6">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <div className="flex items-center">
              <img
                src="https://res.cloudinary.com/dlfbw1snm/image/upload/v1764335566/settley-Icon_mtj6c1.png"
                alt="Settley"
                className="h-10 sm:h-12 md:h-16"
              />
            </div>
            <Button
              onClick={handleGetStarted}
              className="bg-gray-900 hover:bg-gray-800 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl text-sm sm:text-base font-medium transition-all hover:scale-105"
            >
              Get started for free
            </Button>
          </div>
        </header>

        {/* Hero Section */}
        <main className="px-4 sm:px-8 py-8 sm:py-16">
          <div className="max-w-7xl mx-auto">
            {/* Main Hero */}
            <div className="text-center mb-12 sm:mb-20">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold text-gray-900 leading-tight mb-4 sm:mb-6 px-2">
                  Master Digital Ownership
                </h1>
                <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-600 mb-3 sm:mb-4 max-w-3xl mx-auto px-4">
                  A game from Settley - Experience true digital ownership before
                  you invest for real
                </p>
                <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-500 mb-6 sm:mb-12 max-w-2xl mx-auto px-4">
                  Learn property tokenization, build investment confidence, and
                  discover the future of ownership - all starting with $10,000
                  virtual money
                </p>

                <Button
                  onClick={handleGetStarted}
                  className="bg-gray-900 hover:bg-gray-800 text-white px-6 sm:px-8 md:px-12 py-3 sm:py-4 md:py-5 rounded-xl font-medium text-base sm:text-lg md:text-xl transition-all hover:scale-105 inline-flex items-center gap-2 sm:gap-3"
                >
                  Start Playing Free
                  <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </Button>
              </motion.div>
            </div>

            {/* Visual Problem/Solution Cards */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-12 sm:mb-20 px-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-center"
              >
                <div className="bg-gradient-to-br from-red-100 to-orange-100 rounded-3xl p-8 mb-6 relative overflow-hidden">
                  <div className="absolute top-4 right-4 w-12 h-12 bg-red-200 rounded-full opacity-50"></div>
                  <div className="absolute bottom-4 left-4 w-8 h-8 bg-orange-200 rounded-full opacity-30"></div>
                  <div className="flex items-center justify-center mb-6">
                    <div className="relative">
                      <div className="w-20 h-20 bg-gradient-to-br from-rose-400 to-pink-500 rounded-3xl rotate-12"></div>
                      <div className="absolute -top-2 -right-2 w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full"></div>
                      <div className="absolute -bottom-1 -left-1 w-6 h-6 bg-gradient-to-br from-violet-400 to-purple-500 rounded-lg rotate-45"></div>
                    </div>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">
                    The Challenge
                  </h3>
                  <p className="text-sm sm:text-base text-gray-700">
                    Million-dollar properties, $10K budget. Can you build an
                    empire from small beginnings?
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="text-center"
              >
                <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl p-8 mb-6 relative overflow-hidden">
                  <div className="absolute top-4 right-4 w-12 h-12 bg-blue-200 rounded-full opacity-50"></div>
                  <div className="absolute bottom-4 left-4 w-8 h-8 bg-purple-200 rounded-full opacity-30"></div>
                  <div className="flex items-center justify-center mb-6">
                    <div className="relative">
                      <div className="w-20 h-20 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full"></div>
                      <div className="absolute -top-2 -left-2 w-12 h-12 bg-gradient-to-br from-lime-400 to-green-500 rounded-3xl rotate-45"></div>
                      <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-gradient-to-br from-fuchsia-400 to-pink-500 rounded-lg transform -rotate-12"></div>
                    </div>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">
                    The Game
                  </h3>
                  <p className="text-sm sm:text-base text-gray-700">
                    Start with $10K virtual money. Learn by playing. Build
                    confidence risk-free.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="text-center"
              >
                <div className="bg-gradient-to-br from-green-100 to-emerald-100 rounded-3xl p-8 mb-6 relative overflow-hidden">
                  <div className="absolute top-4 right-4 w-12 h-12 bg-green-200 rounded-full opacity-50"></div>
                  <div className="absolute bottom-4 left-4 w-8 h-8 bg-emerald-200 rounded-full opacity-30"></div>
                  <div className="flex items-center justify-center mb-6">
                    <div className="relative">
                      <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl -rotate-12"></div>
                      <div className="absolute -top-1 -right-1 w-8 h-8 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full"></div>
                      <div className="absolute bottom-1 left-1 w-4 h-4 bg-gradient-to-br from-indigo-400 to-blue-500 rounded-2xl rotate-45"></div>
                    </div>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">
                    The Empire
                  </h3>
                  <p className="text-sm sm:text-base text-gray-700">
                    True digital ownership. Your choices, your empire. Ready
                    when you are.
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Taste the pudding section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="text-center mb-20 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-3xl p-12 relative overflow-hidden"
            >
              <div className="absolute top-8 left-8 w-16 h-16 bg-yellow-200 rounded-full opacity-30 animate-pulse"></div>
              <div className="absolute bottom-8 right-8 w-12 h-12 bg-orange-200 rounded-full opacity-40 animate-bounce"></div>
              <div className="flex items-center justify-center mb-8">
                <div className="relative">
                  <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-3xl rotate-6"></div>
                  <div className="absolute -top-2 -right-2 w-12 h-12 bg-gradient-to-br from-orange-400 to-yellow-400 rounded-2xl -rotate-12"></div>
                  <div className="absolute -bottom-1 -left-1 w-8 h-8 bg-gradient-to-br from-yellow-300 to-orange-300 rounded-full rotate-45"></div>
                </div>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4 sm:mb-6 px-2">
                Taste the pudding before you buy the pie
              </h2>
              <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto px-4">
                This game is your gateway to understanding true digital
                ownership. When you're ready,{" "}
                <span className="font-semibold text-gray-900">Settley.co</span>{" "}
                offers the real thing.
              </p>
            </motion.div>

            {/* How It Works */}
            <div className="text-center mb-20">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 1.0 }}
              >
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-8 sm:mb-12">
                  How it works
                </h2>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 md:gap-12 px-2">
                  <div className="text-center">
                    <div className="flex items-center justify-center mx-auto mb-6">
                      <div className="relative">
                        <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl rotate-6"></div>
                        <div className="absolute -top-1 -right-1 w-8 h-8 bg-gradient-to-br from-purple-400 to-blue-400 rounded-full"></div>
                        <div className="absolute -bottom-1 -left-1 w-6 h-6 bg-gradient-to-br from-blue-300 to-purple-300 rounded-xl rotate-45"></div>
                      </div>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">
                      Start with $10K
                    </h3>
                    <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                      Begin your journey with virtual money. No risk, all
                      learning. See if you can grow your portfolio through smart
                      tokenized property investments.
                    </p>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center justify-center mx-auto mb-6">
                      <div className="relative">
                        <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full"></div>
                        <div className="absolute top-1 right-1 w-7 h-7 bg-gradient-to-br from-emerald-400 to-green-400 rounded-2xl rotate-45"></div>
                        <div className="absolute -bottom-2 -left-2 w-9 h-9 bg-gradient-to-br from-green-300 to-emerald-300 rounded-xl -rotate-12"></div>
                      </div>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">
                      Buy Property Tokens
                    </h3>
                    <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                      Purchase fractional ownership in high-value properties.
                      Learn how tokenization makes million-dollar real estate
                      accessible to everyone.
                    </p>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center justify-center mx-auto mb-6">
                      <div className="relative">
                        <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl -rotate-12"></div>
                        <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-red-400 to-orange-400 rounded-full"></div>
                        <div className="absolute bottom-1 left-1 w-5 h-5 bg-gradient-to-br from-orange-300 to-red-300 rounded-2xl rotate-45"></div>
                      </div>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">
                      Earn & Learn
                    </h3>
                    <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                      Collect rent, trade tokens, and watch your portfolio grow.
                      Refer friends to earn bonus money. Your game points might
                      become something more...
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.2 }}
              className="text-center mb-20"
            >
              <div className="grid grid-cols-3 gap-4 sm:gap-8 max-w-2xl mx-auto px-2">
                <div>
                  <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
                    238+
                  </p>
                  <p className="text-xs sm:text-sm md:text-base text-gray-600">
                    Players building confidence
                  </p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
                    $1.2M
                  </p>
                  <p className="text-xs sm:text-sm md:text-base text-gray-600">
                    In virtual property trades
                  </p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
                    16
                  </p>
                  <p className="text-xs sm:text-sm md:text-base text-gray-600">
                    Tokenized dream properties
                  </p>
                </div>
              </div>
            </motion.div>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.4 }}
              className="text-center bg-gradient-to-r from-purple-50 to-blue-50 rounded-3xl p-12"
            >
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4 sm:mb-6 px-2">
                Ready to experience the future of ownership?
              </h2>
              <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
                Join hundreds of players learning tokenization through gameplay.
                Start with $10,000 virtual money and see how far you can go.
              </p>
              <Button
                onClick={handleGetStarted}
                className="bg-gray-900 hover:bg-gray-800 text-white px-6 sm:px-8 md:px-12 py-3 sm:py-4 md:py-5 rounded-xl font-medium text-base sm:text-lg md:text-xl transition-all hover:scale-105 inline-flex items-center gap-2 sm:gap-3"
              >
                Start Your Journey Free
                <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </Button>
              <p className="text-xs sm:text-sm text-gray-500 mt-3 sm:mt-4 px-4">
                No credit card required • Play instantly • Learn at your own
                pace
              </p>
            </motion.div>
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-gray-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12 md:py-16">
            <div className="grid md:grid-cols-4 gap-8 mb-12">
              {/* Brand Section */}
              <div className="md:col-span-1">
                <div className="flex items-center mb-4">
                  <span className="text-2xl font-bold settley-brand text-white">
                    Settley.
                  </span>
                </div>
                <p className="text-gray-400 mb-6 leading-relaxed">
                  Master digital ownership through engaging gameplay. Learn
                  property tokenization before you invest for real.
                </p>

                {/* Social Links */}
                <div className="flex space-x-4">
                  <a
                    href="#"
                    className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                    </svg>
                  </a>
                  <a
                    href="#"
                    className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z" />
                    </svg>
                  </a>
                  <a
                    href="#"
                    className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  </a>
                  <a
                    href="#"
                    className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24.009c6.624 0 11.99-5.367 11.99-11.988C24.007 5.367 18.641.001.012.001z" />
                    </svg>
                  </a>
                </div>
              </div>

              {/* Product Links */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Product</h3>
                <ul className="space-y-3">
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      How it Works
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      Features
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      Tokenization
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      Portfolio
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      Leaderboard
                    </a>
                  </li>
                </ul>
              </div>

              {/* Company Links */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Company</h3>
                <ul className="space-y-3">
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      About Us
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      Careers
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      Blog
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      Press
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      Contact
                    </a>
                  </li>
                </ul>
              </div>

              {/* Support Links */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Support</h3>
                <ul className="space-y-3">
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      Help Center
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      Game Rules
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      FAQ
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      Community
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      Status
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            {/* Bottom Section */}
            <div className="border-t border-gray-800 pt-8">
              <div className="flex flex-col md:flex-row justify-between items-center">
                <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-8">
                  <p className="text-gray-400 text-sm">
                    © 2024 Settley. All rights reserved.
                  </p>
                  <div className="flex space-x-6">
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white text-sm transition-colors"
                    >
                      Privacy Policy
                    </a>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white text-sm transition-colors"
                    >
                      Terms of Service
                    </a>
                    <a
                      href="#"
                      className="text-gray-400 hover:text-white text-sm transition-colors"
                    >
                      Cookie Policy
                    </a>
                  </div>
                </div>
                <div className="flex items-center space-x-4 mt-4 md:mt-0">
                  <span className="text-gray-400 text-sm">
                    Made with ❤️ for digital ownership
                  </span>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default LandingScreen;
