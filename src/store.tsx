import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Sale, Category, Platform, PaymentType, Goal, Refund } from './types';
import { getSupabase } from './lib/supabase';
import { User } from '@supabase/supabase-js';

interface AppState {
  user: User | null;
  loading: boolean;
  configError: string | null;
  products: Product[];
  sales: Sale[];
  refunds: Refund[];
  goals: Goal[];
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'active' | 'user_id'>) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  toggleProductStatus: (id: string) => Promise<void>;
  addSale: (sale: Omit<Sale, 'id' | 'date' | 'grossValue' | 'netValue' | 'fee' | 'refundedQuantity' | 'refundedValue' | 'user_id'>) => Promise<void>;
  deleteSale: (id: string) => Promise<void>;
  refundSale: (saleId: string, quantity: number) => Promise<void>;
  addGoal: (goal: Omit<Goal, 'id' | 'active' | 'user_id'>) => Promise<void>;
  toggleGoalStatus: (id: string) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  removeGoal: (id: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [configError, setConfigError] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);

  // Restore session
  useEffect(() => {
    let supabase;
    try {
      supabase = getSupabase();
    } catch (err: any) {
      setConfigError(err.message);
      setLoading(false);
      return;
    }

    const restoreSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setUser(session.user);
        await fetchData(session.user.id);
      }
      setLoading(false);
    };

    restoreSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        setUser(session.user);
        await fetchData(session.user.id);
      } else {
        setUser(null);
        setProducts([]);
        setSales([]);
        setRefunds([]);
        setGoals([]);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchData = async (userId: string) => {
    const supabase = getSupabase();
    const [
      { data: productsData },
      { data: salesData },
      { data: refundsData },
      { data: goalsData }
    ] = await Promise.all([
      supabase.from('products').select('*').eq('user_id', userId),
      supabase.from('sales').select('*').eq('user_id', userId),
      supabase.from('refunds').select('*').eq('user_id', userId),
      supabase.from('goals').select('*').eq('user_id', userId)
    ]);

    if (productsData) setProducts(productsData);
    if (salesData) setSales(salesData);
    if (refundsData) setRefunds(refundsData);
    if (goalsData) setGoals(goalsData);
  };

  const signIn = async (email: string, password: string) => {
    const supabase = getSupabase();
    return await supabase.auth.signInWithPassword({ email, password });
  };

  const signUp = async (email: string, password: string) => {
    const supabase = getSupabase();
    return await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        emailRedirectTo: window.location.origin
      }
    });
  };

  const signOut = async () => {
    const supabase = getSupabase();
    await supabase.auth.signOut();
  };

  const addProduct = async (productData: Omit<Product, 'id' | 'createdAt' | 'active' | 'user_id'>) => {
    if (!user) return;
    const supabase = getSupabase();
    const newProduct: Product = {
      ...productData,
      id: crypto.randomUUID(),
      user_id: user.id,
      createdAt: new Date().toISOString(),
      active: true,
    };

    const { error } = await supabase.from('products').insert(newProduct);
    if (error) throw error;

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
        user_id: user.id,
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
      
      const { error: saleError } = await supabase.from('sales').insert(newSale);
      if (saleError) throw saleError;
      
      setSales((prev) => [...prev, newSale]);
    }
  };

  const updateProduct = async (id: string, productData: Partial<Product>) => {
    const supabase = getSupabase();
    const { error } = await supabase.from('products').update(productData).eq('id', id);
    if (error) throw error;
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...productData } : p)));
  };

  const toggleProductStatus = async (id: string) => {
    const product = products.find(p => p.id === id);
    if (!product) return;
    const supabase = getSupabase();
    const newStatus = !product.active;
    const { error } = await supabase.from('products').update({ active: newStatus }).eq('id', id);
    if (error) throw error;
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, active: newStatus } : p)));
  };

  const addSale = async (saleData: Omit<Sale, 'id' | 'date' | 'grossValue' | 'netValue' | 'fee' | 'refundedQuantity' | 'refundedValue' | 'user_id'>) => {
    if (!user) return;
    const supabase = getSupabase();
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
      user_id: user.id,
      date: new Date().toISOString(),
      grossValue,
      fee,
      netValue,
      refundedQuantity: 0,
      refundedValue: 0,
      deleted: false
    };

    const { error } = await supabase.from('sales').insert(newSale);
    if (error) throw error;

    setSales((prev) => [...prev, newSale]);
  };

  const deleteSale = async (id: string) => {
    const supabase = getSupabase();
    const { error } = await supabase.from('sales').update({ deleted: true }).eq('id', id);
    if (error) throw error;
    setSales(prev => prev.map(s => s.id === id ? { ...s, deleted: true } : s));
  };

  const refundSale = async (saleId: string, quantity: number) => {
    if (!user) return;
    const supabase = getSupabase();
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return;

    const availableToRefund = sale.quantity - sale.refundedQuantity;
    const actualRefundedQuantity = Math.min(availableToRefund, quantity);

    if (actualRefundedQuantity <= 0) return;

    const netValuePerItem = sale.netValue / sale.quantity;
    const refundValue = actualRefundedQuantity * netValuePerItem;

    const newRefund: Refund = {
      id: crypto.randomUUID(),
      user_id: user.id,
      saleId: sale.id,
      date: new Date().toISOString(),
      quantity: actualRefundedQuantity,
      value: refundValue
    };

    const { error } = await supabase.from('refunds').insert(newRefund);
    if (error) throw error;

    setRefunds(prev => [...prev, newRefund]);
    setSales(prev => prev.map(s => 
      s.id === saleId 
        ? { ...s, refundedQuantity: s.refundedQuantity + actualRefundedQuantity, refundedValue: s.refundedValue + refundValue } 
        : s
    ));
  };

  const addGoal = async (goalData: Omit<Goal, 'id' | 'active' | 'user_id'>) => {
    if (!user) return;
    const supabase = getSupabase();
    const newGoal: Goal = {
      ...goalData,
      id: crypto.randomUUID(),
      user_id: user.id,
      active: true,
      deleted: false
    };
    const { error } = await supabase.from('goals').insert(newGoal);
    if (error) throw error;
    setGoals(prev => [...prev, newGoal]);
  };

  const toggleGoalStatus = async (id: string) => {
    const goal = goals.find(g => g.id === id);
    if (!goal) return;
    const supabase = getSupabase();
    const newStatus = !goal.active;
    const { error } = await supabase.from('goals').update({ active: newStatus }).eq('id', id);
    if (error) throw error;
    setGoals(prev => prev.map(g => g.id === id ? { ...g, active: newStatus } : g));
  };

  const deleteGoal = async (id: string) => {
    const supabase = getSupabase();
    const { error } = await supabase.from('goals').update({ deleted: true }).eq('id', id);
    if (error) throw error;
    setGoals(prev => prev.map(g => g.id === id ? { ...g, deleted: true } : g));
  };

  const removeGoal = async (id: string) => {
    const supabase = getSupabase();
    const { error } = await supabase.from('goals').delete().eq('id', id);
    if (error) throw error;
    setGoals(prev => prev.filter(g => g.id !== id));
  };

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
