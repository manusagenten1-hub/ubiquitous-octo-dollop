-- Products table
create table products (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null,
  category text not null,
  name text not null,
  price numeric not null,
  paymentType text not null,
  platforms text[] not null,
  saasOwnerName text,
  saasRecurringPrice numeric,
  customCategoryName text,
  photoUrl text,
  salesLink text,
  guaranteeDays integer,
  active boolean default true,
  createdAt timestamp with time zone default now()
);

-- Sales table
create table sales (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null,
  productId uuid references products not null,
  date timestamp with time zone default now(),
  quantity integer not null,
  trafficType text not null,
  platforms text[] not null,
  paymentType text not null,
  investedValue numeric not null,
  grossValue numeric not null,
  fee numeric not null,
  netValue numeric not null,
  refundedQuantity integer default 0,
  refundedValue numeric default 0,
  deleted boolean default false
);

-- Refunds table
create table refunds (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null,
  saleId uuid references sales not null,
  date timestamp with time zone default now(),
  quantity integer not null,
  value numeric not null
);

-- Goals table
create table goals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null,
  type text not null,
  period text not null,
  targetValue numeric not null,
  startDate timestamp with time zone not null,
  endDate timestamp with time zone not null,
  active boolean default true,
  deleted boolean default false
);

-- Enable RLS
alter table products enable row level security;
alter table sales enable row level security;
alter table refunds enable row level security;
alter table goals enable row level security;

-- Policies
create policy "Users can only access their own products" on products for all using (auth.uid() = user_id);
create policy "Users can only access their own sales" on sales for all using (auth.uid() = user_id);
create policy "Users can only access their own refunds" on refunds for all using (auth.uid() = user_id);
create policy "Users can only access their own goals" on goals for all using (auth.uid() = user_id);
