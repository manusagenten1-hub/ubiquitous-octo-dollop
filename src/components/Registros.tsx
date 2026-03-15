import React, { useState } from 'react';
import { useApp } from '../store';
import { Category, Product, Platform, PaymentType } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { Plus, X, Search, Filter, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CurrencyInput } from './CurrencyInput';

const CATEGORIES: Category[] = ['Infoprodutos', 'Nutra', 'SaaS', 'Drop', 'Outros'];

export function Registros() {
  const { products, sales, refunds, addSale, deleteSale } = useApp();
  const [activeCategory, setActiveCategory] = useState<Category>('Infoprodutos');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [viewMode, setViewMode] = useState<'produtos' | 'historico'>('produtos');

  const activeProducts = products.filter(p => p.category === activeCategory && p.active);
  const filteredSales = sales.filter(s => {
    const product = products.find(p => p.id === s.productId);
    return product && product.category === activeCategory && !s.deleted;
  });

  const filteredRefunds = refunds.filter(r => {
    const sale = sales.find(s => s.id === r.saleId);
    if (!sale) return false;
    const product = products.find(p => p.id === sale.productId);
    return product && product.category === activeCategory;
  });

  const historyItems = [
    ...filteredSales.map(s => ({ ...s, type: 'sale' as const })),
    ...filteredRefunds.map(r => ({ ...r, type: 'refund' as const }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Registros</h1>
        <div className="flex bg-[#050505] border border-white/10 p-1 rounded-lg">
          <button
            onClick={() => setViewMode('produtos')}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-300",
              viewMode === 'produtos' ? "bg-gradient-to-r from-[#3A0CA3]/40 to-transparent border border-[#00D4FF]/50 text-[#00D4FF] shadow-[inset_0_0_10px_rgba(0,212,255,0.2)]" : "text-gray-400 hover:text-gray-200"
            )}
          >
            Produtos
          </button>
          <button
            onClick={() => setViewMode('historico')}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-300",
              viewMode === 'historico' ? "bg-gradient-to-r from-[#3A0CA3]/40 to-transparent border border-[#00D4FF]/50 text-[#00D4FF] shadow-[inset_0_0_10px_rgba(0,212,255,0.2)]" : "text-gray-400 hover:text-gray-200"
            )}
          >
            Histórico de Vendas
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex overflow-x-auto pb-2 -mx-4 px-4 lg:mx-0 lg:px-0 space-x-2 custom-scrollbar">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-300",
              activeCategory === cat
                ? "bg-gradient-to-r from-[#3A0CA3] to-[#00D4FF] text-white shadow-[0_0_15px_rgba(0,212,255,0.4)] border-none"
                : "bg-[#050505] text-gray-400 hover:bg-white/5 border border-white/10"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {viewMode === 'produtos' ? (
        /* Products Grid */
        activeProducts.length === 0 ? (
          <div className="text-center py-8 bg-[#050505] rounded-xl border border-white/10 border-dashed">
            <p className="text-sm text-gray-500">Nenhum produto ativo nesta categoria.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeProducts.map(product => (
              <div key={product.id} className="bg-gradient-to-br from-[#050505] to-[#3A0CA3]/10 rounded-xl p-5 shadow-lg border border-white/10 flex flex-col group hover:border-[#3A0CA3]/50 transition-colors">
                <div className="flex-1">
                  <h3 className="text-base font-bold text-gray-200 group-hover:text-white transition-colors mb-1">{product.name}</h3>
                  <p className="text-xs text-gray-500 mb-3">
                    {product.platforms.join(', ')}
                  </p>
                  <div className="space-y-1.5 mb-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Preço:</span>
                      <span className="font-medium text-[#00D4FF] drop-shadow-[0_0_8px_rgba(0,212,255,0.5)]">{formatCurrency(product.price)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Pagamento:</span>
                      <span className="font-medium text-gray-300">{product.paymentType}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedProduct(product)}
                  className="w-full flex items-center justify-center py-2 px-3 bg-[#3A0CA3]/20 text-[#00D4FF] hover:bg-[#3A0CA3]/40 border border-[#3A0CA3]/50 hover:border-[#00D4FF]/50 rounded-lg text-sm font-medium transition-all duration-300"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  Registrar vendas
                </button>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Sales History Table */
        <div className="bg-[#050505] rounded-xl shadow-lg border border-white/10 overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  <th className="px-4 py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Data</th>
                  <th className="px-4 py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Produto</th>
                  <th className="px-4 py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Plataforma(s)</th>
                  <th className="px-4 py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Qtd</th>
                  <th className="px-4 py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Valor Bruto</th>
                  <th className="px-4 py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Taxa</th>
                  <th className="px-4 py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Valor Líquido</th>
                  <th className="px-4 py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Origem</th>
                  <th className="px-4 py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wider text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {historyItems.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-6 text-center text-sm text-gray-500">
                      Nenhum registro para esta categoria.
                    </td>
                  </tr>
                ) : (
                  historyItems.map(item => {
                    if (item.type === 'sale') {
                      const sale = item;
                      const product = products.find(p => p.id === sale.productId);
                      return (
                        <tr key={`sale-${sale.id}`} className="hover:bg-white/5 transition-colors group">
                          <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                            {format(new Date(sale.date), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                          </td>
                          <td className="px-4 py-3 text-xs font-medium text-gray-200">
                            {product?.name || 'Produto Excluído'}
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-400">
                            {sale.platforms?.join(', ') || 'N/A'}
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-200 font-medium">
                            {sale.quantity}
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-300">
                            {formatCurrency(sale.grossValue)}
                          </td>
                          <td className="px-4 py-3 text-xs text-red-400">
                            -{formatCurrency(sale.fee)}
                          </td>
                          <td className="px-4 py-3 text-xs font-medium text-[#00D4FF] drop-shadow-[0_0_8px_rgba(0,212,255,0.3)]">
                            {formatCurrency(sale.netValue)}
                          </td>
                          <td className="px-4 py-3">
                            <span className={cn(
                              "px-2 py-0.5 rounded-full text-[10px] font-medium border",
                              sale.trafficType === 'Orgânico' 
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                                : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                            )}>
                              {sale.trafficType}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => {
                                if (confirm('Deseja realmente excluir este registro?')) {
                                  deleteSale(sale.id);
                                }
                              }}
                              className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                              title="Excluir registro"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    } else {
                      const refund = item;
                      const sale = sales.find(s => s.id === refund.saleId);
                      const product = products.find(p => p.id === sale?.productId);
                      const netValuePerItem = sale ? sale.netValue / sale.quantity : 0;
                      return (
                        <tr key={`refund-${refund.id}`} className="hover:bg-red-500/10 bg-red-500/5 transition-colors">
                          <td className="px-4 py-3 text-xs text-red-400 whitespace-nowrap">
                            {format(new Date(refund.date), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                          </td>
                          <td className="px-4 py-3 text-xs font-medium text-red-400">
                            {product?.name || 'Produto Excluído'} <span className="text-[10px] bg-red-500/20 text-red-300 border border-red-500/30 px-1.5 py-0.5 rounded-full ml-1.5">Reembolso</span>
                          </td>
                          <td className="px-4 py-3 text-xs text-red-400/80">
                            {sale?.platforms?.join(', ') || 'N/A'}
                          </td>
                          <td className="px-4 py-3 text-xs text-red-400 font-medium">
                            -{refund.quantity}
                          </td>
                          <td className="px-4 py-3 text-xs text-red-400/80">
                            -
                          </td>
                          <td className="px-4 py-3 text-xs text-red-400/80">
                            -
                          </td>
                          <td className="px-4 py-3 text-xs font-medium text-red-400">
                            -{formatCurrency(refund.value)}
                            <div className="text-[10px] text-red-400/70 font-normal mt-0.5">
                              ({formatCurrency(netValuePerItem)} / un)
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            -
                          </td>
                          <td className="px-4 py-3">
                            {/* No delete for refunds for now, or maybe yes? User didn't specify */}
                          </td>
                        </tr>
                      );
                    }
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sale Modal */}
      {selectedProduct && (
        <SaleModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onSubmit={(saleData) => {
            addSale({ ...saleData, productId: selectedProduct.id });
            setSelectedProduct(null);
          }}
        />
      )}
    </div>
  );
}

interface SaleModalProps {
  product: Product;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

function SaleModal({ product, onClose, onSubmit }: SaleModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [trafficType, setTrafficType] = useState<'Orgânico' | 'Tráfego Pago'>('Orgânico');
  const [platforms, setPlatforms] = useState<Platform[]>(product.platforms.length > 0 ? [product.platforms[0]] : []);
  const [paymentType, setPaymentType] = useState<PaymentType>(product.paymentType);
  const [investedValue, setInvestedValue] = useState(0);

  const togglePlatform = (p: Platform) => {
    setPlatforms(prev => 
      prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (platforms.length === 0) {
      alert('Selecione pelo menos uma plataforma.');
      return;
    }
    onSubmit({
      quantity,
      trafficType,
      platforms,
      paymentType,
      investedValue: trafficType === 'Tráfego Pago' ? investedValue : 0,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-gradient-to-b from-[#050505] to-[#020024] border border-white/10 rounded-xl w-full max-w-sm overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-white/10 shrink-0">
          <h2 className="text-lg font-bold text-white">Registrar Venda</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 space-y-3 overflow-y-auto custom-scrollbar">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Produto</label>
            <input type="text" disabled value={product.name} className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-gray-400 text-sm" />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Quantidade de Vendas</label>
            <input
              type="number"
              min="1"
              required
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full px-3 py-1.5 bg-[#050505] border border-white/10 text-white rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none transition-all text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Origem</label>
            <div className="grid grid-cols-2 gap-2">
              {(['Orgânico', 'Tráfego Pago'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTrafficType(type)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-300",
                    trafficType === type
                      ? "bg-gradient-to-r from-[#3A0CA3]/40 to-transparent border-[#00D4FF]/50 text-[#00D4FF] shadow-[inset_0_0_10px_rgba(0,212,255,0.2)]"
                      : "bg-[#050505] border-white/10 text-gray-400 hover:bg-white/5 hover:text-gray-200"
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {trafficType === 'Tráfego Pago' && (
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Valor Investido (R$)</label>
              <CurrencyInput
                required
                value={investedValue}
                onChange={setInvestedValue}
                className="w-full px-3 py-1.5 bg-[#050505] border border-white/10 text-white rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none transition-all text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">Plataforma(s) Usada(s)</label>
            <div className="flex flex-wrap gap-1.5">
              {product.platforms.map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePlatform(p)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs font-medium border transition-all duration-300",
                    platforms.includes(p)
                      ? "bg-gradient-to-r from-[#3A0CA3]/40 to-transparent border-[#00D4FF]/50 text-[#00D4FF] shadow-[inset_0_0_10px_rgba(0,212,255,0.2)]"
                      : "bg-[#050505] border-white/10 text-gray-400 hover:bg-white/5 hover:text-gray-200"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
            {platforms.length === 0 && (
              <p className="text-[10px] text-red-400 mt-1">Selecione pelo menos uma plataforma.</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Tipo de Pagamento</label>
            <select
              value={paymentType}
              onChange={(e) => setPaymentType(e.target.value as PaymentType)}
              className="w-full px-3 py-1.5 bg-[#050505] border border-white/10 text-white rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none transition-all appearance-none text-sm"
            >
              <option value="Único" className="bg-[#050505]">Único</option>
              {product.category === 'SaaS' && <option value="Recorrente" className="bg-[#050505]">Recorrente</option>}
              {product.paymentType === 'Recorrente' && product.category !== 'SaaS' && (
                <option value="Recorrente" className="bg-[#050505]">Recorrente</option>
              )}
            </select>
          </div>
        </div>
        <div className="p-4 border-t border-white/10 bg-[#050505]/50 backdrop-blur-md shrink-0">
          <button
            onClick={handleSubmit}
            className="w-full py-2 px-4 bg-gradient-to-r from-[#3A0CA3] to-[#00D4FF] hover:shadow-[0_0_20px_rgba(0,212,255,0.5)] text-white rounded-lg text-sm font-medium transition-all duration-300 border-none"
          >
            Confirmar Registro
          </button>
        </div>
      </div>
    </div>
  );
}
