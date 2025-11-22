import React from 'react';
import { motion } from 'framer-motion';
import { Dice1, Dice5 } from 'lucide-react';

export default function Dice({ onRoll, rolling, value }) {
  return (
    <motion.button
      className="px-6 py-3 bg-gray-900 dark:bg-blue-600 text-white rounded-xl flex items-center justify-center text-base font-medium hover:bg-gray-800 dark:hover:bg-blue-700 transition-all hover:scale-[1.02] shadow-lg disabled:opacity-50"
      onClick={onRoll}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      disabled={rolling}
    >
      {rolling ? (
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
          <Dice5 className="w-5 h-5 mr-2" />
        </motion.div>
      ) : (
        <Dice1 className="w-5 h-5 mr-2" />
      )}
      <span>{rolling ? 'Rolling...' : 'Roll Dice'}</span>
    </motion.button>
  );
}
