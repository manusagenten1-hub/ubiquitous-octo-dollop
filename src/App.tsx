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
  const { user, loading, configError } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  if (configError) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8 max-w-md backdrop-blur-xl">
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-4">Configuração Necessária</h1>
          <p className="text-gray-400 mb-6">
            Para que o GestãoPro funcione, você precisa configurar as credenciais do Supabase no menu <strong>Settings</strong>.
          </p>
          <div className="space-y-3 text-left bg-black/40 p-4 rounded-xl border border-white/5 font-mono text-xs">
            <p className="text-gray-500">Variáveis necessárias:</p>
            <p className="text-[#00D4FF]">VITE_SUPABASE_URL</p>
            <p className="text-[#00D4FF]">VITE_SUPABASE_ANON_KEY</p>
          </div>
          <p className="text-gray-500 text-xs mt-6">
            Após adicionar as variáveis, a aplicação irá carregar automaticamente.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-[#00D4FF] animate-spin mb-4" />
        <p className="text-gray-400 font-medium animate-pulse">Carregando sua sessão...</p>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'dashboard' && <Dashboard />}
      {activeTab === 'registros' && <Registros />}
      {activeTab === 'produtos' && <ProdutosAtivos />}
      {activeTab === 'metas' && <Metas />}
    </Layout>
  );
}
