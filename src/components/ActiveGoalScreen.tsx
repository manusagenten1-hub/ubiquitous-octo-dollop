import React, { useEffect, useState } from 'react';
import { useApp } from '../store';
import { Goal } from '../types';
import { X } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

interface ActiveGoalScreenProps {
  goal: Goal;
  onClose: () => void;
}

export function ActiveGoalScreen({ goal, onClose }: ActiveGoalScreenProps) {
  const { sales, refunds, products } = useApp();
  const [progress, setProgress] = useState(0);
  const [currentValue, setCurrentValue] = useState(0);

  useEffect(() => {
    // Calculate current value based on goal type and period
    const start = new Date(goal.startDate);
    const end = new Date(goal.endDate);

    const periodSales = sales.filter(s => {
      const d = new Date(s.date);
      return d >= start && d <= end;
    });

    const periodRefunds = refunds.filter(r => {
      const d = new Date(r.date);
      return d >= start && d <= end;
    });

    let calculatedValue = 0;

    if (goal.type === 'Ganhos') {
      const gross = periodSales.reduce((acc, s) => acc + (s.grossValue || 0), 0);
      const fee = periodSales.reduce((acc, s) => acc + (s.fee || 0), 0);
      const invested = periodSales.reduce((acc, s) => acc + (s.trafficType === 'Tráfego Pago' ? s.investedValue : 0), 0);
      
      const baseNet = periodSales.reduce((acc, s) => {
        if (s.netValue !== undefined) return acc + s.netValue;
        return acc + ((s.grossValue || 0) - (s.trafficType === 'Tráfego Pago' ? s.investedValue : 0) - (s.fee || 0));
      }, 0);

      const refundedValue = periodRefunds.reduce((acc, r) => acc + r.value, 0);
      calculatedValue = baseNet - refundedValue;

      if (goal.period === 'Mensal') {
        const activeSaasProducts = products.filter(p => p.category === 'SaaS' && p.active && p.saasRecurringPrice);
        const mrr = activeSaasProducts
          .filter(p => new Date(p.createdAt) <= end)
          .reduce((sum, p) => sum + (p.saasRecurringPrice || 0), 0);
        calculatedValue += mrr;
      }
    } else {
      const totalQuantity = periodSales.reduce((acc, s) => acc + s.quantity, 0);
      const refundedQuantity = periodRefunds.reduce((acc, r) => acc + r.quantity, 0);
      calculatedValue = totalQuantity - refundedQuantity;
    }

    setCurrentValue(calculatedValue);
    
    const percentage = goal.targetValue > 0 ? (calculatedValue / goal.targetValue) * 100 : 0;
    setProgress(Math.min(percentage, 100));
  }, [sales, refunds, products, goal]);

  const radius = 170;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="fixed inset-0 z-50 bg-[#050505]/95 backdrop-blur-2xl flex flex-col items-center justify-center p-4 overflow-hidden animate-in fade-in duration-300">
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 md:top-6 md:right-6 text-white/50 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
      >
        <X className="w-6 h-6" />
      </button>

      <div className="text-center mb-6 md:mb-8">
        <h2 className="text-white/80 text-base md:text-lg font-medium tracking-wide uppercase mb-1">
          Meta {goal.period} de {goal.type}
        </h2>
      </div>

      <div className="relative flex items-center justify-center mb-6 md:mb-8 w-full max-w-[260px] md:max-w-[320px] aspect-square">
        {/* Background Circle */}
        <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 400 400">
          <circle
            cx="200"
            cy="200"
            r={radius}
            stroke="currentColor"
            strokeWidth="16"
            fill="transparent"
            className="text-white/10"
          />
          {/* Progress Circle */}
          <circle
            cx="200"
            cy="200"
            r={radius}
            stroke="url(#gradient)"
            strokeWidth="16"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
            filter="drop-shadow(0 0 12px rgba(0,212,255,0.6))"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#020024" />
              <stop offset="100%" stopColor="#00D4FF" />
            </linearGradient>
          </defs>
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <div className="text-xl md:text-2xl font-bold text-white mb-1">
            {goal.type === 'Ganhos' ? formatCurrency(currentValue) : currentValue}
          </div>
          <div className="text-white/50 text-xs md:text-sm">
            / {goal.type === 'Ganhos' ? formatCurrency(goal.targetValue) : goal.targetValue}
          </div>
        </div>
      </div>

      <div className="text-center">
        <div className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#3A0CA3] to-[#00D4FF] drop-shadow-[0_0_10px_rgba(0,212,255,0.4)]">
          {progress.toFixed(1)}%
        </div>
        <p className="text-white/60 mt-1 text-sm md:text-base">da meta atingida</p>
      </div>
    </div>
  );
}
