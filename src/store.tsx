import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Sale, Goal, Refund } from './types';

interface AppState {
  user: { id: string } | null;
  loading: boolean;
  configError: string | null;
  products: Product[];
  sales: Sale[];
  refunds: Refund[];
  goals: Goal[];
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'active' | 'user_id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  toggleProductStatus: (id: string) => void;
  addSale: (sale: Omit<Sale, 'id' | 'date' | 'grossValue' | 'netValue' | 'fee' | 'refundedQuantity' | 'refundedValue' | 'user_id'>) => void;
  deleteSale: (id: string) => void;
  refundSale: (saleId: string, quantity: number) => void;
  addGoal: (goal: Omit<Goal, 'id' | 'active' | 'user_id'>) => void;
  toggleGoalStatus: (id: string) => void;
  deleteGoal: (id: string) => void;
  removeGoal: (id: string) => void;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user] = useState<{ id: string } | null>({ id: 'local-user' });
  const [loading, setLoading] = useState(false);
  const [configError] = useState<string | null>(null);
  
  const [products, setProducts] = useState<Product[]>(() => JSON.parse(localStorage.getItem('products') || '[]'));
  const [sales, setSales] = useState<Sale[]>(() => JSON.parse(localStorage.getItem('sales') || '[]'));
  const [refunds, setRefunds] = useState<Refund[]>(() => JSON.parse(localStorage.getItem('refunds') || '[]'));
  const [goals, setGoals] = useState<Goal[]>(() => JSON.parse(localStorage.getItem('goals') || '[]'));

  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('refunds', JSON.stringify(refunds));
  }, [refunds]);

  useEffect(() => {
    localStorage.setItem('goals', JSON.stringify(goals));
  }, [goals]);

  const addProduct = (productData: Omit<Product, 'id' | 'createdAt' | 'active' | 'user_id'>) => {
    const newProduct: Product = {
      ...productData,
      id: crypto.randomUUID(),
      user_id: 'local-user',
      createdAt: new Date().toISOString(),
      active: true,
    };

    setProducts((prev) => [...prev, newProduct]);

    if (newProduct.category === 'SaaS') {
      const price = newProduct.price;
      const grossValue = price;
      
      let feePerItem = 0;
      if (newProduct.platforms && newProduct.platforms.length > 0) {
        const platform = newProduct.platforms[0];
        switch (platform) {
          case 'Cakto':
          case 'Ticto':
            feePerItem = 2.49;
            break;
          case 'Hotmart':
          case 'PerfectPay':
          case 'Kirvano':
            feePerItem = (price * 0.099) + 1.00;
            break;
          case 'Kiwify':
            feePerItem = (price * 0.0899) + 1.00;
            break;
          case 'Logzz':
          case 'Coinzz':
            feePerItem = price * 0.10;
            break;
          case 'ShopifyPay':
            feePerItem = (price * 0.035) + 0.30;
            break;
        }
      }
      
      const netValue = grossValue - feePerItem;

      const newSale: Sale = {
        id: crypto.randomUUID(),
        user_id: 'local-user',
        productId: newProduct.id,
        quantity: 1,
        trafficType: 'Orgânico',
        platforms: newProduct.platforms,
        paymentType: 'Único',
        investedValue: 0,
        date: new Date().toISOString(),
        grossValue,
        fee: feePerItem,
        netValue,
        refundedQuantity: 0,
        refundedValue: 0,
        deleted: false
      };
      
      setSales((prev) => [...prev, newSale]);
    }
  };

  const updateProduct = (id: string, productData: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...productData } : p)));
  };

  const toggleProductStatus = (id: string) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p)));
  };

  const addSale = (saleData: Omit<Sale, 'id' | 'date' | 'grossValue' | 'netValue' | 'fee' | 'refundedQuantity' | 'refundedValue' | 'user_id'>) => {
    const product = products.find((p) => p.id === saleData.productId);
    if (!product) return;

    const price = product.category === 'SaaS' && saleData.paymentType === 'Recorrente' 
      ? (product.saasRecurringPrice || 0) 
      : product.price;

    const grossValue = price * saleData.quantity;

    let totalFeePerItem = 0;
    const platforms = saleData.platforms || [];
    
    platforms.forEach(platform => {
      let feePerItem = 0;
      switch (platform) {
        case 'Cakto':
        case 'Ticto':
          feePerItem = 2.49;
          break;
        case 'Hotmart':
        case 'PerfectPay':
        case 'Kirvano':
          feePerItem = (price * 0.099) + 1.00;
          break;
        case 'Kiwify':
          feePerItem = (price * 0.0899) + 1.00;
          break;
        case 'Logzz':
        case 'Coinzz':
          feePerItem = price * 0.10;
          break;
        case 'ShopifyPay':
          feePerItem = (price * 0.035) + 0.30;
          break;
        default:
          feePerItem = 0;
      }
      totalFeePerItem += feePerItem;
    });
    
    const avgFeePerItem = platforms.length > 0 ? totalFeePerItem / platforms.length : 0;
    const fee = avgFeePerItem * saleData.quantity;
    const netValue = grossValue - fee - (saleData.trafficType === 'Tráfego Pago' ? saleData.investedValue : 0);

    const newSale: Sale = {
      ...saleData,
      id: crypto.randomUUID(),
      user_id: 'local-user',
      date: new Date().toISOString(),
      grossValue,
      fee,
      netValue,
      refundedQuantity: 0,
      refundedValue: 0,
      deleted: false
    };

    setSales((prev) => [...prev, newSale]);
  };

  const deleteSale = (id: string) => {
    setSales(prev => prev.map(s => s.id === id ? { ...s, deleted: true } : s));
  };

  const refundSale = (saleId: string, quantity: number) => {
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return;

    const availableToRefund = sale.quantity - sale.refundedQuantity;
    const actualRefundedQuantity = Math.min(availableToRefund, quantity);

    if (actualRefundedQuantity <= 0) return;

    const netValuePerItem = sale.netValue / sale.quantity;
    const refundValue = actualRefundedQuantity * netValuePerItem;

    const newRefund: Refund = {
      id: crypto.randomUUID(),
      user_id: 'local-user',
      saleId: sale.id,
      date: new Date().toISOString(),
      quantity: actualRefundedQuantity,
      value: refundValue
    };

    setRefunds(prev => [...prev, newRefund]);
    setSales(prev => prev.map(s => 
      s.id === saleId 
        ? { ...s, refundedQuantity: s.refundedQuantity + actualRefundedQuantity, refundedValue: s.refundedValue + refundValue } 
        : s
    ));
  };

  const addGoal = (goalData: Omit<Goal, 'id' | 'active' | 'user_id'>) => {
    const newGoal: Goal = {
      ...goalData,
      id: crypto.randomUUID(),
      user_id: 'local-user',
      active: true,
      deleted: false
    };
    setGoals(prev => [...prev, newGoal]);
  };

  const toggleGoalStatus = (id: string) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, active: !g.active } : g));
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, deleted: true } : g));
  };

  const removeGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const signIn = async () => ({ error: null });
  const signUp = async () => ({ error: null });
  const signOut = () => {};

  return (
    <AppContext.Provider value={{ 
      user, loading, configError, products, sales, refunds, goals, 
      addProduct, updateProduct, toggleProductStatus, 
      addSale, deleteSale, refundSale, 
      addGoal, toggleGoalStatus, deleteGoal, removeGoal,
      signIn, signUp, signOut
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
