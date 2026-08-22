import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatRupiah, formatCompactRupiah } from '../../utils/formatters';

interface PrivacyValueProps {
  amount: number;
  format?: 'full' | 'compact';
  type?: 'income' | 'expense' | 'neutral' | 'brand';
  className?: string;
  hideSymbol?: boolean;
  prefix?: string;
}

export const PrivacyValue: React.FC<PrivacyValueProps> = ({
  amount,
  format = 'full',
  type = 'neutral',
  className = '',
  hideSymbol = false,
  prefix = '',
}) => {
  const { privacyMode } = useFinance();

  if (privacyMode) {
    return (
      <span className={`font-mono tracking-widest text-gray-400 select-none ${className}`}>
        {prefix}••••••••
      </span>
    );
  }

  const formatted = format === 'compact' ? formatCompactRupiah(amount) : formatRupiah(amount, hideSymbol);

  let colorClass = 'text-gray-100';
  if (type === 'income') colorClass = 'text-emerald-400';
  if (type === 'expense') colorClass = 'text-rose-400';
  if (type === 'brand') colorClass = 'text-indigo-400';

  return (
    <span className={`font-mono tabular-nums ${colorClass} ${className}`}>
      {prefix}{formatted}
    </span>
  );
};
