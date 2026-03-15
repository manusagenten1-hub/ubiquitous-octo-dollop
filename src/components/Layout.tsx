import React, { useState } from 'react';
import { LayoutDashboard, FileText, Package, Menu, X, Target, LogOut } from 'lucide-react';
import { cn } from '../lib/utils';
import { useApp } from '../store';

type Tab = 'dashboard' | 'registros' | 'produtos' | 'metas';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

export function Layout({ children, activeTab, setActiveTab }: LayoutProps) {
  const { signOut, user } = useApp();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'registros', label: 'Registros', icon: FileText },
    { id: 'produtos', label: 'Produtos & Serviços Ativos', icon: Package },
    { id: 'metas', label: 'Metas', icon: Target },
  ] as const;

  return (
    <div className="flex h-screen bg-gradient-to-br from-[#050505] via-[#020024] to-[#050505] text-white">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/50 lg:hidden" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-30 w-52 bg-[#050505]/80 backdrop-blur-xl border-r border-white/10 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between h-12 px-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-[#3A0CA3] to-[#00D4FF] rounded-lg flex items-center justify-center shadow-[0_0_10px_rgba(0,212,255,0.5)]">
              <LayoutDashboard className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-base font-bold text-white tracking-wide">GestãoPro</span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <nav className="p-2 space-y-1 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsSidebarOpen(false);
                }}
                className={cn(
                  "flex items-center w-full px-2.5 py-1.5 text-xs font-medium rounded-lg transition-all duration-300",
                  activeTab === item.id 
                    ? "bg-gradient-to-r from-[#3A0CA3]/40 to-transparent text-[#00D4FF] border-l-2 border-[#00D4FF] shadow-[inset_4px_0_0_rgba(0,212,255,0.2)]" 
                    : "text-gray-400 hover:bg-white/5 hover:text-gray-200"
                )}
              >
                <Icon className="w-3.5 h-3.5 mr-2" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-2 border-t border-white/10">
          <div className="px-2.5 py-2 mb-2">
            <p className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Usuário</p>
            <p className="text-xs text-gray-300 truncate font-medium">{user?.email}</p>
          </div>
          <button
            onClick={() => signOut()}
            className="flex items-center w-full px-2.5 py-1.5 text-xs font-medium rounded-lg text-red-400 hover:bg-red-500/10 transition-all duration-300"
          >
            <LogOut className="w-3.5 h-3.5 mr-2" />
            Sair da Conta
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="flex items-center justify-between h-12 px-3 bg-[#050505]/90 backdrop-blur-md border-b border-white/10 lg:hidden">
          <button onClick={() => setIsSidebarOpen(true)} className="text-gray-400 hover:text-white">
            <Menu className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-gradient-to-br from-[#3A0CA3] to-[#00D4FF] rounded flex items-center justify-center shadow-[0_0_8px_rgba(0,212,255,0.5)]">
              <LayoutDashboard className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-bold text-white">GestãoPro</span>
          </div>
          <div className="w-4" /> {/* Spacer */}
        </header>
        <main className="flex-1 overflow-y-auto p-3 lg:p-4">
          {children}
        </main>
      </div>
    </div>
  );
}
