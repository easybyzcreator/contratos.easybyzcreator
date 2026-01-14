
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BRAND } from '../constants';
import { ShieldCheck, LayoutDashboard, Users, Lock } from 'lucide-react';

const Navbar: React.FC = () => {
  const location = useLocation();
  
  // Identifica se é uma rota do CLIENTE
  const isClientPortal = location.pathname.startsWith('/assinar/') || 
                        (location.pathname.startsWith('/contrato/') && !location.state?.fromAdmin);

  return (
    <nav className="bg-brand-dark border-b border-white/10 p-4 sticky top-0 z-50 no-print">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src={BRAND.logo} alt="Logo" className="h-10 w-auto" />
          <span className="font-bold text-lg hidden sm:block">EASY BYZ CREATOR</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-6">
          {!isClientPortal ? (
            <div className="flex items-center gap-4 sm:gap-6">
              <Link 
                to="/" 
                className={`flex items-center gap-2 text-sm transition-colors ${location.pathname === '/' ? 'text-brand-green font-bold' : 'text-white/70 hover:text-brand-green'}`}
              >
                <LayoutDashboard size={18} />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              <Link 
                to="/clientes" 
                className={`flex items-center gap-2 text-sm transition-colors ${location.pathname === '/clientes' ? 'text-brand-green font-bold' : 'text-white/70 hover:text-brand-green'}`}
              >
                <Users size={18} />
                <span className="hidden sm:inline">Meus Clientes</span>
              </Link>
              <div className="hidden xs:flex items-center gap-1 text-[10px] text-brand-green bg-brand-green/10 px-3 py-1 rounded-full border border-brand-green/20 font-bold uppercase tracking-wider">
                <ShieldCheck size={14} />
                <span>Gestor</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[10px] text-brand-blue bg-brand-blue/10 px-4 py-2 rounded-full border border-brand-blue/20">
              <Lock size={14} />
              <span className="font-bold uppercase tracking-[0.15em]">Portal do Cliente Seguro</span>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
