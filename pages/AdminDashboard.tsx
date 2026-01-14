
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { webhookService } from '../services/webhookService';
import { Contract, PlanType, AdminFormData, Region, Clause } from '../types';
import ContractPreview from '../components/ContractPreview';
import { SERVICES, CONTRACT_TEMPLATE, PERSONALIZED_SERVICES, DEFAULT_INSTRUCTIONS_STANDARD, DEFAULT_INSTRUCTIONS_PERSONALIZED } from '../constants';
import { generateUUID, generateShortId } from '../utils';
import { Plus, CheckCircle2, Clock, Copy, Check, X, ChevronRight, LayoutGrid, Sparkles, PenTool, DollarSign, Wallet, ExternalLink, AlertTriangle, Building2, UserCircle, ScrollText, MessageSquareQuote } from 'lucide-react';

const PERSONALIZED_TAB = 'Contrato Personalizado';

const AdminDashboard: React.FC = () => {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [selectedService, setSelectedService] = useState<string>(SERVICES[1]);
  const [showModal, setShowModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const [formData, setFormData] = useState<AdminFormData>({
    serviceType: SERVICES[1],
    providerName: 'PATRICIA GUIMARÃES',
    providerBrand: 'EASY BYZ CREATOR',
    providerAddress: 'Santa Ana, CA - EUA',
    adminName: '',
    companyName: '',
    planType: PlanType.MONTHLY,
    planValue: '23.90',
    annualValue: '239.00',
    setupFee: '49.00',
    paymentKey: '',
    zelleKey: '',
    venmoKey: '',
    paymentLink: '',
    clauses: JSON.parse(JSON.stringify(CONTRACT_TEMPLATE.clauses)),
    hiddenFields: [],
    activationInstructions: DEFAULT_INSTRUCTIONS_STANDARD
  });

  useEffect(() => {
    const fetchContracts = async () => {
      setIsLoading(true);
      const data = await storageService.getAllContracts();
      setContracts(data);
      setIsLoading(false);
    };
    fetchContracts();
  }, []);

  const filteredContracts = contracts.filter(c => {
    if (selectedService === PERSONALIZED_TAB) {
      return PERSONALIZED_SERVICES.includes(c.serviceType) || (!SERVICES.includes(c.serviceType));
    }
    return c.serviceType === selectedService;
  });

  const handleOpenModal = () => {
    const serviceLower = selectedService.toLowerCase();
    const isPersonalized = selectedService === PERSONALIZED_TAB;
    const isBR = serviceLower.includes(' br');
    const isAgenda = serviceLower.includes('agenda');

    let defaultPlanValue = '23.90';
    let defaultAnnualValue = '239.00';
    let defaultSetupFee = '49.00';
    let initialServiceType = selectedService;
    let defaultInstructions = DEFAULT_INSTRUCTIONS_STANDARD;
    
    if (isPersonalized) {
      defaultPlanValue = ''; defaultAnnualValue = ''; defaultSetupFee = '';
      initialServiceType = PERSONALIZED_SERVICES[0];
      defaultInstructions = DEFAULT_INSTRUCTIONS_PERSONALIZED;
    } else if (isBR) {
      if (isAgenda) {
        defaultPlanValue = '54,90'; defaultAnnualValue = '545,00'; defaultSetupFee = '145,00';
      } else {
        defaultPlanValue = '119,50'; defaultAnnualValue = '1195,00'; defaultSetupFee = '145,00';
      }
    } else if (isAgenda) {
      defaultPlanValue = '10.90'; defaultAnnualValue = '109.00'; defaultSetupFee = '29.00';
    }
    
    setFormData({
      ...formData,
      serviceType: initialServiceType,
      adminName: '', 
      companyName: '', 
      paymentKey: '', 
      zelleKey: '', 
      venmoKey: '', 
      paymentLink: '',
      planValue: defaultPlanValue, 
      annualValue: defaultAnnualValue, 
      setupFee: defaultSetupFee,
      clauses: JSON.parse(JSON.stringify(CONTRACT_TEMPLATE.clauses)), 
      hiddenFields: [], 
      activationInstructions: defaultInstructions
    });
    setShowModal(true);
  };

  const handleClauseChange = (index: number, content: string) => {
    const newClauses = [...formData.clauses];
    newClauses[index].content = content;
    setFormData({ ...formData, clauses: newClauses });
  };

  const generateClientLink = (contract: Contract) => {
    if (!contract.shortId || contract.shortId === 'undefined') return "";
    return `${window.location.origin}/#/c/${contract.shortId}`;
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSyncing(true);
    
    const newId = generateUUID();
    const newShortId = generateShortId();
    const region: Region = formData.serviceType.toLowerCase().includes(' br') ? 'BR' : 'USA';
    
    const newContract: Contract = {
      ...formData,
      id: newId,
      shortId: newShortId,
      region,
      status: 'pending',
      createdAt: new Date().toLocaleString('pt-BR'),
    };

    try {
      await storageService.saveContract(newContract);
      await webhookService.sendToSheets(newContract);

      setContracts(prev => [newContract, ...prev]);
      setShowModal(false);
      setShowSuccess(newId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      alert("Erro ao salvar no banco de dados. Verifique sua conexão.");
    } finally {
      setIsSyncing(false);
    }
  };

  const copyLink = (contract: Contract) => {
    const link = generateClientLink(contract);
    if (!link) {
      alert('Erro: ID inválido.');
      return;
    }
    navigator.clipboard.writeText(link);
    alert('Link curto copiado!');
  };

  return (
    <div className="flex min-h-screen bg-brand-dark text-white">
      <aside className="w-64 border-r border-white/10 hidden lg:flex flex-col sticky top-0 h-screen bg-brand-dark/50 backdrop-blur-xl">
        <div className="p-6 flex-grow">
          <div className="flex items-center gap-2 mb-8 px-2 text-white/40 uppercase tracking-widest text-[10px] font-bold">
            <LayoutGrid size={16} className="text-brand-green" /> Serviços Easy
          </div>
          <nav className="space-y-1">
            {SERVICES.map((service) => (
              <button key={service} onClick={() => setSelectedService(service)} className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between group ${selectedService === service ? 'bg-brand-green/10 text-brand-green font-bold' : 'text-white/50 hover:bg-white/5'}`}>
                <span className="capitalize">{service}</span>
                {selectedService === service && <ChevronRight size={14} />}
              </button>
            ))}
            <div className="pt-4 mt-4 border-t border-white/5">
               <button onClick={() => setSelectedService(PERSONALIZED_TAB)} className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between group ${selectedService === PERSONALIZED_TAB ? 'bg-brand-blue/10 text-brand-blue font-bold' : 'text-white/30 hover:bg-white/5'}`}>
                <span className="flex items-center gap-2"><Sparkles size={16} /> Personalizado</span>
                {selectedService === PERSONALIZED_TAB && <ChevronRight size={14} />}
              </button>
            </div>
          </nav>
        </div>
      </aside>

      <main className="flex-grow p-4 md:p-8">
        {showSuccess && (
          <div className="mb-6 bg-brand-green/20 border border-brand-green/30 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4">
            <div className="flex items-center gap-3">
              <div className="bg-brand-green text-brand-dark p-2 rounded-full"><Check size={20} /></div>
              <div>
                <p className="font-bold text-brand-green uppercase tracking-wide text-xs">Contrato Gerado!</p>
                <p className="text-[10px] text-white/60">O link curto está pronto.</p>
              </div>
            </div>
            <button 
              onClick={() => {
                const c = contracts.find(c => c.id === showSuccess);
                if (c) copyLink(c);
              }}
              className="w-full sm:w-auto bg-brand-green text-brand-dark px-6 py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-2 hover:brightness-110 shadow-lg shadow-brand-green/20"
            >
              <Copy size={16} /> Copiar Link Curto
            </button>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold capitalize">{selectedService}</h1>
            <p className="text-white/40 text-sm">Controle de registros e assinaturas.</p>
          </div>
          <button onClick={handleOpenModal} className="font-bold px-6 py-4 rounded-xl bg-brand-green text-brand-dark shadow-xl shadow-brand-green/20 flex items-center justify-center gap-2 hover:scale-105 transition-transform">
            <Plus size={20} /> Novo Contrato
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Clock className="animate-spin text-brand-green mb-4" size={32} />
              <p className="text-white/40 text-xs font-bold uppercase">Carregando Nuvem...</p>
            </div>
          ) : filteredContracts.length === 0 ? (
            <div className="text-center py-20 bg-white/5 rounded-2xl border border-white/10">
              <Clock size={48} className="mx-auto mb-4 text-white/20" />
              <p className="text-white/40">Nenhum contrato aqui.</p>
            </div>
          ) : (
            filteredContracts.map(contract => (
              <div key={contract.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 group hover:bg-white/10 transition-all">
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${contract.status === 'signed' ? 'bg-brand-green/20 text-brand-green' : 'bg-brand-blue/20 text-brand-blue'}`}>
                    {contract.status === 'signed' ? <CheckCircle2 size={20} /> : <Clock size={20} />}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm uppercase">{contract.adminName || 'Cliente sem Nome'}</h3>
                    <p className="text-[10px] text-white/40">ID Curto: <span className="font-mono text-brand-blue">{contract.shortId}</span></p>
                  </div>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button onClick={() => copyLink(contract)} className="flex-1 sm:flex-initial px-4 py-2 bg-brand-blue/10 text-brand-blue border border-brand-blue/20 rounded-lg text-[10px] font-bold flex items-center justify-center gap-2 hover:bg-brand-blue/20 transition-all">
                    <Copy size={14} /> Link Curto
                  </button>
                  <a href={generateClientLink(contract)} target="_blank" rel="noreferrer" className="p-2.5 bg-white/5 text-white/60 border border-white/10 rounded-lg hover:text-white transition-all">
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-brand-dark/95 backdrop-blur-md overflow-hidden">
          <div className="bg-brand-dark border border-white/10 rounded-2xl w-full max-w-7xl shadow-2xl flex flex-col h-[95vh]">
            <div className="bg-white/5 border-b border-white/10 p-4 flex items-center justify-between">
              <h2 className="font-bold text-xs uppercase tracking-[0.2em] text-brand-green flex items-center gap-2">
                <PenTool size={18} /> Configuração Completa do Contrato
              </h2>
              <button onClick={() => setShowModal(false)} className="text-white/20 hover:text-white p-2"><X size={24} /></button>
            </div>

            <div className="flex flex-col lg:flex-row overflow-hidden flex-grow">
              <div className="p-4 sm:p-8 lg:w-1/2 overflow-y-auto custom-scrollbar bg-[#0C2533]">
                <form onSubmit={handleCreate} className="space-y-12 pb-10">
                  
                  <div className="space-y-6">
                    <h3 className="text-brand-green font-bold text-[10px] uppercase tracking-widest flex items-center gap-2 border-b border-white/5 pb-2">
                      <Building2 size={14} /> 01. Identificação da Contratada
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-white/40 mb-1">Nome Completo (Responsável)</label>
                        <input type="text" value={formData.providerName} onChange={e => setFormData({...formData, providerName: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-brand-green text-xs" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] font-bold uppercase text-white/40 mb-1">Marca/Fantasia</label>
                          <input type="text" value={formData.providerBrand} onChange={e => setFormData({...formData, providerBrand: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-brand-green text-xs" />
                        </div>
                        <div>
                          <label className="block text-[9px] font-bold uppercase text-white/40 mb-1">Sede / Endereço</label>
                          <input type="text" value={formData.providerAddress} onChange={e => setFormData({...formData, providerAddress: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-brand-green text-xs" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-brand-green font-bold text-[10px] uppercase tracking-widest flex items-center gap-2 border-b border-white/5 pb-2">
                      <UserCircle size={14} /> 02. Dados do Contratante
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-white/40 mb-1">Nome do Cliente</label>
                        <input type="text" required value={formData.adminName} onChange={e => setFormData({...formData, adminName: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-brand-green text-xs" placeholder="Ex: João Silva" />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-white/40 mb-1">Nome da Empresa</label>
                        <input type="text" required value={formData.companyName} onChange={e => setFormData({...formData, companyName: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-brand-green text-xs" placeholder="Ex: João Burguer" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-brand-green font-bold text-[10px] uppercase tracking-widest flex items-center gap-2 border-b border-white/5 pb-2">
                      <DollarSign size={14} /> 03. Plano e Valores
                    </h3>
                    <div className="bg-white/5 p-5 rounded-2xl border border-white/10 space-y-5">
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-white/40 mb-1">Título do Serviço</label>
                        <input type="text" value={formData.serviceType} onChange={e => setFormData({...formData, serviceType: e.target.value})} className="w-full bg-brand-dark border border-white/10 rounded-xl px-4 py-3 text-xs text-brand-blue font-bold" />
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setFormData({...formData, planType: PlanType.MONTHLY})} className={`flex-1 py-3 rounded-xl text-[10px] font-bold uppercase border transition-all ${formData.planType === PlanType.MONTHLY ? 'bg-brand-green border-brand-green text-brand-dark' : 'bg-white/5 border-white/10 text-white/40'}`}>Mensal</button>
                        <button type="button" onClick={() => setFormData({...formData, planType: PlanType.ANNUAL})} className={`flex-1 py-3 rounded-xl text-[10px] font-bold uppercase border transition-all ${formData.planType === PlanType.ANNUAL ? 'bg-brand-green border-brand-green text-brand-dark' : 'bg-white/5 border-white/10 text-white/40'}`}>Anual</button>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div><label className="block text-[8px] font-bold text-white/30 uppercase mb-1">V. Parcela ($)</label><input type="text" value={formData.planValue} onChange={e => setFormData({...formData, planValue: e.target.value})} className="w-full bg-brand-dark border border-white/10 rounded-lg p-3 text-xs" /></div>
                        <div><label className="block text-[8px] font-bold text-white/30 uppercase mb-1">V. Total Anual ($)</label><input type="text" value={formData.annualValue} onChange={e => setFormData({...formData, annualValue: e.target.value})} className="w-full bg-brand-dark border border-white/10 rounded-lg p-3 text-xs" /></div>
                        <div><label className="block text-[8px] font-bold text-white/30 uppercase mb-1">Setup / Taxa ($)</label><input type="text" value={formData.setupFee} onChange={e => setFormData({...formData, setupFee: e.target.value})} className="w-full bg-brand-dark border border-white/10 rounded-lg p-3 text-xs" /></div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-brand-green font-bold text-[10px] uppercase tracking-widest flex items-center gap-2 border-b border-white/5 pb-2">
                      <Wallet size={14} /> 04. Chaves de Pagamento
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-white/40 mb-1">Zelle</label>
                        <input type="text" value={formData.zelleKey} onChange={e => setFormData({...formData, zelleKey: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs" placeholder="Chave Zelle" />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-white/40 mb-1">Venmo</label>
                        <input type="text" value={formData.venmoKey} onChange={e => setFormData({...formData, venmoKey: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs" placeholder="Chave Venmo" />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-white/40 mb-1">PIX (Brasil)</label>
                        <input type="text" value={formData.paymentKey} onChange={e => setFormData({...formData, paymentKey: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs" placeholder="Chave PIX" />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-white/40 mb-1">Link de Pagamento</label>
                        <input type="text" value={formData.paymentLink} onChange={e => setFormData({...formData, paymentLink: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs" placeholder="https://..." />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-brand-green font-bold text-[10px] uppercase tracking-widest flex items-center gap-2 border-b border-white/5 pb-2">
                      <ScrollText size={14} /> 05. Instruções e Cláusulas
                    </h3>
                    <div className="space-y-6">
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-white/40 mb-1">Instruções de Ativação (Box Verde)</label>
                        <textarea rows={6} value={formData.activationInstructions} onChange={e => setFormData({...formData, activationInstructions: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[11px] text-white/70 outline-none focus:border-brand-green resize-none custom-scrollbar" />
                      </div>

                      <div className="space-y-4 pt-4 border-t border-white/5">
                        <label className="block text-[9px] font-bold uppercase text-brand-green mb-4 flex items-center gap-2">
                          <MessageSquareQuote size={14} /> Edição de Cláusulas Contratuais
                        </label>
                        {formData.clauses.map((clause, idx) => (
                          <div key={clause.id} className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2">
                            <span className="text-[10px] font-bold text-white/40 uppercase">Cláusula {clause.id}: {clause.title}</span>
                            <textarea value={clause.content} onChange={e => handleClauseChange(idx, e.target.value)} className="w-full bg-brand-dark border border-white/5 rounded-lg p-3 text-[10px] text-white/60 resize-none outline-none focus:border-brand-green" rows={3} />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="sticky bottom-0 pt-4 pb-2 bg-[#0C2533]">
                    <button type="submit" disabled={isSyncing} className="w-full font-bold py-5 rounded-2xl bg-brand-green text-brand-dark uppercase tracking-widest text-[11px] disabled:opacity-50 hover:brightness-110 shadow-lg shadow-brand-green/20 transition-all flex items-center justify-center gap-2">
                      {isSyncing ? <><Clock className="animate-spin" size={18} /> Sincronizando com a Nuvem...</> : <><Plus size={18} /> Salvar e Gerar Link Único</>}
                    </button>
                  </div>
                </form>
              </div>

              <div className="hidden lg:block lg:w-1/2 bg-white/5 p-8 border-l border-white/10 overflow-y-auto">
                <div className="sticky top-0">
                  <h3 className="text-[10px] font-bold uppercase text-white/20 mb-4 flex items-center gap-2">
                    <Clock size={14} /> Visão em Tempo Real do Cliente
                  </h3>
                  <div className="origin-top scale-[0.75] transform-gpu">
                    <ContractPreview {...formData} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
