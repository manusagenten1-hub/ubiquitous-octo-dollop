import React, { useState } from 'react';
import { useApp } from '../store';
import { GoalType, GoalPeriod } from '../types';
import { Target, Plus, Trash2, Pause, Play } from 'lucide-react';
import { isAfter, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { formatCurrency, cn } from '../lib/utils';
import { CurrencyInput } from './CurrencyInput';

export function Metas() {
  const { goals, addGoal, toggleGoalStatus, deleteGoal } = useApp();
  const [type, setType] = useState<GoalType>('Ganhos');
  const [period, setPeriod] = useState<GoalPeriod>('Mensal');
  const [value, setValue] = useState<number>(0);

  const now = new Date();

  // Check for active goals
  const visibleGoals = goals.filter(g => {
    if (g.deleted) return false;
    const endDate = new Date(g.endDate);
    return isAfter(endDate, now);
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!value || value <= 0) return;

    let startDate = now;
    let endDate = now;

    if (period === 'Semanal') {
      startDate = startOfWeek(now, { weekStartsOn: 1 });
      endDate = endOfWeek(now, { weekStartsOn: 1 });
    } else {
      startDate = startOfMonth(now);
      endDate = endOfMonth(now);
    }

    addGoal({
      type,
      period,
      targetValue: value,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    });
    
    setValue(0);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Metas</h1>
      </div>

      {visibleGoals.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {visibleGoals.map(goal => (
            <div key={goal.id} className={cn(
              "bg-gradient-to-br from-[#050505] to-[#3A0CA3]/20 rounded-xl p-4 border border-white/10 shadow-lg flex items-center justify-between group hover:border-[#3A0CA3]/50 transition-all duration-300",
              !goal.active && "opacity-60 grayscale-[0.5]"
            )}>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-bold text-gray-200 group-hover:text-white transition-colors">Meta de {goal.type}</p>
                  {!goal.active && (
                    <span className="text-[10px] bg-yellow-500/20 text-yellow-500 border border-yellow-500/30 px-1.5 py-0.5 rounded-full font-medium">Pausada</span>
                  )}
                </div>
                <p className="text-xs text-gray-400">{goal.period}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-bold text-[#00D4FF] drop-shadow-[0_0_8px_rgba(0,212,255,0.5)]">
                    {goal.type === 'Ganhos' ? formatCurrency(goal.targetValue) : goal.targetValue}
                  </p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => toggleGoalStatus(goal.id)}
                    className={cn(
                      "p-1.5 rounded-lg transition-all",
                      goal.active 
                        ? "text-yellow-500 hover:bg-yellow-500/10" 
                        : "text-emerald-500 hover:bg-emerald-500/10"
                    )}
                    title={goal.active ? "Pausar meta" : "Retomar meta"}
                  >
                    {goal.active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Deseja realmente excluir esta meta?')) {
                        deleteGoal(goal.id);
                      }
                    }}
                    className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                    title="Excluir meta"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-gradient-to-br from-[#050505] to-[#3A0CA3]/10 rounded-xl p-5 border border-white/10 shadow-lg">
        <h2 className="text-base font-bold text-white mb-4 flex items-center">
          <Target className="w-4 h-4 mr-2 text-[#00D4FF]" />
          Criar Nova Meta
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Tipo de Meta</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Ganhos', 'Vendas'] as GoalType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setType(t)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all duration-300 ${
                        type === t
                          ? 'bg-gradient-to-r from-[#3A0CA3]/40 to-transparent border-[#00D4FF]/50 text-[#00D4FF] shadow-[inset_0_0_10px_rgba(0,212,255,0.2)]'
                          : 'bg-[#050505] border-white/10 text-gray-400 hover:bg-white/5 hover:text-gray-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Período</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Semanal', 'Mensal'] as GoalPeriod[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPeriod(p)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all duration-300 ${
                        period === p
                          ? 'bg-gradient-to-r from-[#3A0CA3]/40 to-transparent border-[#00D4FF]/50 text-[#00D4FF] shadow-[inset_0_0_10px_rgba(0,212,255,0.2)]'
                          : 'bg-[#050505] border-white/10 text-gray-400 hover:bg-white/5 hover:text-gray-200'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Valor da Meta {type === 'Ganhos' ? '(R$)' : '(Quantidade)'}
              </label>
              {type === 'Ganhos' ? (
                <CurrencyInput
                  required
                  value={value}
                  onChange={setValue}
                  placeholder="Ex: R$ 10.000,00"
                  className="w-full px-3 py-2 bg-[#050505] border border-white/10 rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none text-sm text-white placeholder-gray-600 transition-all"
                />
              ) : (
                <input
                  type="number"
                  min="1"
                  value={value || ''}
                  onChange={(e) => setValue(Number(e.target.value))}
                  placeholder="Ex: 50"
                  className="w-full px-3 py-2 bg-[#050505] border border-white/10 rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none text-sm text-white placeholder-gray-600 transition-all"
                  required
                />
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={!value || value <= 0}
                className="w-full flex items-center justify-center px-4 py-2.5 bg-gradient-to-r from-[#3A0CA3] to-[#00D4FF] hover:shadow-[0_0_20px_rgba(0,212,255,0.5)] text-white rounded-lg text-sm font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed border-none"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Ativar Meta
              </button>
            </div>
          </form>
      </div>
    </div>
  );
}
