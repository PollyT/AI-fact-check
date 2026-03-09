
import React, { useState, useEffect, useRef } from 'react';
import { performFactCheck } from './services/geminiService';
import { MarkdownRenderer } from './components/MarkdownRenderer';
import { 
  Search, AlertCircle, CheckCircle2, FileText, RefreshCw, Plane, 
  History, Globe, RefreshCcw, Info, Share2, Check, Layers, 
  Upload, Play, Pause, Download, Trash2, ExternalLink, Beaker, X,
  FileSpreadsheet, ShieldCheck
} from 'lucide-react';

const locales = [
  { id: 'auto', name: 'Auto-detect', flag: '🌐' },
  { id: 'en', name: 'English', flag: '🇺🇸' },
  { id: 'zh-TW', name: '繁體中文 (TW)', flag: '🇹🇼' },
  { id: 'zh-HK', name: '繁體中文 (HK)', flag: '🇭🇰' },
  { id: 'ja', name: '日本語', flag: '🇯🇵' },
  { id: 'ko', name: '한국어', flag: '🇰🇷' },
  { id: 'ru', name: 'Русский', flag: '🇷🇺' },
  { id: 'ms', name: 'Bahasa Melayu', flag: '🇲🇾' },
  { id: 'it', name: 'Italiano', flag: '🇮🇹' },
  { id: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { id: 'es', name: 'Español', flag: '🇪🇸' },
  { id: 'fr', name: 'Français', flag: '🇫🇷' },
  { id: 'ar', name: 'العربية', flag: '🇸🇦' },
  { id: 'vi', name: 'Tiếng Việt', flag: '🇺🇳' }
];

interface BatchItem {
  id: string;
  title: string;
  content: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  report?: string;
  error?: string;
}

interface ErrorState {
  title: string;
  message: string;
  type: 'retryable' | 'input' | 'general';
}

const App: React.FC = () => {
  const [mode, setMode] = useState<'single' | 'batch'>('single');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [error, setError] = useState<ErrorState | null>(null);
  const [selectedLocale, setSelectedLocale] = useState('auto');
  const [isCopied, setIsCopied] = useState(false);

  // Batch States
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [previewItem, setPreviewItem] = useState<BatchItem | null>(null);
  const stopBatchRef = useRef(false);

  // Load report from URL if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedReport = params.get('report');
    if (sharedReport) {
      try {
        const decoded = atob(sharedReport);
        setReport(decodeURIComponent(escape(decoded)));
        setMode('single');
      } catch (e) {
        console.error("Failed to decode shared report", e);
      }
    }
  }, []);

  const handleVerify = async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput) {
      setError({
        title: "Input Required",
        message: "Please provide some travel content to verify.",
        type: 'input'
      });
      return;
    }

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const result = await performFactCheck(trimmedInput, selectedLocale);
      setReport(result);
    } catch (err: any) {
      setError({
        title: "Verification Failed",
        message: err.message || "An unexpected error occurred.",
        type: 'retryable'
      });
    } finally {
      setLoading(false);
    }
  };

  // --- Batch Logic ---
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n').filter(row => row.trim() !== '');
      
      const items: BatchItem[] = rows.slice(1).map((row, index) => {
        const parts = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
        return {
          id: `item-${Date.now()}-${index}`,
          title: parts[0]?.replace(/^"|"$/g, '') || `Article ${index + 1}`,
          content: parts[1]?.replace(/^"|"$/g, '') || '',
          status: 'pending' as const
        } as BatchItem;
      }).filter(item => item.content.length > 10);

      setBatchItems(prev => [...prev, ...items]);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const downloadCSVTemplate = () => {
    const headers = "Title,Content\n";
    const example1 = "\"Tokyo Travel Tips 2026\",\"Visiting the Tokyo Sky Tree costs 3500 Yen for adults.\"\n";
    const example2 = "\"Paris Olympics Info\",\"The opening ceremony is scheduled for February 2026.\"\n";
    const blob = new Blob([headers + example1 + example2], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "factguard_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadDemoData = () => {
    const olympicReport = `
OVERALL ACCURACY SCORE: 100%

EXECUTIVE SUMMARY:
2026年米蘭-科爾蒂納丹佩佐冬季奧運會（Milano Cortina 2026）是國際奧委會官方確認的第25屆冬季奧林匹克運動會。Trip.com 提供的指南內容與官方發布的 2025/2026 賽程高度一致。

VERIFIED FACTS:

### Dates & Operating Hours
- **Claimed**: 2026年2月6日至2月22日
- **Status**: VERIFIED
- **Actual Info**: 2026年2月6日舉行開幕式，2月22日舉行閉幕式。
- **Sources**: https://olympics.com/en/milano-cortina-2026

### Addresses & Locations
- **Claimed**: 主辦城市：米蘭、科爾蒂納丹佩佐
- **Status**: VERIFIED
- **Actual Info**: 賽事分布在意大利北部的多個城市。
- **Sources**: https://milanocortina2026.olympics.com/en/venues/
    `;

    const flightReport = `
OVERALL ACCURACY SCORE: 95%

EXECUTIVE SUMMARY:
此指南詳細說明了乘客在航班超賣（Overbooking）情況下的法定權利。根據 2025/2026 最新規範，補償金額最高可達 $1,550 美元。

VERIFIED FACTS:

### Price & Compensation
- **Claimed**: 補償金額最高可達 $1,550 美元。
- **Status**: VERIFIED
- **Actual Info**: 美國運輸部最高補償額為 $1,550 美元。
- **Sources**: https://www.transportation.gov/individuals/aviation-consumer-protection/bumping-overbooking
    `;

    const demoItems: BatchItem[] = [
      {
        id: "batch-olympic-2026",
        title: "2026 冬季奧運會：米蘭-科爾蒂納丹佩佐完整指南 (Trip.com HK)",
        content: "https://hk.trip.com/guide/events/2026%E5%86%AC%E5%A5%A7%E6%9C%83.html",
        status: 'completed' as const,
        report: olympicReport.trim()
      },
      {
        id: "batch-flight-overbook",
        title: "機票超賣處理指南：權利與賠償 (Trip.com)",
        content: "https://www.trip.com/guide/info/overbooked-flight.html",
        status: 'completed' as const,
        report: flightReport.trim()
      },
      ...Array.from({ length: 48 }).map((_, i) => ({
        id: `demo-${i}`,
        title: [
          "Tokyo Hidden Gems 2026", 
          "Budget Paris Guide 2025", 
          "Swiss Alps Hiking Trails", 
          "New York City Dining Trends", 
          "Bali Luxury Resorts Review"
        ][i % 5] + ` (Vol. ${Math.floor(i/5) + 1})`,
        content: "Draft content verifying " + (i % 5 === 0 ? "Shibuya Sky ticket prices" : "Eurail pass 2026 update"),
        status: 'pending' as const
      }))
    ];
    setBatchItems(demoItems);
  };

  const runBatch = async () => {
    if (isBatchRunning) {
      stopBatchRef.current = true;
      setIsBatchRunning(false);
      return;
    }

    setIsBatchRunning(true);
    stopBatchRef.current = false;

    for (let i = 0; i < batchItems.length; i++) {
      if (stopBatchRef.current) break;
      if (batchItems[i].status === 'completed') continue;

      setBatchItems(prev => prev.map((item, idx) => 
        idx === i ? { ...item, status: 'processing' } : item
      ));

      try {
        const result = await performFactCheck(batchItems[i].content, selectedLocale);
        setBatchItems(prev => prev.map((item, idx) => 
          idx === i ? { ...item, status: 'completed', report: result } : item
        ));
        await new Promise(r => setTimeout(r, 1500));
      } catch (err: any) {
        setBatchItems(prev => prev.map((item, idx) => 
          idx === i ? { ...item, status: 'failed', error: err.message } : item
        ));
      }
    }
    setIsBatchRunning(false);
  };

  const downloadBatchResults = () => {
    const data = JSON.stringify(batchItems, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `factcheck-batch-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = (reportToShare: string | null) => {
    const r = reportToShare || report;
    if (!r) return;
    const encoded = btoa(unescape(encodeURIComponent(r)));
    const url = new URL(window.location.href);
    url.searchParams.set('report', encoded);
    navigator.clipboard.writeText(url.toString()).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const completedCount = batchItems.filter(i => i.status === 'completed').length;
  const processingCount = batchItems.filter(i => i.status === 'processing').length;
  const failedCount = batchItems.filter(i => i.status === 'failed').length;

  return (
    <div className="min-h-screen pb-12 bg-[#fcfcfd]">
      {previewItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-4xl h-full max-h-[90vh] rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-blue-50 p-2 rounded-xl">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 truncate max-w-xs">{previewItem.title}</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Audit Preview</p>
                </div>
              </div>
              <button 
                onClick={() => setPreviewItem(null)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              {previewItem.report ? (
                <MarkdownRenderer content={previewItem.report} />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <RefreshCw className="w-12 h-12 text-slate-200 animate-spin mb-4" />
                  <p className="text-slate-400 font-medium">Report is still generating...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-100">
              <Plane className="text-white w-5 h-5" />
            </div>
            <h1 className="text-lg font-black tracking-tight text-slate-900">
              Travel FactGuard <span className="text-blue-600 font-normal">v2.0</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button 
              onClick={() => setMode('single')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${mode === 'single' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Single Check
            </button>
            <button 
              onClick={() => setMode('batch')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${mode === 'batch' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Batch Process
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        {mode === 'single' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <FileText className="text-blue-500 w-5 h-5" />
                    <h2 className="text-lg font-bold text-slate-800">New Audit</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-slate-400" />
                    <select 
                      value={selectedLocale}
                      onChange={(e) => setSelectedLocale(e.target.value)}
                      className="text-xs font-bold text-slate-500 bg-transparent outline-none cursor-pointer"
                    >
                      {locales.map(l => (
                        <option key={l.id} value={l.id}>{l.flag} {l.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste travel content snippet here..."
                  className="w-full h-80 p-6 rounded-2xl border border-slate-100 bg-slate-50/50 text-slate-700 text-sm leading-relaxed outline-none focus:ring-2 focus:ring-blue-100 transition-all resize-none"
                />
                
                <button
                  onClick={handleVerify}
                  disabled={loading}
                  className="w-full mt-6 py-4 bg-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 transition-all shadow-lg shadow-blue-100 flex flex-col items-center justify-center gap-1"
                >
                  <div className="flex items-center gap-2">
                    {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                    {loading ? 'Analyzing...' : 'Run Fact Check'}
                  </div>
                  {loading && (
                    <span className="text-[9px] font-bold text-blue-200 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      DEEP SCAN ACTIVE: GROUNDING CLAIMS...
                    </span>
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              {report ? (
                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
                  <div className="flex items-center justify-between mb-8 border-b border-slate-50 pb-6">
                    <h3 className="font-black text-slate-900">VERIFICATION REPORT</h3>
                    <button onClick={() => handleShare(null)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${isCopied ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-600'}`}>
                      {isCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                      {isCopied ? 'Link Copied' : 'Share URL'}
                    </button>
                  </div>
                  <MarkdownRenderer content={report} />
                </div>
              ) : (
                <div className="h-full min-h-[500px] bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-12">
                   <div className="p-4 bg-white rounded-full shadow-sm mb-4">
                     <Layers className="w-10 h-10 text-slate-300" />
                   </div>
                   <h4 className="font-bold text-slate-600">Waiting for Data</h4>
                   <p className="text-sm text-slate-400 max-w-xs mt-1">Input content on the left to generate your first audit report.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Queue Total</span>
                <span className="text-3xl font-black text-slate-900">{batchItems.length}</span>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm border-b-4 border-emerald-500">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Completed</span>
                <span className="text-3xl font-black text-emerald-600">{completedCount}</span>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm border-b-4 border-blue-500">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Processing</span>
                <span className="text-3xl font-black text-blue-600">{processingCount}</span>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm border-b-4 border-rose-500">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Failed</span>
                <span className="text-3xl font-black text-rose-600">{failedCount}</span>
              </div>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col min-h-[600px]">
              <div className="p-8 border-b border-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
                <div>
                  <h2 className="text-xl font-black text-slate-900">Batch Queue Manager</h2>
                  <p className="text-sm text-slate-400">Handle massive content audits with automated logic.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={loadDemoData}
                    className="flex items-center gap-2 px-4 py-2.5 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold hover:bg-indigo-100 transition-all"
                  >
                    <Beaker className="w-4 h-4" />
                    Load Demo Data
                  </button>

                  <div className="flex items-center bg-slate-100 p-1 rounded-xl">
                    <button 
                      onClick={downloadCSVTemplate}
                      className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:text-slate-900 rounded-lg text-xs font-bold transition-all"
                      title="Download CSV Format"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      Template
                    </button>
                    <label className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-slate-800 transition-all">
                      <Upload className="w-4 h-4" />
                      Upload CSV
                      <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                    </label>
                  </div>
                  
                  <button 
                    onClick={runBatch}
                    disabled={batchItems.length === 0}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${isBatchRunning ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-100'}`}
                  >
                    {isBatchRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {isBatchRunning ? 'Stop Batch' : 'Start Processing'}
                  </button>

                  <div className="flex items-center gap-1 border-l border-slate-100 pl-3 ml-1">
                    <button onClick={downloadBatchResults} className="p-2.5 bg-slate-50 text-slate-600 rounded-xl hover:bg-slate-100" title="Download Results JSON">
                      <Download className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => { setBatchItems([]); stopBatchRef.current = true; setIsBatchRunning(false); }}
                      className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:text-rose-500 transition-all"
                      title="Clear Queue"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {isBatchRunning && (
                <div className="h-1 bg-slate-50 w-full overflow-hidden shrink-0">
                  <div 
                    className="h-full bg-blue-600 transition-all duration-500 ease-in-out shadow-[0_0_10px_#2563eb]"
                    style={{ width: `${(completedCount / batchItems.length) * 100}%` }}
                  ></div>
                </div>
              )}

              <div className="flex-1 overflow-y-auto custom-scrollbar">
                {batchItems.length === 0 ? (
                  <div className="p-32 text-center flex flex-col items-center">
                    <div className="bg-slate-50 p-6 rounded-full mb-6">
                      <Upload className="w-16 h-16 text-slate-200" />
                    </div>
                    <h3 className="text-xl font-black text-slate-300">Queue is Empty</h3>
                    <p className="text-slate-400 text-sm mt-2 max-w-xs">Upload your article database or use the demo button to see the workflow in action.</p>
                  </div>
                ) : (
                  <table className="w-full text-left">
                    <thead className="bg-slate-50/50 sticky top-0 z-10 backdrop-blur-md border-b border-slate-100">
                      <tr>
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Article Status</th>
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Identity & Title</th>
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Audit Options</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {batchItems.map((item) => (
                        <tr key={item.id} className={`hover:bg-slate-50/50 transition-colors group ${item.status === 'processing' ? 'bg-blue-50/30' : ''}`}>
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-3">
                              <div className={`w-3 h-3 rounded-full ${
                                item.status === 'pending' ? 'bg-slate-200' :
                                item.status === 'processing' ? 'bg-blue-500 animate-pulse' :
                                item.status === 'completed' ? 'bg-emerald-500' : 'bg-rose-500'
                              }`}></div>
                              <span className={`text-[11px] font-black uppercase tracking-tight ${
                                item.status === 'completed' ? 'text-emerald-600' : 
                                item.status === 'failed' ? 'text-rose-600' : 
                                item.status === 'processing' ? 'text-blue-600' : 'text-slate-400'
                              }`}>
                                {item.status}
                              </span>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-slate-700 truncate block max-w-md">{item.title}</span>
                              <span className="text-[10px] text-slate-400 font-mono tracking-tighter">{item.id}</span>
                            </div>
                          </td>
                          <td className="px-8 py-5 text-right">
                            <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                              {(item.status === 'completed' || item.report) && (
                                <button 
                                  onClick={() => setPreviewItem(item)}
                                  className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-all flex items-center gap-1.5"
                                >
                                  Quick View <ExternalLink className="w-3 h-3" />
                                </button>
                              )}
                              {item.report && (
                                <button 
                                  onClick={() => handleShare(item.report!)}
                                  className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-all"
                                  title="Share Link"
                                >
                                  <Share2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {item.error && (
                                <div className="text-[10px] text-rose-500 font-bold max-w-[120px] truncate">{item.error}</div>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-16 text-center">
         <div className="flex items-center justify-center gap-2 mb-2">
            <div className="h-px w-8 bg-slate-200"></div>
            <Plane className="w-4 h-4 text-slate-300" />
            <div className="h-px w-8 bg-slate-200"></div>
         </div>
         <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.5em]">Global Audit Integrity • Powered by Gemini Pro 2026</p>
      </footer>
    </div>
  );
};

export default App;
