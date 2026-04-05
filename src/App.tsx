/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from './store';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Registros } from './components/Registros';
import { ProdutosAtivos } from './components/ProdutosAtivos';
import { Metas } from './components/Metas';
import { Login } from './components/Login';
import { Loader2, AlertCircle } from 'lucide-react';

type Tab = 'dashboard' | 'registros' | 'produtos' | 'metas';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  
  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'dashboard' && <Dashboard />}
      {activeTab === 'registros' && <Registros />}
      {activeTab === 'produtos' && <ProdutosAtivos />}
      {activeTab === 'metas' && <Metas />}
    </Layout>
  );
}
