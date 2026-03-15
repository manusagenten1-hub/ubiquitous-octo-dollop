import React, { useState } from 'react';
import { useApp } from '../store';
import { Category, Platform, PaymentType, Product } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { Plus, X, Power, PowerOff, RotateCcw, Edit2, Package } from 'lucide-react';
import { CurrencyInput } from './CurrencyInput';

const CATEGORIES: Category[] = ['Infoprodutos', 'Nutra', 'SaaS', 'Drop', 'Outros'];

const PLATFORMS_BY_CATEGORY: Record<Category, Platform[]> = {
  Infoprodutos: ['Cakto', 'Ticto', 'Kiwify', 'Hotmart', 'PerfectPay', 'Kirvano'],
  Nutra: ['Logzz', 'Coinzz', 'ShopifyPay'],
  SaaS: ['Ticto', 'Cakto', 'Stripe', 'Pagar.me'],
  Drop: ['Logzz', 'Coinzz', 'ShopifyPay'],
  Outros: ['Cakto', 'Ticto', 'Pix', 'Cartão', 'Boleto', 'Coinzz'],
};

export function ProdutosAtivos() {
  const { products, toggleProductStatus, addProduct, updateProduct, sales, refundSale } = useApp();
  const [activeCategory, setActiveCategory] = useState<Category>('Infoprodutos');
  const [isAdding, setIsAdding] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [refundingSaleId, setRefundingSaleId] = useState<string | null>(null);

  const categoryProducts = products.filter(p => p.category === activeCategory);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Produtos & Serviços</h1>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center px-3 py-1.5 bg-gradient-to-r from-[#3A0CA3] to-[#00D4FF] hover:shadow-[0_0_15px_rgba(0,212,255,0.4)] text-white rounded-lg text-sm font-medium transition-all duration-300 border-none"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Novo Produto
        </button>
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

      {/* Products List */}
      {categoryProducts.length === 0 ? (
        <div className="text-center py-10 bg-gradient-to-b from-[#050505] to-[#020024] rounded-xl border border-white/10 shadow-lg">
          <Package className="w-8 h-8 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Nenhum produto cadastrado nesta categoria.</p>
          <p className="text-gray-500 text-xs mt-1.5">Clique em "Novo Produto" para começar.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categoryProducts.map(product => (
            <div key={product.id} className={cn(
              "bg-gradient-to-br from-[#050505] to-[#3A0CA3]/10 rounded-xl p-5 shadow-lg border flex flex-col transition-all duration-300 group",
              product.active ? "border-white/10 hover:border-[#3A0CA3]/50" : "border-white/5 opacity-60"
            )}>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-base font-bold text-gray-200 group-hover:text-white transition-colors">{product.name}</h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setEditingProduct(product)}
                      className="p-1 text-gray-400 hover:text-[#00D4FF] hover:bg-[#00D4FF]/10 rounded-md transition-colors"
                      title="Editar Produto"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-medium border",
                      product.active ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-gray-500/10 text-gray-400 border-gray-500/20"
                    )}>
                      {product.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-1.5 mb-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Preço:</span>
                    <span className="font-medium text-[#00D4FF] drop-shadow-[0_0_8px_rgba(0,212,255,0.5)]">{formatCurrency(product.price)}</span>
                  </div>
                  {product.category === 'SaaS' && product.saasRecurringPrice && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Recorrência:</span>
                      <span className="font-medium text-[#00D4FF] drop-shadow-[0_0_8px_rgba(0,212,255,0.5)]">{formatCurrency(product.saasRecurringPrice)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-400">Pagamento:</span>
                    <span className="font-medium text-gray-300">{product.paymentType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Plataformas:</span>
                    <span className="font-medium text-gray-300 text-right">{product.platforms.join(', ')}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 mt-3 pt-3 border-t border-white/10">
                <button
                  onClick={() => toggleProductStatus(product.id)}
                  className={cn(
                    "flex-1 flex items-center justify-center py-1.5 px-3 rounded-lg text-xs font-medium transition-all duration-300 border",
                    product.active 
                      ? "bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20 hover:shadow-[0_0_10px_rgba(239,68,68,0.2)]" 
                      : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20 hover:shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                  )}
                >
                  {product.active ? (
                    <><PowerOff className="w-3.5 h-3.5 mr-1.5" /> Desativar</>
                  ) : (
                    <><Power className="w-3.5 h-3.5 mr-1.5" /> Ativar</>
                  )}
                </button>
                
                {/* Refund Button - Opens a modal to select a sale to refund */}
                <button
                  onClick={() => setRefundingSaleId(product.id)}
                  className="flex items-center justify-center py-1.5 px-3 bg-orange-500/10 text-orange-400 border border-orange-500/20 hover:bg-orange-500/20 hover:shadow-[0_0_10px_rgba(249,115,22,0.2)] rounded-lg text-xs font-medium transition-all duration-300"
                  title="Reembolsar Venda"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isAdding && (
        <ProductModal 
          category={activeCategory} 
          onClose={() => setIsAdding(false)} 
          onSubmit={(data) => {
            addProduct(data);
            setIsAdding(false);
          }}
        />
      )}

      {editingProduct && (
        <ProductModal 
          category={editingProduct.category}
          initialData={editingProduct}
          onClose={() => setEditingProduct(null)} 
          onSubmit={(data) => {
            updateProduct(editingProduct.id, data);
            setEditingProduct(null);
          }}
        />
      )}

      {refundingSaleId && (
        <RefundModal
          productId={refundingSaleId}
          onClose={() => setRefundingSaleId(null)}
        />
      )}
    </div>
  );
}

function ProductModal({ category, initialData, onClose, onSubmit }: { category: Category, initialData?: Product, onClose: () => void, onSubmit: (data: any) => void }) {
  const [name, setName] = useState(initialData?.name || '');
  const [price, setPrice] = useState(initialData?.price || 0);
  const [paymentType, setPaymentType] = useState<PaymentType>(initialData?.paymentType || 'Único');
  const [platforms, setPlatforms] = useState<Platform[]>(initialData?.platforms || []);
  const [photoUrl, setPhotoUrl] = useState(initialData?.photoUrl || '');
  const [salesLink, setSalesLink] = useState(initialData?.salesLink || '');
  const [guaranteeDays, setGuaranteeDays] = useState(initialData?.guaranteeDays || 7);
  
  // SaaS Specific
  const [saasOwnerName, setSaasOwnerName] = useState(initialData?.saasOwnerName || '');
  const [saasRecurringPrice, setSaasRecurringPrice] = useState(initialData?.saasRecurringPrice || 0);

  // Outros Specific
  const [customCategoryName, setCustomCategoryName] = useState(initialData?.customCategoryName || '');

  const availablePlatforms = PLATFORMS_BY_CATEGORY[category];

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

    const data: any = {
      category,
      name,
      price,
      paymentType,
      platforms,
      photoUrl,
      salesLink,
      guaranteeDays,
    };

    if (category === 'SaaS') {
      data.saasOwnerName = saasOwnerName;
      data.saasRecurringPrice = saasRecurringPrice;
      // For SaaS, payment type is inherently both, but we can store it as 'Recorrente' or let the user choose.
      // The prompt says: "Preço de entrada (pagamento único), Preço de recorrência mensal. Esses dois valores devem existir juntos no registro."
      data.paymentType = 'Recorrente'; // Force recurring for SaaS to simplify, or keep both.
    }

    if (category === 'Outros') {
      data.customCategoryName = customCategoryName;
    }

    onSubmit(data);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-gradient-to-b from-[#050505] to-[#020024] border border-white/10 rounded-xl w-full max-w-2xl flex flex-col max-h-[90vh] shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-white/10 shrink-0">
          <h2 className="text-lg font-bold text-white">{initialData ? 'Editar Produto' : 'Novo Produto'} - {category}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="overflow-y-auto p-4 flex-1 custom-scrollbar">
          <form id="product-form" onSubmit={handleSubmit} className="space-y-4">
            {category === 'Outros' && (
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">O que foi vendido?</label>
              <input
                type="text"
                required
                placeholder="Ex: Bicicleta"
                value={customCategoryName}
                onChange={(e) => setCustomCategoryName(e.target.value)}
                className="w-full px-3 py-1.5 bg-[#050505] border border-white/10 text-white rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none transition-all placeholder-gray-600 text-sm"
              />
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">
                {category === 'SaaS' ? 'Nome do Comércio' : 'Nome do Produto/Serviço'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-1.5 bg-[#050505] border border-white/10 text-white rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none transition-all text-sm"
              />
            </div>

            {category === 'SaaS' && (
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Nome do Dono do Comércio</label>
                <input
                  type="text"
                  required
                  value={saasOwnerName}
                  onChange={(e) => setSaasOwnerName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-[#050505] border border-white/10 text-white rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none transition-all text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">
                {category === 'SaaS' ? 'Preço de Entrada (R$)' : 'Preço (R$)'}
              </label>
              <CurrencyInput
                required
                value={price}
                onChange={setPrice}
                className="w-full px-3 py-1.5 bg-[#050505] border border-white/10 text-white rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none transition-all text-sm"
              />
            </div>

            {category === 'SaaS' && (
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Preço de Recorrência Mensal (R$)</label>
                <CurrencyInput
                  required
                  value={saasRecurringPrice}
                  onChange={setSaasRecurringPrice}
                  className="w-full px-3 py-1.5 bg-[#050505] border border-white/10 text-white rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none transition-all text-sm"
                />
              </div>
            )}

            {category !== 'SaaS' && (
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Tipo de Pagamento</label>
                <select
                  value={paymentType}
                  onChange={(e) => setPaymentType(e.target.value as PaymentType)}
                  className="w-full px-3 py-1.5 bg-[#050505] border border-white/10 text-white rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none transition-all appearance-none text-sm"
                >
                  <option value="Único" className="bg-[#050505]">Único</option>
                  <option value="Recorrente" className="bg-[#050505]">Recorrente</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Dias de Garantia</label>
              <input
                type="number"
                min="0"
                value={guaranteeDays}
                onChange={(e) => setGuaranteeDays(Number(e.target.value))}
                className="w-full px-3 py-1.5 bg-[#050505] border border-white/10 text-white rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none transition-all text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">Plataformas de Venda</label>
            <div className="flex flex-wrap gap-1.5">
              {availablePlatforms.map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePlatform(p)}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-xs font-medium border transition-all duration-300",
                    platforms.includes(p)
                      ? "bg-gradient-to-r from-[#3A0CA3]/40 to-transparent border-[#00D4FF]/50 text-[#00D4FF] shadow-[inset_0_0_10px_rgba(0,212,255,0.2)]"
                      : "bg-[#050505] border-white/10 text-gray-400 hover:bg-white/5 hover:text-gray-200"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Link do Site de Vendas (Opcional)</label>
              <input
                type="url"
                value={salesLink}
                onChange={(e) => setSalesLink(e.target.value)}
                placeholder="https://"
                className="w-full px-3 py-1.5 bg-[#050505] border border-white/10 text-white rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none transition-all placeholder-gray-600 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">URL da Foto (Opcional)</label>
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://"
                className="w-full px-3 py-1.5 bg-[#050505] border border-white/10 text-white rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none transition-all placeholder-gray-600 text-sm"
              />
            </div>
          </div>
          </form>
        </div>

        <div className="p-4 border-t border-white/10 flex justify-end gap-2 shrink-0 bg-[#050505]/50 backdrop-blur-md">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="product-form"
            className="px-4 py-2 bg-gradient-to-r from-[#3A0CA3] to-[#00D4FF] hover:shadow-[0_0_20px_rgba(0,212,255,0.5)] text-white rounded-lg text-sm font-medium transition-all duration-300 border-none"
          >
            {initialData ? 'Salvar Alterações' : 'Salvar Produto'}
          </button>
        </div>
      </div>
    </div>
  );
}

function RefundModal({ productId, onClose }: { productId: string, onClose: () => void }) {
  const { sales, refundSale } = useApp();
  const [selectedSaleId, setSelectedSaleId] = useState('');
  const [quantity, setQuantity] = useState(1);

  const productSales = sales.filter(s => s.productId === productId && s.quantity > s.refundedQuantity);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSaleId) return;
    refundSale(selectedSaleId, quantity);
    onClose();
  };

  const selectedSale = productSales.find(s => s.id === selectedSaleId);
  const maxRefundable = selectedSale ? selectedSale.quantity - selectedSale.refundedQuantity : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-gradient-to-b from-[#050505] to-[#020024] border border-white/10 rounded-xl w-full max-w-sm flex flex-col max-h-[90vh] shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-white/10 shrink-0">
          <h2 className="text-lg font-bold text-white">Reembolsar Venda</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="overflow-y-auto p-4 flex-1 custom-scrollbar">
          <form id="refund-form" onSubmit={handleSubmit} className="space-y-4">
            {productSales.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-4">Nenhuma venda disponível para reembolso neste produto.</p>
          ) : (
            <>
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Selecione o Registro de Venda</label>
                <select
                  required
                  value={selectedSaleId}
                  onChange={(e) => {
                    setSelectedSaleId(e.target.value);
                    setQuantity(1);
                  }}
                  className="w-full px-3 py-1.5 bg-[#050505] border border-white/10 text-white rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none transition-all appearance-none text-sm"
                >
                  <option value="" disabled className="bg-[#050505]">Selecione...</option>
                  {productSales.map(s => (
                    <option key={s.id} value={s.id} className="bg-[#050505]">
                      {new Date(s.date).toLocaleDateString('pt-BR')} - {s.quantity} vendas ({s.platforms?.join(', ') || 'N/A'})
                    </option>
                  ))}
                </select>
              </div>

              {selectedSale && (
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Quantidade a Reembolsar</label>
                  <input
                    type="number"
                    min="1"
                    max={maxRefundable}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-[#050505] border border-white/10 text-white rounded-lg focus:ring-1 focus:ring-[#00D4FF] focus:border-[#00D4FF] outline-none transition-all text-sm"
                  />
                  <p className="text-[10px] text-gray-500 mt-1">
                    Máximo disponível: {maxRefundable}
                  </p>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  form="refund-form"
                  disabled={!selectedSaleId}
                  className="w-full py-2 px-4 bg-orange-500/10 text-orange-400 border border-orange-500/20 hover:bg-orange-500/20 hover:shadow-[0_0_15px_rgba(249,115,22,0.3)] disabled:bg-white/5 disabled:text-gray-500 disabled:border-white/10 disabled:shadow-none disabled:cursor-not-allowed rounded-lg text-sm font-medium transition-all duration-300"
                >
                  Confirmar Reembolso
                </button>
              </div>
            </>
          )}
          </form>
        </div>
      </div>
    </div>
  );
}
