import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building2, DollarSign, HelpCircle, Gift, Home, X } from 'lucide-react';

const EventCard = ({ card, onFlip, onClose }) => {
  const [progress, setProgress] = useState(100);

  // Countdown progress bar for auto-dismiss (except property cards)
  useEffect(() => {
    if (!card || card.type === 'property') return;

    const duration = 5000; // 5 seconds
    const interval = 50; // Update every 50ms
    const steps = duration / interval;
    const decrement = 100 / steps;

    const timer = setInterval(() => {
      setProgress(prev => Math.max(0, prev - decrement));
    }, interval);

    return () => clearInterval(timer);
  }, [card]);

  if (!card) return null;

  const getBgColor = (type) => {
    if (!type) return 'bg-zinc-100 shadow-zinc-200/50';

    switch (type) {
      case 'property':
        return 'bg-indigo-100 shadow-indigo-200/50';
      case 'tax':
        return 'bg-rose-100 shadow-rose-200/50';
      case 'chance':
        return 'bg-emerald-100 shadow-emerald-200/50';
      case 'community':
        return 'bg-amber-100 shadow-amber-200/50';
      case 'start':
        return 'bg-green-100 shadow-green-200/50';
      default:
        return 'bg-zinc-100 shadow-zinc-200/50';
    }
  };

  const getIcon = (type) => {
    if (!type) return null;

    switch (type) {
      case 'property':
        return <Building2 className="w-6 h-6 text-zinc-800" />;
      case 'tax':
        return <DollarSign className="w-6 h-6 text-zinc-800" />;
      case 'chance':
        return <HelpCircle className="w-6 h-6 text-zinc-800" />;
      case 'community':
        return <Gift className="w-6 h-6 text-zinc-800" />;
      case 'start':
        return <Home className="w-6 h-6 text-zinc-800" />;
      default:
        return null;
    }
  };

  const getButtonText = () => {
    if (card.type === 'property') {
      return 'View Property';
    }
    return 'Continue';
  };

  return (
    <div className={`w-full rounded-xl ${getBgColor(card.type)} shadow-2xl border border-white/20 backdrop-blur-sm relative overflow-hidden`}>
      {/* Auto-dismiss progress bar (only for non-property cards) */}
      {card.type !== 'property' && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-black/10">
          <motion.div
            className="h-full bg-gray-800/40"
            initial={{ width: '100%' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.05, ease: 'linear' }}
          />
        </div>
      )}

      {/* Close Button */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 hover:bg-white/40 rounded-full transition-colors z-10"
          aria-label="Close"
        >
          <X className="w-4 h-4 text-gray-700" />
        </button>
      )}

      {/* Compact Header */}
      <div className="p-4 pb-3">
        <div className="flex items-start gap-3 mb-2 pr-8">
          <div className="flex-shrink-0">
            {getIcon(card.type)}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-gray-900 truncate">{card.title || 'Card'}</h3>
            {card.action && (
              <p className="text-xs text-gray-600 mt-0.5">{card.action}</p>
            )}
          </div>
          <span className="text-xl font-black text-gray-800 flex-shrink-0">{card.value || '???'}</span>
        </div>
      </div>

      {/* Details */}
      <div className="px-4 pb-3 space-y-2">
        {card.details?.slice(0, 3).map((detail, index) => (
          <div key={index} className="flex justify-between text-xs bg-white/40 px-2.5 py-1.5 rounded-md">
            <span className="text-gray-700 font-medium">{detail.label}</span>
            <span className="font-bold text-gray-900">{detail.value}</span>
          </div>
        ))}
      </div>

      {/* Action Button - Compact */}
      <div className="p-3 pt-2">
        <button
          onClick={onFlip}
          className="w-full py-2 px-3 flex items-center justify-center gap-2
                   text-xs font-bold rounded-lg bg-gray-800 hover:bg-gray-900 text-white
                   transition-all hover:shadow-lg active:scale-95"
        >
          {card.type === 'property' ? <Building2 className="w-3.5 h-3.5" /> : null}
          {getButtonText()}
        </button>
      </div>
    </div>
  );
};

export default EventCard;
