
import React, { useState, useEffect, useCallback } from 'react';
import { Bell, Search, ShieldCheck } from 'lucide-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster, toast } from 'sonner';

import Sidebar from './components/Sidebar.tsx';
import DashboardManager from './components/DashboardManager.tsx';
import ClientsPage from './components/ClientsPage.tsx';
import ProcessesPage from './components/ProcessesPage.tsx';
import ReferralsAdminPage from './components/ReferralsAdminPage.tsx';
import PartnersPage from './components/PartnersPage.tsx';
import ControllingPage from './components/ControllingPage.tsx';
import FinancePage from './components/FinancePage.tsx';
import DocumentsPage from './components/DocumentsPage.tsx';
import SettingsPage from './components/SettingsPage.tsx';
import UsersPage from './components/UsersPage.tsx';
import LoginPortal from './components/auth/LoginPortal.tsx';
import PartnerPortal from './components/PartnerPortal.tsx';
import { UserRole } from './types.ts';

const queryClient = new QueryClient();

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('legisflow_internal_session');
    if (saved) {
      const userData = JSON.parse(saved);
      setUser(userData);
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('legisflow_internal_session');
    setUser(null);
    setIsLoggedIn(false);
    toast.info('Sessão encerrada com segurança.');
  }, []);

  const handleLoginSuccess = (userData, remember) => {
    setUser(userData);
    if (remember) {
      localStorage.setItem('legisflow_internal_session', JSON.stringify(userData));
    }
    setIsLoggedIn(true);
    toast.success(`Bem-vindo, ${userData.name}!`);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return React.createElement(DashboardManager);
      case 'clients': return React.createElement(ClientsPage);
      case 'processes': return React.createElement(ProcessesPage);
      case 'referrals': return React.createElement(ReferralsAdminPage);
      case 'partners': return React.createElement(PartnersPage);
      case 'controlling': return React.createElement(ControllingPage);
      case 'finance': return React.createElement(FinancePage);
      case 'documents': return React.createElement(DocumentsPage);
      case 'users': return React.createElement(UsersPage);
      case 'settings': return React.createElement(SettingsPage, { user });
      default: return React.createElement(DashboardManager);
    }
  };

  if (!isLoggedIn) {
    return React.createElement(LoginPortal, { onSuccess: handleLoginSuccess });
  }

  // Visão exclusiva para o Parceiro Externo
  if (user?.role === UserRole.PARTNER) {
    return React.createElement(QueryClientProvider, { client: queryClient },
      React.createElement(Toaster, { position: "top-right", richColors: true }),
      React.createElement(PartnerPortal, { user, onLogout: handleLogout })
    );
  }

  return React.createElement(QueryClientProvider, { client: queryClient },
    React.createElement(Toaster, { position: "top-right", richColors: true }),
    React.createElement('div', { className: "min-h-screen bg-[#F9FAFB] flex" },
      React.createElement(Sidebar, { 
        activeTab, 
        setActiveTab, 
        userRole: user?.role, 
        onLogout: handleLogout 
      }),
      React.createElement('main', { className: "flex-1 ml-[240px] flex flex-col min-h-screen" },
        React.createElement('header', { className: "h-20 bg-white border-b border-gray-100 px-10 flex items-center justify-between sticky top-0 z-40 shadow-sm shadow-black/[0.01]" },
          React.createElement('div', { className: "flex items-center gap-10 flex-1" },
            React.createElement('div', { className: "flex items-center gap-3 border-r border-slate-100 pr-10" },
               React.createElement(ShieldCheck, { className: "text-indigo-600", size: 18 }),
               React.createElement('span', { className: "text-slate-900 font-black text-[11px] uppercase tracking-[0.3em]" }, "Gestão Proprietária")
            ),
            React.createElement('div', { className: "max-w-md w-full relative group" },
              React.createElement(Search, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }),
              React.createElement('input', { 
                type: "text", 
                placeholder: "Pesquisa inteligente...", 
                className: "w-full bg-slate-50 border-none rounded-2xl py-3 pl-12 pr-4 text-xs font-bold text-slate-800 focus:ring-4 focus:ring-indigo-600/5 transition-all shadow-inner" 
              })
            )
          ),
          React.createElement('div', { className: "flex items-center gap-8" },
            React.createElement('button', { className: "text-slate-400 hover:text-indigo-600 relative p-2" },
              React.createElement(Bell, { size: 22 }),
              React.createElement('span', { className: "absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" })
            ),
            React.createElement('div', { className: "flex items-center gap-4 ml-2 border-l border-slate-100 pl-10" },
              React.createElement('div', { className: "w-10 h-10 rounded-2xl bg-slate-900 flex items-center justify-center text-white font-black text-xs shadow-lg" }, user?.name?.charAt(0).toUpperCase()),
              React.createElement('div', { className: "flex flex-col text-right" },
                React.createElement('span', { className: "text-slate-900 font-black text-xs leading-none uppercase tracking-tighter" }, user?.name),
                React.createElement('span', { className: "text-[9px] text-slate-400 font-bold uppercase mt-1" }, user?.jobTitle)
              )
            )
          )
        ),
        React.createElement('div', { className: "p-12 max-w-[1600px] w-full mx-auto" }, renderContent())
      )
    )
  );
};

export default App;
