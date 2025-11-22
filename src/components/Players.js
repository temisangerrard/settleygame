import React from 'react';
import { motion } from 'framer-motion';
import { User } from 'lucide-react';

export default function Players({ player }) { // Accept a single player
  return (
    <div className="flex space-x-4 mb-4">
      <motion.div
        className={`flex items-center bg-white p-2 rounded-lg shadow-md`}>
        <User className="w-6 h-6 mr-2" />
        <div>
          <p className="font-bold">{player.name}</p>
          <p className="text-sm text-gray-600">${player.cashBalance}</p>
        </div>
      </motion.div>
    </div>
  );
}
