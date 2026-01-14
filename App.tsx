import React, { useState, useRef, useCallback } from 'react';
import { ReceiptData, ReceiptItem, THEMES } from './types';
import ReceiptPreview from './components/ReceiptPreview';
import { parseReceiptFromText } from './services/geminiService';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { 
  Plus, 
  Trash2, 
  Download, 
  Sparkles, 
  Loader2, 
  Printer, 
  Receipt as ReceiptIcon,
  Palette
} from 'lucide-react';

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const INITIAL_STATE: ReceiptData = {
  companyName: '',
  companyCNPJ: '',
  recipientName: '',
  date: getTodayDate(),
  items: [
    { id: '1', description: 'Consultoria Técnica', quantity: 1, unitPrice: 150.00 }
  ],
  colorTheme: 'slate'
};

const App: React.FC = () => {
  const [data, setData] = useState<ReceiptData>(INITIAL_STATE);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  
  const previewRef = useRef<HTMLDivElement>(null);

  // --- Handlers ---

  const handleInputChange = (field: keyof ReceiptData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const handleItemChange = (id: string, field: keyof ReceiptItem, value: string | number) => {
    setData(prev => ({
      ...prev,
      items: prev.items.map(item => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const addItem = () => {
    const newItem: ReceiptItem = {
      id: crypto.randomUUID(),
      description: '',
      quantity: 1,
      unitPrice: 0
    };
    setData(prev => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const removeItem = (id: string) => {
    setData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiLoading(true);
    setAiError(null);
    
    try {
      const parsedData = await parseReceiptFromText(aiPrompt);
      setData(prev => ({
        ...prev,
        ...parsedData,
        // Ensure items have IDs if the AI returned new items
        items: (parsedData.items || prev.items).map(item => ({
          ...item,
          id: item.id || crypto.randomUUID()
        }))
      }));
    } catch (err) {
      setAiError("Não foi possível processar o texto. Tente novamente com mais detalhes.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const generatePDF = async () => {
    if (!previewRef.current) return;
    setIsGeneratingPdf(true);

    try {
      const element = previewRef.current;
      const canvas = await html2canvas(element, {
        scale: 2, // Higher quality
        logging: false,
        useCORS: true,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Handle multi-page if necessary (though this design aims for single page)
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`comprovante_${data.date}.pdf`);
    } catch (err) {
      console.error("PDF Generation failed", err);
      alert("Erro ao gerar PDF.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      
      {/* LEFT SIDEBAR: Controls & Form */}
      <div className="w-full lg:w-[500px] bg-white border-r border-slate-200 h-auto lg:h-screen overflow-y-auto z-10 shadow-xl">
        <div className="p-6">
          <header className="mb-8 flex items-center gap-3">
            <div className="p-3 bg-indigo-600 rounded-lg text-white">
              <ReceiptIcon size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Gerador de Comprovante</h1>
              <p className="text-sm text-slate-500">Crie recibos profissionais</p>
            </div>
          </header>

          {/* AI Section */}
          <div className="mb-8 bg-indigo-50 border border-indigo-100 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2 text-indigo-700 font-semibold text-sm">
              <Sparkles size={16} />
              <span>Preenchimento Mágico (IA)</span>
            </div>
            <textarea
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Ex: Vendi consultoria de marketing por 2500 reais para a empresa Acme Corp hoje."
              className="w-full text-sm p-3 rounded-lg border-indigo-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-h-[80px] mb-3 bg-white"
            />
            {aiError && <p className="text-xs text-red-500 mb-2">{aiError}</p>}
            <button
              onClick={handleAiGenerate}
              disabled={isAiLoading || !aiPrompt.trim()}
              className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition flex items-center justify-center gap-2"
            >
              {isAiLoading ? <Loader2 className="animate-spin" size={16} /> : 'Preencher Formulário'}
            </button>
          </div>

          <hr className="my-6 border-slate-100" />

          {/* Manual Form */}
          <div className="space-y-6">
            
            {/* Theme Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Palette size={14} /> Cor do Tema
              </label>
              <div className="flex gap-3">
                {THEMES.map(theme => (
                  <button
                    key={theme.id}
                    onClick={() => handleInputChange('colorTheme', theme.id)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      data.colorTheme === theme.id 
                        ? 'border-slate-800 scale-110 shadow-md' 
                        : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: theme.hex }}
                    title={theme.name}
                  />
                ))}
              </div>
            </div>

            {/* Company Info */}
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome da Empresa</label>
                <input
                  type="text"
                  value={data.companyName}
                  onChange={(e) => handleInputChange('companyName', e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none transition"
                  placeholder="Sua Empresa Ltda"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">CNPJ</label>
                <input
                  type="text"
                  value={data.companyCNPJ}
                  onChange={(e) => handleInputChange('companyCNPJ', e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none transition"
                  placeholder="00.000.000/0001-00"
                />
              </div>
            </div>

            {/* Receipt Details */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Pagador (Cliente)</label>
                <input
                  type="text"
                  value={data.recipientName}
                  onChange={(e) => handleInputChange('recipientName', e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none transition"
                  placeholder="Nome do Cliente"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Data</label>
                <input
                  type="date"
                  value={data.date}
                  onChange={(e) => handleInputChange('date', e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-slate-400 focus:border-transparent outline-none transition"
                />
              </div>
            </div>

            {/* Items */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-slate-700">Itens / Serviços</label>
              </div>
              <div className="space-y-3">
                {data.items.map((item, index) => (
                  <div key={item.id} className="flex gap-2 items-start bg-slate-50 p-2 rounded-md border border-slate-200 group">
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                        placeholder="Descrição"
                        className="w-full p-1.5 text-sm bg-white border border-slate-300 rounded focus:border-indigo-500 outline-none"
                      />
                      <div className="flex gap-2">
                        <div className="w-20">
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                            className="w-full p-1.5 text-sm bg-white border border-slate-300 rounded focus:border-indigo-500 outline-none"
                            placeholder="Qtd"
                          />
                        </div>
                        <div className="flex-1 relative">
                          <span className="absolute left-2 top-1.5 text-slate-400 text-sm">R$</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.unitPrice}
                            onChange={(e) => handleItemChange(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                            className="w-full p-1.5 pl-8 text-sm bg-white border border-slate-300 rounded focus:border-indigo-500 outline-none"
                            placeholder="0,00"
                          />
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition mt-1"
                      title="Remover item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addItem}
                  className="w-full py-2 border-2 border-dashed border-slate-300 text-slate-500 hover:border-slate-400 hover:text-slate-600 rounded-lg text-sm font-medium transition flex items-center justify-center gap-2"
                >
                  <Plus size={16} /> Adicionar Item
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: Preview Area */}
      <div className="flex-1 bg-slate-100 flex flex-col h-screen overflow-hidden">
        {/* Toolbar */}
        <div className="bg-white border-b border-slate-200 p-4 flex justify-between items-center shadow-sm z-20">
          <h2 className="font-semibold text-slate-700 hidden md:block">Pré-visualização</h2>
          <div className="flex gap-2 w-full md:w-auto justify-end">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg text-sm font-medium shadow-sm transition flex items-center gap-2"
            >
              <Printer size={16} />
              <span className="hidden sm:inline">Imprimir</span>
            </button>
            <button
              onClick={generatePDF}
              disabled={isGeneratingPdf}
              className="px-4 py-2 bg-slate-900 text-white hover:bg-slate-800 rounded-lg text-sm font-medium shadow-md transition flex items-center gap-2 disabled:opacity-70"
            >
              {isGeneratingPdf ? <Loader2 className="animate-spin" size={16} /> : <Download size={16} />}
              <span>Baixar PDF</span>
            </button>
          </div>
        </div>

        {/* Scrollable Preview Canvas */}
        <div className="flex-1 overflow-auto p-4 md:p-8 flex items-start justify-center">
          <div className="scale-[0.6] sm:scale-[0.7] md:scale-[0.85] lg:scale-100 origin-top transition-transform duration-300">
             <ReceiptPreview ref={previewRef} data={data} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;