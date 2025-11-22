import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import EventCard from './EventCard';
import { DollarSign, HelpCircle, Building2 } from 'lucide-react';
import { eventCards } from '../data/eventCards';

const getCardStyle = (type) => {
  switch (type) {
    case 'property':
      return 'bg-gradient-to-br from-blue-200 to-blue-100'; // Matches your light blue property spaces
    case 'chance':
      return 'bg-gradient-to-br from-yellow-200 to-yellow-100'; // Matches your yellow chance spaces
    case 'tax':
      return 'bg-gradient-to-br from-purple-200 to-purple-100'; // Matches your purple tax spaces
    case 'community':
      return 'bg-gradient-to-br from-green-200 to-green-100'; // Matches your green community chest spaces
    case 'start':
      return 'bg-gradient-to-br from-yellow-300 to-yellow-200'; // Matches your start space
    default:
      return 'bg-gradient-to-br from-zinc-100 to-zinc-50';
  }
};

const EventDeck = ({ showCard, cardType, onCardAction }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (showCard) {
      setIsFlipped(true);
    } else {
      setIsFlipped(false);
    }
  }, [showCard]);

  const handleCardFlip = () => {
    if (isFlipped) {
      onCardAction?.(cardType);
      setIsFlipped(false);
    }
  };

  return (
    <div className="absolute right-0 bottom-[100px] z-50">
      <div className="relative w-60">
        {/* Background stacked cards with matching gradients */}
        <div className="absolute -bottom-4 -right-4 w-full aspect-[3/4] 
                    bg-gradient-to-br from-yellow-200 to-yellow-100
                    rounded-2xl transform rotate-3 shadow-md" />
        <div className="absolute -bottom-3 -right-3 w-full aspect-[3/4] 
                    bg-gradient-to-br from-blue-200 to-blue-100
                    rounded-2xl transform rotate-2 shadow-md" />
        <div className="absolute -bottom-2 -right-2 w-full aspect-[3/4] 
                    bg-gradient-to-br from-purple-200 to-purple-100
                    rounded-2xl transform rotate-1 shadow-md" />
        <div className="absolute -bottom-1 -right-1 w-full aspect-[3/4] 
                    bg-gradient-to-br from-green-200 to-green-100
                    rounded-2xl shadow-md" />
        
        {/* Platinum front card remains the same */}
        <div className="relative w-full aspect-[3/4] overflow-hidden
                      bg-gradient-to-br from-[#e2e2e2] via-white to-[#e8e8e8]
                      rounded-2xl shadow-lg border border-white/50 backdrop-blur-sm
                      before:absolute before:inset-0
                      before:bg-gradient-to-br before:from-transparent before:via-white/90 before:to-transparent
                      before:animate-shine before:-translate-x-full
                      hover:before:animate-shine-hover">
          <div className="relative w-full h-full flex flex-col items-center justify-center
                        bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.8),transparent)]">
            <span className="text-3xl font-bold bg-gradient-to-br from-[#757575] to-[#4a4a4a] bg-clip-text text-transparent mb-2
                           drop-shadow-sm">S.</span>
            <span className="text-sm font-medium text-zinc-600 tracking-widest
                           drop-shadow-sm">CHANCE & FATE</span>
          </div>
        </div>
        
        {/* Sliding card animation */}
        <AnimatePresence>
          {showCard && (
            <motion.div
              initial={{ x: 0, opacity: 0 }}
              animate={{ x: 280, opacity: 1 }}
              exit={{ x: 560, opacity: 0 }}
              transition={{ 
                duration: 0.5,
                type: "spring",
                stiffness: 100,
                damping: 20
              }}
              className="absolute top-0 right-0 w-full"
            >
              <EventCard card={cardType} onFlip={handleCardFlip} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default EventDeck;
