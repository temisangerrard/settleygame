import { 
  Building2, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Percent, 
  Banknote, 
  Receipt, 
  Stethoscope, 
  Lock,
  HelpCircle 
} from 'lucide-react';

export const eventCards = {
  // Property Cards
  property: {
    'Central Park West': {
      type: "property",
      title: "Central Park West",
      value: "$350M",
      color: "bg-indigo-50",
      icon: Building2,
      action: "Acquire Property",
      details: [
        { label: "Property Value", value: "$350M" },
        { label: "Annual Rent", value: "$35M" },
        { label: "Tax Rate", value: "8.5%" }
      ]
    },
    'Madison Boulevard': {
      type: "property",
      title: "Madison Boulevard",
      value: "$400M",
      color: "bg-indigo-50",
      icon: Building2,
      action: "Acquire Property",
      details: [
        { label: "Property Value", value: "$400M" },
        { label: "Annual Rent", value: "$40M" },
        { label: "Tax Rate", value: "8.5%" }
      ]
    },
    'Broadway Heights': {
      type: "property",
      title: "Broadway Heights",
      value: "$250M",
      color: "bg-indigo-50",
      icon: Building2,
      action: "Acquire Property",
      details: [
        { label: "Property Value", value: "$250M" },
        { label: "Annual Rent", value: "$25M" },
        { label: "Tax Rate", value: "8.5%" }
      ]
    },
    'Park Avenue': {
      type: "property",
      title: "Park Avenue",
      value: "$500M",
      color: "bg-indigo-50",
      icon: Building2,
      action: "Acquire Property",
      details: [
        { label: "Property Value", value: "$500M" },
        { label: "Annual Rent", value: "$50M" },
        { label: "Tax Rate", value: "8.5%" }
      ]
    },
    'Fifth Avenue': {
      type: "property",
      title: "Fifth Avenue",
      value: "$450M",
      color: "bg-indigo-50",
      icon: Building2,
      action: "Acquire Property",
      details: [
        { label: "Property Value", value: "$450M" },
        { label: "Annual Rent", value: "$45M" },
        { label: "Tax Rate", value: "8.5%" }
      ]
    }
  },

  // Tax Cards
  tax: {
    'Luxury Tax': {
      type: "tax",
      title: "Luxury Tax",
      value: "-10%",
      color: "bg-rose-50",
      icon: DollarSign,
      action: "Pay Tax",
      details: [
        { label: "Tax Rate", value: "10%" },
        { label: "Due Date", value: "Immediate" },
        { label: "Alternative", value: "$200M" }
      ]
    },
    'Income Tax': {
      type: "tax",
      title: "Income Tax",
      value: "-15%",
      color: "bg-rose-50",
      icon: DollarSign,
      action: "Pay Tax",
      details: [
        { label: "Tax Rate", value: "15%" },
        { label: "Due Date", value: "Immediate" },
        { label: "Alternative", value: "$150M" }
      ]
    }
  },

  // Investment Cards
  investment: {
    'Investment Opportunity': {
      type: "investment",
      title: "Investment",
      value: "+20%",
      color: "bg-emerald-50",
      icon: TrendingUp,
      action: "Invest",
      details: [
        { label: "Return Rate", value: "20%" },
        { label: "Risk Level", value: "Medium" },
        { label: "Duration", value: "2 Rounds" }
      ]
    }
  },

  // Chance Cards (Market Events)
  chance: {
    'Market Boom': {
      type: "chance",
      title: "Market Boom",
      value: "+25%",
      color: "bg-emerald-50",
      icon: TrendingUp,
      action: "Accept Fate",
      details: [
        { label: "Effect", value: "Property Values Up" },
        { label: "Duration", value: "3 Rounds" },
        { label: "Impact", value: "All Properties" }
      ]
    },
    'Market Crash': {
      type: "chance",
      title: "Market Crash",
      value: "-20%",
      color: "bg-rose-50",
      icon: TrendingDown,
      action: "Accept Fate",
      details: [
        { label: "Effect", value: "Property Values Down" },
        { label: "Duration", value: "2 Rounds" },
        { label: "Impact", value: "All Properties" }
      ]
    },
    'Interest Rate Change': {
      type: "chance",
      title: "Interest Rates",
      value: "±2%",
      color: "bg-amber-50",
      icon: Percent,
      action: "Accept Fate",
      details: [
        { label: "Change", value: "2% Shift" },
        { label: "Duration", value: "4 Rounds" },
        { label: "Impact", value: "All Loans" }
      ]
    }
  },

  // Community Chest Cards
  community: {
    'Bank Error': {
      type: "community",
      title: "Bank Error",
      value: "+$100M",
      color: "bg-emerald-50",
      icon: Banknote,
      action: "Collect",
      details: [
        { label: "Amount", value: "$100M" },
        { label: "Type", value: "Windfall" },
        { label: "Source", value: "Bank Error" }
      ]
    },
    'Tax Refund': {
      type: "community",
      title: "Tax Refund",
      value: "+$50M",
      color: "bg-emerald-50",
      icon: Receipt,
      action: "Collect",
      details: [
        { label: "Amount", value: "$50M" },
        { label: "Type", value: "Refund" },
        { label: "Source", value: "Tax Office" }
      ]
    },
    'Medical Bills': {
      type: "community",
      title: "Medical Bills",
      value: "-$100M",
      color: "bg-rose-50",
      icon: Stethoscope,
      action: "Pay",
      details: [
        { label: "Amount Due", value: "$100M" },
        { label: "Due Date", value: "Immediate" },
        { label: "Type", value: "Healthcare" }
      ]
    }
  },

  // Jail Card
  jail: {
    type: "jail",
    title: "Financial Audit",
    value: "STOP",
    color: "bg-zinc-50",
    icon: Lock,
    action: "Skip Turn",
    details: [
      { label: "Duration", value: "3 Turns" },
      { label: "Bail", value: "$50M" },
      { label: "Type", value: "Regulatory" }
    ]
  }
}; 