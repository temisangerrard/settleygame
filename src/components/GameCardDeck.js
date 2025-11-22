import React, { useState } from 'react';
import GameCard from './GameCard';
import { Building2, DollarSign, HelpCircle } from 'lucide-react';

const GameCardDeck = ({ onCardAction }) => {
  const [selectedCard, setSelectedCard] = useState(null);

  const cards = [
    {
      type: "property",
      title: "Mayfair Estate",
      value: "$200M",
      color: "from-indigo-500/10",
      icon: Building2,
      action: "Acquire Property",
      details: [
        { label: "Property Value", value: "$200M" },
        { label: "Annual Rent", value: "$15M" },
        { label: "Tax Rate", value: "8.5%" }
      ]
    },
    {
      type: "tax",
      title: "Luxury Tax",
      value: "10%",
      color: "from-rose-500/10",
      icon: DollarSign,
      action: "Pay Tax",
      details: [
        { label: "Tax Rate", value: "10%" },
        { label: "Alternative", value: "$200M" },
        { label: "Due Date", value: "Immediate" }
      ]
    },
    {
      type: "chance",
      title: "Market Event",
      value: "???",
      color: "from-emerald-500/10",
      icon: HelpCircle,
      action: "Reveal Fate",
      details: [
        { label: "Type", value: "Market Event" },
        { label: "Impact", value: "Unknown" },
        { label: "Duration", value: "One-time" }
      ]
    }
  ];

  return (
    <div className="fixed right-0 top-1/2 -translate-y-1/2 p-8">
      <div className="flex flex-col gap-6">
        {cards.map((card, index) => (
          <GameCard
            key={index}
            card={card}
            isSelected={selectedCard === index}
            onClick={() => {
              setSelectedCard(index);
              onCardAction?.(card);
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default GameCardDeck;
