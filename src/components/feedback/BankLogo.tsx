import React from 'react';

interface BankLogoProps {
  bankId: string;
  bankName?: string;
  className?: string;
}

interface BankTheme {
  initials: string;
  gradient: string;
  textColor: string;
  label: string;
}

const BANK_THEMES: Record<string, BankTheme> = {
  hdfc_bank: {
    initials: 'HDFC',
    gradient: 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)', // Dark Navy
    textColor: '#ffffff',
    label: 'HDFC'
  },
  icici_bank: {
    initials: 'ICICI',
    gradient: 'linear-gradient(135deg, #c2410c 0%, #7c2d12 100%)', // Deep Orange/Brown
    textColor: '#ffffff',
    label: 'ICICI'
  },
  sbi_bank: {
    initials: 'SBI',
    gradient: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', // Sky Blue
    textColor: '#ffffff',
    label: 'SBI'
  },
  sbi_bank_live: { // Live backend matching
    initials: 'SBI',
    gradient: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
    textColor: '#ffffff',
    label: 'SBI'
  },
  axis_bank: {
    initials: 'AXIS',
    gradient: 'linear-gradient(135deg, #881337 0%, #4c0519 100%)', // Deep Maroon
    textColor: '#ffffff',
    label: 'Axis'
  },
  kotak_bank: {
    initials: 'KOTAK',
    gradient: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)', // Red
    textColor: '#ffffff',
    label: 'Kotak'
  },
  pnb_bank: {
    initials: 'PNB',
    gradient: 'linear-gradient(135deg, #b91c1c 0%, #a21caf 100%)', // Crimson to Purple
    textColor: '#ffffff',
    label: 'PNB'
  },
  bob_bank: {
    initials: 'BOB',
    gradient: 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)', // Orange
    textColor: '#ffffff',
    label: 'BOB'
  },
  indusind_bank: {
    initials: 'INDUS',
    gradient: 'linear-gradient(135deg, #7f1d1d 0%, #450a0a 100%)', // Dark Red
    textColor: '#ffffff',
    label: 'IndusInd'
  },
  bajaj_finance: {
    initials: 'BAJAJ',
    gradient: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)', // Bright Blue
    textColor: '#ffffff',
    label: 'Bajaj'
  },
  shriram_finance: {
    initials: 'SHRIRAM',
    gradient: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)', // Amber/Gold
    textColor: '#ffffff',
    label: 'Shriram'
  },
  mahindra_finance: {
    initials: 'MMFSL',
    gradient: 'linear-gradient(135deg, #dc2626 0%, #171717 100%)', // Red & Black
    textColor: '#ffffff',
    label: 'Mahindra'
  },
  pnb_housing: {
    initials: 'PNBHF',
    gradient: 'linear-gradient(135deg, #e11d48 0%, #1e40af 100%)', // Rose to Blue
    textColor: '#ffffff',
    label: 'PNB Housing'
  },
  lic_housing: {
    initials: 'LICHF',
    gradient: 'linear-gradient(135deg, #eab308 0%, #1e3a8a 100%)', // Yellow to Royal Blue
    textColor: '#ffffff',
    label: 'LIC HFL'
  },
  unity_sfb: {
    initials: 'UNITY',
    gradient: 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)', // Indigo
    textColor: '#ffffff',
    label: 'Unity'
  },
  suryoday_sfb: {
    initials: 'SURY',
    gradient: 'linear-gradient(135deg, #0284c7 0%, #ea580c 100%)', // Sky to Orange
    textColor: '#ffffff',
    label: 'Suryoday'
  },
  utkarsh_sfb: {
    initials: 'UTK',
    gradient: 'linear-gradient(135deg, #0891b2 0%, #0369a1 100%)', // Cyan to Blue
    textColor: '#ffffff',
    label: 'Utkarsh'
  }
};

export const BankLogo: React.FC<BankLogoProps> = ({ bankId, bankName, className = 'w-10 h-10' }) => {
  // Normalize bankId (e.g. remove spaces, convert to lowercase)
  const normalizedId = (bankId || '').toLowerCase().replace(/\s+/g, '_');
  
  // Find theme matching the normalized ID, fallback to generic
  const theme = BANK_THEMES[normalizedId] || {
    initials: (bankName || bankId || 'BANK').substring(0, 4).toUpperCase(),
    gradient: 'linear-gradient(135deg, #64748b 0%, #334155 100%)', // Slate Gray
    textColor: '#ffffff',
    label: bankName || 'Bank'
  };

  return (
    <div 
      className={`${className} flex flex-col items-center justify-center rounded-xl shadow-inner font-sans tracking-wider relative overflow-hidden flex-shrink-0 select-none`}
      style={{ 
        background: theme.gradient,
        color: theme.textColor,
        border: '1px solid rgba(226, 232, 240, 0.15)'
      }}
    >
      {/* Decorative inner light ring */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-white/10 pointer-events-none" />
      
      {/* Initials Text */}
      <span className="text-[10px] font-black tracking-tighter leading-none">
        {theme.initials}
      </span>
      
      {/* Micro indicator badge text */}
      <span className="text-[6px] opacity-70 font-bold tracking-normal uppercase leading-none mt-0.5">
        {theme.initials.length > 3 ? 'FD' : 'FIN'}
      </span>
    </div>
  );
};

export default BankLogo;
