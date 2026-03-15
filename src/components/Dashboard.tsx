import React, { useMemo, useState } from 'react';
import { useApp } from '../store';
import { formatCurrency, cn } from '../lib/utils';
import { format, subWeeks, subMonths, isAfter, isBefore, startOfWeek, endOfWeek, startOfMonth, endOfMonth, differenceInMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Activity, Target, X } from 'lucide-react';
import { ActiveGoalScreen } from './ActiveGoalScreen';

const CustomTooltip = ({ active, payload, label, periodLabel }: any) => {
  if (active && payload && payload.length) {
    const bruto = payload.find((p: any) => p.dataKey === 'Bruto')?.value || 0;
    const liquido = payload.find((p: any) => p.dataKey === 'Líquido')?.value || 0;
    const prevLiquido = payload[0].payload.prevLiquido;

    const calcDiff = (current: number, prev: number | null) => {
      if (prev === null || prev === 0) return null;
      return ((current - prev) / prev) * 100;
    };

    const diffLiquido = calcDiff(liquido, prevLiquido);

    return (
      <div className="bg-[#050505] p-4 rounded-xl shadow-xl border border-white/10 min-w-[220px]">
        <p className="font-bold text-white mb-3 border-b border-white/10 pb-2">{label}</p>
        <div className="space-y-2.5">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-400 flex items-center font-medium">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-600 mr-2 shadow-sm"></div>
              Bruto
            </span>
            <span className="font-bold text-white">{formatCurrency(bruto)}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-400 flex items-center font-medium">
              <div className="w-2.5 h-2.5 rounded-full bg-[#00D4FF] mr-2 shadow-[0_0_8px_rgba(0,212,255,0.5)]"></div>
              Líquido
            </span>
            <span className="font-bold text-white">{formatCurrency(liquido)}</span>
          </div>
        </div>
        {diffLiquido !== null && (
          <div className="mt-3 pt-2 border-t border-white/10">
            <span className={cn("text-xs font-medium flex items-center", diffLiquido >= 0 ? "text-[#00D4FF]" : "text-red-400")}>
              {diffLiquido >= 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
              {diffLiquido >= 0 ? '+' : ''}{diffLiquido.toFixed(1)}% comparado {periodLabel}
            </span>
          </div>
        )}
      </div>
    );
  }
  return null;
};

export function Dashboard() {
  const { sales, products, goals, refunds } = useApp();
  const [selectedGoal, setSelectedGoal] = useState<any>(null);
  const [isGoalSelectionOpen, setIsGoalSelectionOpen] = useState(false);

  const now = new Date();
  
  // Check for active goals
  const activeGoals = goals.filter(g => {
    if (!g.active) return false;
    const endDate = new Date(g.endDate);
    return isAfter(endDate, now);
  });

  const handleGoalClick = () => {
    if (activeGoals.length === 1) {
      setSelectedGoal(activeGoals[0]);
    } else if (activeGoals.length > 1) {
      setIsGoalSelectionOpen(true);
    }
  };
  
  // Time ranges
  const currentWeekStart = startOfWeek(now, { weekStartsOn: 1 });
  const currentWeekEnd = endOfWeek(now, { weekStartsOn: 1 });
  const lastWeekStart = startOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
  const lastWeekEnd = endOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });

  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);
  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const lastMonthEnd = endOfMonth(subMonths(now, 1));

  const getSalesInRange = (start: Date, end: Date) => {
    return sales.filter(s => {
      const d = new Date(s.date);
      return d >= start && d <= end;
    });
  };

  const getRefundsInRange = (start: Date, end: Date) => {
    return refunds.filter(r => {
      const d = new Date(r.date);
      return d >= start && d <= end;
    });
  };

  const currentWeekSales = getSalesInRange(currentWeekStart, currentWeekEnd);
  const lastWeekSales = getSalesInRange(lastWeekStart, lastWeekEnd);
  const currentMonthSales = getSalesInRange(currentMonthStart, currentMonthEnd);
  const lastMonthSales = getSalesInRange(lastMonthStart, lastMonthEnd);

  const currentWeekRefunds = getRefundsInRange(currentWeekStart, currentWeekEnd);
  const lastWeekRefunds = getRefundsInRange(lastWeekStart, lastWeekEnd);
  const currentMonthRefunds = getRefundsInRange(currentMonthStart, currentMonthEnd);
  const lastMonthRefunds = getRefundsInRange(lastMonthStart, lastMonthEnd);

  // Calculate totals
  const calculateTotals = (salesList: typeof sales, refundsList: typeof refunds) => {
    const totals = salesList.reduce(
      (acc, s) => {
        const gross = s.grossValue || 0;
        const invested = s.trafficType === 'Tráfego Pago' ? s.investedValue : 0;
        const fee = s.fee || 0;
        const baseNet = s.netValue !== undefined ? s.netValue : (gross - invested - fee);

        return {
          gross: acc.gross + gross,
          invested: acc.invested + invested,
          net: acc.net + baseNet,
          totalQuantity: acc.totalQuantity + s.quantity,
        };
      },
      { gross: 0, invested: 0, net: 0, totalQuantity: 0 }
    );

    const refundTotals = refundsList.reduce(
      (acc, r) => {
        return {
          refunded: acc.refunded + r.value,
          refundedQuantity: acc.refundedQuantity + r.quantity,
        };
      },
      { refunded: 0, refundedQuantity: 0 }
    );

    return {
      ...totals,
      ...refundTotals,
      net: totals.net - refundTotals.refunded,
    };
  };

  const totalsAllTime = calculateTotals(sales, refunds);
  const totalsCurrentWeek = calculateTotals(currentWeekSales, currentWeekRefunds);
  const totalsLastWeek = calculateTotals(lastWeekSales, lastWeekRefunds);
  const totalsCurrentMonth = calculateTotals(currentMonthSales, currentMonthRefunds);
  const totalsLastMonth = calculateTotals(lastMonthSales, lastMonthRefunds);

  // MRR Calculations
  const activeSaasProducts = products.filter(p => p.category === 'SaaS' && p.active && p.saasRecurringPrice);
  const activeSaasCount = activeSaasProducts.length;

  const getMRRForMonth = (monthEnd: Date) => {
    return activeSaasProducts
      .filter(p => new Date(p.createdAt) <= monthEnd)
      .reduce((sum, p) => sum + (p.saasRecurringPrice || 0), 0);
  };

  const currentMRR = getMRRForMonth(currentMonthEnd);
  const lastMonthMRR = getMRRForMonth(lastMonthEnd);

  const getTotalMRRAllTime = () => {
    return activeSaasProducts.reduce((sum, p) => {
      const created = new Date(p.createdAt);
      let months = differenceInMonths(now, created) + 1;
      if (months < 0) months = 0;
      return sum + (p.saasRecurringPrice || 0) * months;
    }, 0);
  };

  const totalMRRAllTime = getTotalMRRAllTime();

  // Add MRR to totals
  totalsCurrentMonth.gross += currentMRR;
  totalsCurrentMonth.net += currentMRR;

  totalsLastMonth.gross += lastMonthMRR;
  totalsLastMonth.net += lastMonthMRR;

  totalsAllTime.gross += totalMRRAllTime;
  totalsAllTime.net += totalMRRAllTime;

  // Values by category
  const categoryTotals = products.reduce((acc, p) => {
    const productSales = sales.filter(s => s.productId === p.id);
    const productRefunds = refunds.filter(r => {
      const sale = sales.find(s => s.id === r.saleId);
      return sale?.productId === p.id;
    });
    const totals = calculateTotals(productSales, productRefunds);
    let net = totals.net;

    if (p.category === 'SaaS' && p.active && p.saasRecurringPrice) {
      const created = new Date(p.createdAt);
      let months = differenceInMonths(now, created) + 1;
      if (months > 0) {
        net += p.saasRecurringPrice * months;
      }
    }

    acc[p.category] = (acc[p.category] || 0) + net;
    return acc;
  }, {} as Record<string, number>);

  // Chart Data
  const comparisonDataWeek = [
    { name: 'Semana Passada', Bruto: totalsLastWeek.gross, Líquido: totalsLastWeek.net, prevLiquido: null },
    { name: 'Esta Semana', Bruto: totalsCurrentWeek.gross, Líquido: totalsCurrentWeek.net, prevLiquido: totalsLastWeek.net },
  ];

  const comparisonDataMonth = [
    { name: 'Mês Passado', Bruto: totalsLastMonth.gross, Líquido: totalsLastMonth.net, prevLiquido: null },
    { name: 'Este Mês', Bruto: totalsCurrentMonth.gross, Líquido: totalsCurrentMonth.net, prevLiquido: totalsLastMonth.net },
  ];

  const refundRate = totalsAllTime.totalQuantity > 0 
    ? (totalsAllTime.refundedQuantity / totalsAllTime.totalQuantity) * 100 
    : 0;

  const refundPieData = [
    { name: 'Reembolsado', value: totalsAllTime.refundedQuantity },
    { name: 'Concluído', value: totalsAllTime.totalQuantity - totalsAllTime.refundedQuantity },
  ];

  const COLORS = ['#ef4444', '#10b981'];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-white">Dashboard</h1>
        <div className="flex items-center gap-2">
          {activeGoals.length > 0 && (
            <button 
              onClick={handleGoalClick}
              className="flex items-center px-2.5 py-1 text-[11px] font-medium text-white bg-gradient-to-r from-[#3A0CA3] to-[#00D4FF] hover:shadow-[0_0_15px_rgba(0,212,255,0.5)] rounded-md transition-all duration-300 border border-white/10"
            >
              <Target className="w-3 h-3 mr-1" />
              {activeGoals.length === 1 ? 'Meta ativa' : `${activeGoals.length} Metas ativas`}
            </button>
          )}
          <p className="text-[11px] text-gray-400 font-medium hidden sm:block">
            {format(now, "EEEE, d 'de' MMMM", { locale: ptBR })}
          </p>
        </div>
      </div>

      {/* Main Highlight */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-[#050505] to-[#3A0CA3]/20 rounded-xl p-4 border border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.3)] relative overflow-hidden group hover:border-[#3A0CA3]/50 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-gray-400 mb-0.5">Valor Líquido Total</p>
              <h2 className="text-2xl font-bold text-white">{formatCurrency(totalsAllTime.net)}</h2>
            </div>
            <div className="p-2.5 bg-[#00D4FF]/10 rounded-full border border-[#00D4FF]/20 group-hover:shadow-[0_0_15px_rgba(0,212,255,0.3)] transition-all duration-300">
              <DollarSign className="w-5 h-5 text-[#00D4FF]" />
            </div>
          </div>
          <div className="mt-2.5 flex items-center space-x-3 text-[11px]">
            <div className="flex items-center text-gray-400">
              <span className="font-medium mr-1 text-gray-300">Ganhos Brutos:</span>
              {formatCurrency(totalsAllTime.gross)}
            </div>
            <div className="flex items-center text-gray-400">
              <span className="font-medium mr-1 text-gray-300">Investimentos:</span>
              {formatCurrency(totalsAllTime.invested)}
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#050505] to-[#00D4FF]/10 rounded-xl p-4 border border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.3)] relative overflow-hidden group hover:border-[#00D4FF]/30 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-gray-400 mb-0.5">Receita Recorrente Mensal (MRR)</p>
              <h2 className="text-2xl font-bold text-white">{formatCurrency(currentMRR)}</h2>
            </div>
            <div className="p-2.5 bg-[#3A0CA3]/20 rounded-full border border-[#3A0CA3]/30 group-hover:shadow-[0_0_15px_rgba(58,12,163,0.3)] transition-all duration-300">
              <Activity className="w-5 h-5 text-[#00D4FF]" />
            </div>
          </div>
          <div className="mt-2.5 flex items-center text-[11px]">
            <div className="flex items-center text-gray-400">
              <span className="font-medium mr-1 text-gray-300">Clientes Ativos:</span>
              <span className="text-white font-bold">{activeSaasCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
        {['Infoprodutos', 'Nutra', 'SaaS', 'Drop', 'Outros'].map((category) => (
          <div key={category} className="bg-gradient-to-br from-[#050505] to-[#3A0CA3]/10 rounded-lg p-2.5 border border-white/10 shadow-md hover:border-[#3A0CA3]/50 transition-colors">
            <p className="text-[9px] font-medium text-gray-400 uppercase tracking-wider mb-0.5">{category}</p>
            <p className="text-sm font-bold text-white">{formatCurrency(categoryTotals[category] || 0)}</p>
          </div>
        ))}
      </div>

      {/* Comparison Charts */}
      <div className="grid lg:grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-[#050505] to-[#3A0CA3]/10 rounded-xl p-4 border border-white/10 shadow-lg">
          <h3 className="text-sm font-bold text-white mb-3">Comparação Semanal</h3>
          <div className="h-48 mt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonDataWeek} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barGap={8} maxBarSize={40}>
                <defs>
                  <linearGradient id="colorLiquido" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00D4FF" stopOpacity={1}/>
                    <stop offset="100%" stopColor="#3A0CA3" stopOpacity={1}/>
                  </linearGradient>
                  <linearGradient id="colorBruto" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#475569" stopOpacity={1}/>
                    <stop offset="100%" stopColor="#1e293b" stopOpacity={1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff10" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 500 }} dy={10} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 500 }} 
                  tickFormatter={(val) => val >= 1000 ? `R$ ${(val/1000).toFixed(1)}k` : `R$ ${val}`} 
                  width={80}
                  allowDataOverflow={false}
                  domain={[0, 'auto']}
                />
                <Tooltip content={<CustomTooltip periodLabel="à semana passada" />} cursor={{ fill: '#ffffff05' }} />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '12px', fontWeight: 500, color: '#9ca3af' }} />
                <Bar dataKey="Bruto" fill="url(#colorBruto)" radius={[6, 6, 0, 0]} animationDuration={1500} animationEasing="ease-out" />
                <Bar dataKey="Líquido" fill="url(#colorLiquido)" radius={[6, 6, 0, 0]} animationDuration={1500} animationEasing="ease-out" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#050505] to-[#3A0CA3]/10 rounded-xl p-4 border border-white/10 shadow-lg">
          <h3 className="text-sm font-bold text-white mb-3">Comparação Mensal</h3>
          <div className="h-48 mt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonDataMonth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barGap={8} maxBarSize={40}>
                <defs>
                  <linearGradient id="colorLiquido" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00D4FF" stopOpacity={1}/>
                    <stop offset="100%" stopColor="#3A0CA3" stopOpacity={1}/>
                  </linearGradient>
                  <linearGradient id="colorBruto" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#475569" stopOpacity={1}/>
                    <stop offset="100%" stopColor="#1e293b" stopOpacity={1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff10" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 500 }} dy={10} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 500 }} 
                  tickFormatter={(val) => val >= 1000 ? `R$ ${(val/1000).toFixed(1)}k` : `R$ ${val}`} 
                  width={80}
                  allowDataOverflow={false}
                  domain={[0, 'auto']}
                />
                <Tooltip content={<CustomTooltip periodLabel="ao mês passado" />} cursor={{ fill: '#ffffff05' }} />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '12px', fontWeight: 500, color: '#9ca3af' }} />
                <Bar dataKey="Bruto" fill="url(#colorBruto)" radius={[6, 6, 0, 0]} animationDuration={1500} animationEasing="ease-out" />
                <Bar dataKey="Líquido" fill="url(#colorLiquido)" radius={[6, 6, 0, 0]} animationDuration={1500} animationEasing="ease-out" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Refund Chart */}
      <div className="bg-gradient-to-br from-[#050505] to-[#3A0CA3]/10 rounded-xl p-4 border border-white/10 shadow-lg">
        <h3 className="text-sm font-bold text-white mb-3">Taxa de Reembolso</h3>
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="w-32 h-32">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={refundPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={60}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {refundPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#050505', borderColor: '#3A0CA3', color: '#fff', borderRadius: '8px', fontSize: '12px', padding: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-2">
            <div>
              <p className="text-[11px] font-medium text-gray-400">Porcentagem de vendas reembolsadas</p>
              <p className="text-xl font-bold text-white">{refundRate.toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-gray-400">Valor total reembolsado</p>
              <p className="text-lg font-bold text-red-400">{formatCurrency(totalsAllTime.refunded)}</p>
            </div>
          </div>
        </div>
      </div>

      {selectedGoal && (
        <ActiveGoalScreen goal={selectedGoal} onClose={() => setSelectedGoal(null)} />
      )}

      {isGoalSelectionOpen && (
        <div className="fixed inset-0 z-50 bg-[#050505]/80 backdrop-blur-md flex items-center justify-center p-3">
          <div className="bg-gradient-to-br from-[#050505] to-[#3A0CA3]/20 rounded-xl p-4 w-full max-w-sm shadow-[0_0_30px_rgba(58,12,163,0.3)] border border-white/10">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-base font-bold text-white">Selecione uma Meta</h2>
              <button onClick={() => setIsGoalSelectionOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {activeGoals.map(goal => (
                <button
                  key={goal.id}
                  onClick={() => {
                    setSelectedGoal(goal);
                    setIsGoalSelectionOpen(false);
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg border border-white/10 hover:border-[#00D4FF]/50 hover:bg-[#3A0CA3]/20 hover:shadow-[0_0_15px_rgba(0,212,255,0.2)] transition-all duration-300 text-left group"
                >
                  <div>
                    <p className="text-xs font-bold text-gray-200 group-hover:text-white transition-colors">Meta de {goal.type}</p>
                    <p className="text-[10px] text-gray-400">{goal.period}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-[#00D4FF] drop-shadow-[0_0_8px_rgba(0,212,255,0.5)]">
                      {goal.type === 'Ganhos' ? formatCurrency(goal.targetValue) : goal.targetValue}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
