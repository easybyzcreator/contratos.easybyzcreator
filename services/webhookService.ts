
import { Contract } from '../types';

// URL OFICIAL FORNECIDA PELO USUÁRIO
const OFFICIAL_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbySBevJWxpUaMSX0O7oTLwYAYfFcRr4otWaZ1S5DHJnMW6Nv_gvOoN7cevUHZK7JtK4/exec';

export const webhookService = {
  sendToSheets: async (contract: Contract | any, isTest = false): Promise<boolean> => {
    const payload = isTest ? {
      status: 'TESTE_CONEXAO',
      id: 'TESTE-' + Math.floor(Math.random() * 1000),
      adminName: 'TESTE DE INTEGRAÇÃO AUTOMÁTICA',
      serviceType: 'SISTEMA EASY',
      createdAt: new Date().toLocaleString('pt-BR'),
      message: 'Conexão automática estabelecida com sucesso!'
    } : {
      // Dados Básicos e Status
      status: contract.status === 'signed' ? 'ASSINADO' : 'PENDENTE',
      deliveryStatus: contract.deliveryStatus === 'delivered' ? 'ENTREGUE' : 'PENDENTE',
      paymentStatus: contract.paymentStatus || 'awaiting_setup',
      
      // Identificadores
      id: contract.id,
      shortId: contract.shortId || '', // NOVO: ID Amigável
      adminName: contract.adminName,
      serviceType: contract.serviceType,
      
      // Financeiro
      planType: contract.planType,
      planValue: contract.planType === 'ANNUAL' ? contract.annualValue : contract.planValue,
      setupValue: contract.setupFee,
      nextDueDate: contract.nextDueDate || '',
      
      // Chaves de Recebimento
      zelleKey: contract.zelleKey || '',
      venmoKey: contract.venmoKey || '',
      pixKey: contract.paymentKey || '',
      paymentLink: contract.paymentLink || '',
      
      // Dados do Cliente (se houver)
      clientName: contract.clientData?.fullName || '',
      clientCPF: contract.clientData?.cpf || '',
      clientEmail: contract.clientData?.email || '',
      clientBirthDate: contract.clientData?.birthDate || '',
      clientWhatsApp: contract.clientData?.whatsapp || '',
      clientAddress: contract.clientData?.address || '',
      
      // Metadados de Assinatura
      ip: contract.metadata?.ip || '',
      signedAt: contract.signedAt || '',
      signatureUrl: contract.signatureImage || '',
      createdAt: contract.createdAt,
      
      // Links
      finalSystemLink: contract.finalSystemLink || ''
    };

    try {
      // Uso de no-cors para evitar problemas de Preflight com Google Scripts
      await fetch(OFFICIAL_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors', 
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });
      
      console.log('Dados sincronizados automaticamente com Google Sheets.');
      return true;
    } catch (error) {
      console.error('Erro na sincronização automática:', error);
      return false;
    }
  }
};
