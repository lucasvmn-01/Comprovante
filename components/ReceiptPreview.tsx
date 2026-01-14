import React, { forwardRef } from 'react';
import { ReceiptData, THEMES } from '../types';

interface ReceiptPreviewProps {
  data: ReceiptData;
}

const ReceiptPreview = forwardRef<HTMLDivElement, ReceiptPreviewProps>(({ data }, ref) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const calculateTotal = () => {
    return data.items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    // Split explicitly to avoid timezone conversion issues (UTC vs Local)
    const [year, month, day] = dateString.split('-').map(Number);
    // Create date object using local time constructor: new Date(year, monthIndex, day)
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(date);
  };

  const activeTheme = THEMES.find(t => t.id === data.colorTheme) || THEMES[0];

  return (
    <div className="w-full max-w-[210mm] mx-auto bg-white shadow-2xl overflow-hidden" style={{ aspectRatio: '1/1.4142' }}>
      {/* The Printable Area */}
      <div ref={ref} className="w-full h-full p-12 flex flex-col justify-between bg-white text-slate-800">
        
        {/* Header */}
        <div>
          <div className="flex justify-between items-start border-b-2 pb-8 mb-8" style={{ borderColor: activeTheme.hex }}>
            <div>
              <h1 className="text-4xl font-bold tracking-tight mb-2" style={{ color: activeTheme.hex }}>
                COMPROVANTE
              </h1>
              <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">Recibo de Pagamento</p>
            </div>
            <div className="text-right">
              <h2 className="text-xl font-bold text-slate-900">{data.companyName || 'Nome da Empresa'}</h2>
              <p className="text-slate-500 text-sm mt-1">{data.companyCNPJ || 'CNPJ: 00.000.000/0000-00'}</p>
            </div>
          </div>

          {/* Recipient & Date Info */}
          <div className="grid grid-cols-2 gap-8 mb-12">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400 font-bold mb-1">Recebemos de</p>
              <p className="text-lg font-medium text-slate-900">{data.recipientName || 'Nome do Cliente'}</p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wide text-slate-400 font-bold mb-1">Data</p>
              <p className="text-lg font-medium text-slate-900">{formatDate(data.date) || 'Data do Recibo'}</p>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-8">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-2 font-bold text-xs uppercase tracking-wider text-slate-500">Descrição</th>
                  <th className="text-center py-3 px-2 font-bold text-xs uppercase tracking-wider text-slate-500 w-24">Qtd</th>
                  <th className="text-right py-3 px-2 font-bold text-xs uppercase tracking-wider text-slate-500 w-32">Valor Unit.</th>
                  <th className="text-right py-3 px-2 font-bold text-xs uppercase tracking-wider text-slate-500 w-32">Total</th>
                </tr>
              </thead>
              <tbody className="font-mono text-sm">
                {data.items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400 italic">Nenhum item adicionado</td>
                  </tr>
                ) : (
                  data.items.map((item) => (
                    <tr key={item.id} className="border-b border-slate-100">
                      <td className="py-4 px-2 text-slate-700">{item.description}</td>
                      <td className="py-4 px-2 text-center text-slate-600">{item.quantity}</td>
                      <td className="py-4 px-2 text-right text-slate-600">{formatCurrency(item.unitPrice)}</td>
                      <td className="py-4 px-2 text-right font-medium text-slate-900">
                        {formatCurrency(item.quantity * item.unitPrice)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer / Totals */}
        <div>
          <div className="flex justify-end mb-12">
            <div className="w-1/2 bg-slate-50 p-6 rounded-lg border border-slate-100">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-slate-700">Total Geral</span>
                <span className="text-2xl font-bold" style={{ color: activeTheme.hex }}>
                  {formatCurrency(calculateTotal())}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-8 flex justify-between items-end">
             <div className="w-1/2">
                <div className="border-b border-slate-300 w-full h-8 mb-2"></div>
                <p className="text-xs text-slate-400 uppercase tracking-wide">Assinatura do Responsável</p>
             </div>
             <div className="text-right text-xs text-slate-300">
                Gerado automaticamente
             </div>
          </div>
        </div>
      </div>
    </div>
  );
});

ReceiptPreview.displayName = 'ReceiptPreview';

export default ReceiptPreview;