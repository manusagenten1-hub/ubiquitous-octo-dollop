import React, { useState, useEffect } from 'react';

interface CurrencyInputProps {
  value: number;
  onChange: (value: number) => void;
  className?: string;
  placeholder?: string;
  required?: boolean;
}

export function CurrencyInput({ value, onChange, className, placeholder, required }: CurrencyInputProps) {
  const [displayValue, setDisplayValue] = useState('');

  useEffect(() => {
    if (value > 0) {
      setDisplayValue(formatToBRL(value));
    } else {
      setDisplayValue('');
    }
  }, [value]);

  const formatToBRL = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);
  };

  const parseInput = (input: string): number => {
    // Remove R$ and spaces
    let cleaned = input.replace(/[R$\s]/g, '');
    
    if (!cleaned) return 0;

    // Check if there are both dots and commas
    const hasDot = cleaned.includes('.');
    const hasComma = cleaned.includes(',');

    if (hasDot && hasComma) {
      // e.g. 4.000,00 -> 4000.00
      // Remove all dots, replace comma with dot
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    } else if (hasComma) {
      // e.g. 4000,00 -> 4000.00
      cleaned = cleaned.replace(',', '.');
    } else if (hasDot) {
      // e.g. 4000.00 -> 4000.00
      // But what if they typed 4.000 meaning 4000?
      const parts = cleaned.split('.');
      if (parts.length > 2) {
        // e.g. 4.000.000
        cleaned = cleaned.replace(/\./g, '');
      } else if (parts.length === 2 && parts[1].length === 3) {
        cleaned = cleaned.replace('.', ''); // 4.000 -> 4000
      }
    }

    const numericValue = parseFloat(cleaned);
    
    if (isNaN(numericValue) || numericValue <= 0) return 0;
    return numericValue;
  };

  const handleBlur = () => {
    const parsed = parseInput(displayValue);
    if (parsed > 0) {
      onChange(parsed);
      setDisplayValue(formatToBRL(parsed));
    } else {
      onChange(0);
      setDisplayValue('');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDisplayValue(e.target.value);
  };

  return (
    <input
      type="text"
      value={displayValue}
      onChange={handleChange}
      onBlur={handleBlur}
      className={className}
      placeholder={placeholder || "R$ 0,00"}
      required={required}
    />
  );
}
