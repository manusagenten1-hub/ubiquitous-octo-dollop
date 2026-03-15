export type Category = 'Infoprodutos' | 'Nutra' | 'SaaS' | 'Drop' | 'Outros';

export type Platform = 
  | 'Cakto' 
  | 'Ticto' 
  | 'Kiwify' 
  | 'Hotmart' 
  | 'PerfectPay' 
  | 'Kirvano' 
  | 'Logzz' 
  | 'Coinzz' 
  | 'ShopifyPay' 
  | 'Stripe' 
  | 'Pagar.me' 
  | 'Pix' 
  | 'Cartão' 
  | 'Boleto';

export type PaymentType = 'Único' | 'Recorrente';

export type GoalType = 'Ganhos' | 'Vendas';
export type GoalPeriod = 'Semanal' | 'Mensal';

export interface Goal {
  id: string;
  user_id: string;
  type: GoalType;
  period: GoalPeriod;
  targetValue: number;
  startDate: string;
  endDate: string;
  active: boolean;
  deleted?: boolean;
}

export interface Product {
  id: string;
  user_id: string;
  category: Category;
  name: string; // For SaaS: Commerce Name
  price: number; // For SaaS: Entry Price
  paymentType: PaymentType;
  platforms: Platform[];
  
  // SaaS Specific
  saasOwnerName?: string;
  saasRecurringPrice?: number;
  
  // Outros Specific
  customCategoryName?: string;
  
  // Optional details
  photoUrl?: string;
  salesLink?: string;
  guaranteeDays?: number;
  
  active: boolean;
  createdAt: string;
}

export interface Refund {
  id: string;
  user_id: string;
  saleId: string;
  date: string;
  quantity: number;
  value: number;
}

export interface Sale {
  id: string;
  user_id: string;
  productId: string;
  date: string;
  quantity: number;
  trafficType: 'Orgânico' | 'Tráfego Pago';
  platforms: Platform[];
  paymentType: PaymentType;
  investedValue: number;
  grossValue: number;
  fee: number;
  netValue: number;
  refundedQuantity: number;
  refundedValue: number;
  deleted?: boolean;
}
