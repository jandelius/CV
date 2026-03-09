import { useState, useRef } from 'react';
import { Download, CheckCircle2, Loader2 } from 'lucide-react';
import { CVBlock } from '../types';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface Step4ExportProps {
  blocks: CVBlock[];
}

export default function Step4Export({ blocks }: Step4ExportProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const cvRef = useRef<HTMLDivElement>(null);

  const nameBlock = blocks.find(b => b.id === 'name');
  const contactBlock = blocks.find(b => b.id === 'contact');
  const competenciesBlock = blocks.find(b => b.id === 'key_competencies');
  const experienceBlock = blocks.find(b => b.id === 'experience');
  const educationBlock = blocks.find(b => b.id === 'education');
  const skillsBlock = blocks.find(b => b.id === 'skills');

  const handleExport = async () => {
    if (!cvRef.current) return;
    
    setIsExporting(true);
    
    try {
      const canvas = await html2canvas(cvRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      let heightLeft = imgHeight;
      let position = 0;
      
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save('CV_Optimerat.pdf');
      
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Ett fel uppstod vid export av PDF. Vänligen försök igen.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto pb-12 relative">
      {showToast && (
        <div className="fixed bottom-6 right-6 bg-zinc-900 border border-emerald-500/30 text-zinc-100 px-4 py-3 rounded-lg shadow-2xl shadow-emerald-500/10 flex items-center gap-3 animate-in slide-in-from-bottom-5 fade-in z-50">
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          <p className="text-sm font-medium">PDF har laddats ner!</p>
        </div>
      )}

      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-zinc-100 mb-2">Förhandsgranskning</h2>
          <p className="text-zinc-400">Så här kommer ditt färdiga CV att se ut.</p>
        </div>
        <button
          onClick={handleExport}
          disabled={isExporting}
          className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-500/50 text-zinc-950 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
        >
          {isExporting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Skapar PDF...
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              Exportera PDF
            </>
          )}
        </button>
      </div>

      <div className="flex justify-center bg-zinc-900/50 p-4 sm:p-8 rounded-2xl border border-zinc-800 overflow-x-auto">
        <div 
          ref={cvRef}
          className="bg-white text-zinc-900 shadow-2xl shrink-0"
          style={{ 
            width: '210mm', 
            minHeight: '297mm',
            padding: '20mm',
            boxSizing: 'border-box',
            fontFamily: 'Inter, system-ui, sans-serif'
          }}
        >
          {/* Header: Name and Contact */}
          <header className="text-center mb-8">
            <h1 
              className="font-bold tracking-tight text-zinc-900 mb-3 uppercase" 
              style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', lineHeight: 1.1 }}
            >
              {nameBlock?.content || 'Förnamn Efternamn'}
            </h1>
            <p className="text-zinc-600 text-sm flex items-center justify-center gap-x-4 gap-y-2 flex-wrap">
              {contactBlock?.content?.split('|').map((part, i, arr) => (
                <span key={i} className="flex items-center gap-4">
                  <span>{part.trim()}</span>
                  {i < (arr.length - 1) && (
                    <span className="text-zinc-300 hidden sm:inline">•</span>
                  )}
                </span>
              ))}
            </p>
          </header>

          {/* 3 Key Competencies */}
          <section className="mb-10 text-center">
            <div className="inline-flex gap-4 justify-center flex-wrap">
              {competenciesBlock?.content
                ?.split('\n')
                .map(c => c.replace(/^\d+[\.\)]\s*/, '').replace(/^-/, '').trim())
                .filter(Boolean)
                .slice(0, 3)
                .map((comp, i) => (
                  <span key={i} className="px-5 py-2 bg-zinc-100 text-zinc-800 font-medium rounded-full text-sm border border-zinc-200">
                    {comp}
                  </span>
              ))}
            </div>
          </section>

          {/* Work Experience */}
          <section className="mb-10">
            <h2 className="text-lg font-bold text-zinc-900 uppercase tracking-widest border-b-2 border-zinc-900 pb-2 mb-5">
              Arbetslivserfarenhet
            </h2>
            <div className="text-zinc-700 text-sm leading-relaxed whitespace-pre-wrap">
              {experienceBlock?.content}
            </div>
          </section>

          {/* Two columns for Education and Skills */}
          <div className="grid grid-cols-2 gap-10">
            <section>
              <h2 className="text-lg font-bold text-zinc-900 uppercase tracking-widest border-b-2 border-zinc-900 pb-2 mb-5">
                Utbildning
              </h2>
              <div className="text-zinc-700 text-sm leading-relaxed whitespace-pre-wrap">
                {educationBlock?.content}
              </div>
            </section>
            <section>
              <h2 className="text-lg font-bold text-zinc-900 uppercase tracking-widest border-b-2 border-zinc-900 pb-2 mb-5">
                Kompetens
              </h2>
              <div className="text-zinc-700 text-sm leading-relaxed whitespace-pre-wrap">
                {skillsBlock?.content}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
