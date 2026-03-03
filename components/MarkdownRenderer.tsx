
import React from 'react';
import { ExternalLink, CheckCircle2, AlertTriangle, XCircle, HelpCircle, Link as LinkIcon, Target, FileText, Quote, Zap } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  if (!content) return null;

  // 1. Split content into Header (Score/Summary) and Body (Fact Cards)
  const sections = content.split('###');
  const headerPart = sections[0];
  const factParts = sections.slice(1);

  /**
   * Parses the top section (Score & Executive Summary)
   */
  const renderHeader = (text: string) => {
    const lines = text.split('\n');
    let score = 'N/A';
    let summaryLines: string[] = [];
    let isInsideSummary = false;

    lines.forEach((line, index) => {
      const cleanLine = line.trim().replace(/\*\*/g, '');
      
      // Look for the score
      if (cleanLine.toUpperCase().startsWith('OVERALL ACCURACY SCORE')) {
        const parts = cleanLine.split(':');
        if (parts[1]) {
          score = parts[1].trim();
        } else {
          // If the score is on the next line
          const next = lines[index + 1]?.trim();
          if (next && !next.toUpperCase().startsWith('EXECUTIVE')) {
            score = next;
          }
        }
      }

      // Capture summary text
      if (cleanLine.toUpperCase().startsWith('EXECUTIVE SUMMARY')) {
        isInsideSummary = true;
      } else if (cleanLine.toUpperCase().startsWith('VERIFIED FACTS')) {
        isInsideSummary = false;
      } else if (isInsideSummary && line.trim() !== '') {
        summaryLines.push(line.trim().replace(/\*\*/g, ''));
      }
    });

    return (
      <div className="space-y-8 mb-12">
        {/* Visual Score Card */}
        <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 p-8 rounded-[2.5rem] text-white shadow-2xl border border-white/10">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-blue-100/70 mb-1">
                <Target className="w-4 h-4" />
                <h4 className="text-[10px] font-bold uppercase tracking-[0.3em]">Audit Accuracy Metric</h4>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-7xl font-black tracking-tight tabular-nums drop-shadow-lg">
                  {score.replace(/%/g, '')}
                </span>
                <span className="text-3xl font-bold opacity-50">%</span>
              </div>
            </div>
            
            <div className="hidden md:block h-20 w-px bg-white/10 mx-6"></div>

            <div className="flex-1 max-w-sm">
              <div className="flex items-center gap-2 text-cyan-100 mb-2">
                <Zap className="w-4 h-4 fill-cyan-400 text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-widest">Real-time Check</span>
              </div>
              <p className="text-blue-50 text-sm leading-relaxed font-medium opacity-90">
                Verified against active 2025/2026 travel datasets and official governmental bulletins.
              </p>
            </div>
          </div>
          
          {/* Ambient Background Blur */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-indigo-400/20 rounded-full blur-3xl"></div>
        </div>

        {/* Professional Summary Section */}
        {summaryLines.length > 0 && (
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8 relative overflow-hidden">
             <div className="flex items-center gap-2 mb-6 text-slate-400">
                <FileText className="w-5 h-5" />
                <h4 className="text-xs font-bold uppercase tracking-widest">Executive Findings</h4>
             </div>
             
             <div className="relative">
                <Quote className="absolute -top-6 -left-4 w-12 h-12 text-blue-50/50 -z-0" />
                <div className="relative z-10 space-y-4">
                  {summaryLines.map((para, idx) => (
                    <p key={idx} className="text-slate-700 leading-relaxed text-lg font-medium">
                      {para}
                    </p>
                  ))}
                </div>
             </div>
             
             <div className="mt-8 flex gap-1.5">
                <div className="h-1.5 w-16 bg-blue-600 rounded-full"></div>
                <div className="h-1.5 w-4 bg-blue-200 rounded-full"></div>
                <div className="h-1.5 w-4 bg-blue-100 rounded-full"></div>
             </div>
          </div>
        )}
      </div>
    );
  };

  /**
   * Renders specific fact check category cards
   */
  const renderFactCard = (text: string, index: number) => {
    const lines = text.split('\n');
    const title = lines[0].trim().replace(/\*\*/g, '');
    let claimed = '', status = '', actual = '', explanation = '', sources: string[] = [];

    lines.forEach(line => {
      const t = line.trim();
      if (t.toUpperCase().includes('CLAIMED')) claimed = t.split('**:')[1]?.trim() || t.split('** :')[1]?.trim() || '';
      if (t.toUpperCase().includes('STATUS')) status = t.split('**:')[1]?.trim() || t.split('** :')[1]?.trim() || '';
      if (t.toUpperCase().includes('ACTUAL INFO')) actual = t.split('**:')[1]?.trim() || t.split('** :')[1]?.trim() || '';
      if (t.toUpperCase().includes('EXPLANATION')) explanation = t.split('**:')[1]?.trim() || t.split('** :')[1]?.trim() || '';
      if (t.toUpperCase().includes('SOURCES')) {
        const linkMatch = t.match(/https?:\/\/[^\s)]+/g);
        if (linkMatch) sources.push(...linkMatch);
      } else if (sources.length > 0 || t.startsWith('http') || t.startsWith('- http')) {
        const linkMatch = t.match(/https?:\/\/[^\s)]+/g);
        if (linkMatch) sources.push(...linkMatch);
      }
    });

    // Clean up strings from quotes if any
    claimed = claimed.replace(/^["']|["']$/g, '');

    const getStatusUI = (s: string) => {
      const u = s.toUpperCase();
      if (u.includes('VERIFIED')) return { icon: <CheckCircle2 className="w-5 h-5" />, color: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Verified' };
      if (u.includes('OUTDATED')) return { icon: <AlertTriangle className="w-5 h-5" />, color: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Outdated' };
      if (u.includes('INCORRECT')) return { icon: <XCircle className="w-5 h-5" />, color: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Incorrect' };
      return { icon: <HelpCircle className="w-5 h-5" />, color: 'bg-slate-50 text-slate-600 border-slate-200', label: 'Unverifiable' };
    };

    const statusUI = getStatusUI(status);

    return (
      <div key={index} className="group bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden mb-6">
        <div className="p-8">
          <div className="flex items-start justify-between mb-6">
            <h5 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{title}</h5>
            <div className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-black border ${statusUI.color} uppercase tracking-tight`}>
              {statusUI.icon}
              {statusUI.label}
            </div>
          </div>

          <div className="space-y-6">
            {claimed && (
              <div className="bg-slate-50 rounded-2xl p-5 border-l-4 border-slate-200">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Claimed Content</span>
                <p className="text-slate-600 italic text-sm leading-relaxed">"{claimed}"</p>
              </div>
            )}

            {actual && (
              <div className="bg-blue-50/50 rounded-2xl p-5 border-l-4 border-blue-500">
                <span className="block text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-2">Verified Reality</span>
                <p className="text-slate-900 font-bold text-lg leading-snug">{actual}</p>
              </div>
            )}

            {explanation && (
              <div className="px-1">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Audit Reasoning</span>
                <p className="text-slate-600 text-sm leading-relaxed font-medium">{explanation}</p>
              </div>
            )}

            {sources.length > 0 && (
              <div className="pt-6 mt-2 border-t border-slate-100">
                <span className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
                  <LinkIcon className="w-3 h-3" />
                  Source Citations
                </span>
                <div className="flex flex-wrap gap-2">
                  {Array.from(new Set(sources)).map((link, idx) => {
                    try {
                      const host = new URL(link).hostname.replace('www.', '');
                      return (
                        <a 
                          key={idx}
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3 py-2 bg-slate-50 hover:bg-blue-600 hover:text-white border border-slate-200 rounded-xl text-xs font-semibold transition-all group/link"
                        >
                          <span className="truncate max-w-[160px]">{host}</span>
                          <ExternalLink className="w-3 h-3 opacity-50 group-hover/link:opacity-100" />
                        </a>
                      );
                    } catch { return null; }
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-none">
      {renderHeader(headerPart)}
      
      <div className="space-y-4">
        {factParts.length > 0 && (
          <div className="flex items-center gap-4 py-8">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] whitespace-nowrap">Evidence Breakdown</h4>
            <div className="h-px w-full bg-slate-100"></div>
          </div>
        )}
        {factParts.map((part, i) => renderFactCard(part, i))}
      </div>
    </div>
  );
};
