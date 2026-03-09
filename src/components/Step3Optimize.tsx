import { useState } from 'react';
import { Sparkles, Edit2, Check, X, Loader2, RotateCcw, Eye, EyeOff, MessageSquare } from 'lucide-react';
import { CVBlock } from '../types';
import { optimizeBlock } from '../services/aiService';

interface Step3OptimizeProps {
  blocks: CVBlock[];
  setBlocks: (blocks: CVBlock[]) => void;
  jobText: string;
  onNext: () => void;
}

export default function Step3Optimize({ blocks, setBlocks, jobText, onNext }: Step3OptimizeProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [isRewriting, setIsRewriting] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  
  // State for custom AI prompt
  const [showAiPromptFor, setShowAiPromptFor] = useState<string | null>(null);
  const [aiPrompt, setAiPrompt] = useState('');

  const handleEdit = (block: CVBlock) => {
    setEditingId(block.id);
    setEditContent(block.content);
    setShowAiPromptFor(null);
  };

  const handleSave = () => {
    if (editingId) {
      setBlocks(blocks.map(b => b.id === editingId ? { ...b, content: editContent, isOptimized: true } : b));
      setEditingId(null);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
  };

  const handleRestore = (id: string) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, content: b.originalContent, isOptimized: false } : b));
  };

  const handleRewrite = async (block: CVBlock, customPrompt?: string) => {
    setIsRewriting(block.id);
    setShowAiPromptFor(null);
    setAiPrompt('');
    
    try {
      const optimizedText = await optimizeBlock(block.content, jobText, customPrompt);
      setBlocks(blocks.map(b => {
        if (b.id === block.id) {
          return {
            ...b,
            content: optimizedText,
            isOptimized: true
          };
        }
        return b;
      }));
    } catch (err) {
      console.error(err);
      alert('Kunde inte optimera texten. Försök igen.');
    } finally {
      setIsRewriting(null);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto pb-12">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-semibold text-zinc-100 mb-2">Optimera ditt CV</h2>
        <p className="text-zinc-400">Redigera blocken manuellt eller låt AI skriva om dem för att matcha annonsen bättre.</p>
      </div>

      <div className="flex justify-end mb-4">
        <button
          onClick={() => setShowOriginal(!showOriginal)}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 rounded-lg transition-colors text-sm font-medium"
        >
          {showOriginal ? (
            <>
              <EyeOff className="w-4 h-4" />
              Dölj original
            </>
          ) : (
            <>
              <Eye className="w-4 h-4" />
              Visa original (Before/After)
            </>
          )}
        </button>
      </div>

      <div className="space-y-4 mb-8">
        {blocks.map((block) => (
          <div 
            key={block.id}
            className={`bg-zinc-900/50 border rounded-xl overflow-hidden transition-all duration-200 ${
              editingId === block.id 
                ? 'border-emerald-500/50 ring-1 ring-emerald-500/20' 
                : block.isOptimized
                ? 'border-emerald-500/30 hover:border-emerald-500/50 hover:bg-zinc-800/30'
                : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/30'
            }`}
          >
            <div className="flex flex-col px-5 py-3 border-b border-zinc-800/50 bg-zinc-900/80">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h3 className="font-medium text-zinc-200">{block.title}</h3>
                  {block.isOptimized && (
                    <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      <Sparkles className="w-3 h-3" />
                      Optimerad
                    </span>
                  )}
                </div>
                
                {editingId !== block.id && (
                  <div className="flex items-center gap-2">
                    {block.isOptimized && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleRestore(block.id); }}
                        className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-md transition-colors"
                        title="Återställ original"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}
                    
                    {isRewriting === block.id ? (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-500/10 text-emerald-400 rounded-md">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Skriver...
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 bg-emerald-500/10 rounded-md p-0.5">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleRewrite(block); }}
                          className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-emerald-400 hover:bg-emerald-500/20 rounded transition-colors"
                          title="Auto-optimera"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Auto
                        </button>
                        <div className="w-px h-4 bg-emerald-500/20" />
                        <button
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            setShowAiPromptFor(showAiPromptFor === block.id ? null : block.id);
                            setAiPrompt('');
                          }}
                          className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                            showAiPromptFor === block.id 
                              ? 'bg-emerald-500/20 text-emerald-300' 
                              : 'text-emerald-400 hover:bg-emerald-500/20'
                          }`}
                          title="Anpassad instruktion"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Instruktion
                        </button>
                      </div>
                    )}

                    <button
                      onClick={(e) => { e.stopPropagation(); handleEdit(block); }}
                      className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-md transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Custom AI Prompt Input */}
              {showAiPromptFor === block.id && (
                <div className="mt-3 flex items-center gap-2 animate-in fade-in slide-in-from-top-2" onClick={e => e.stopPropagation()}>
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="T.ex. 'Gör texten mer formell' eller 'Fokusera mer på React'"
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-md px-3 py-1.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && aiPrompt.trim()) {
                        handleRewrite(block, aiPrompt);
                      }
                    }}
                  />
                  <button
                    onClick={() => handleRewrite(block, aiPrompt)}
                    disabled={!aiPrompt.trim()}
                    className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 text-sm font-medium rounded-md transition-colors"
                  >
                    Skicka
                  </button>
                </div>
              )}
            </div>

            <div 
              className={`p-5 ${editingId !== block.id ? 'cursor-text' : ''}`}
              onClick={() => {
                if (editingId !== block.id) handleEdit(block);
              }}
            >
              {editingId === block.id ? (
                <div className="space-y-3 animate-in fade-in" onClick={(e) => e.stopPropagation()}>
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full h-40 p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-300 focus:outline-none focus:border-emerald-500/50 resize-y"
                    autoFocus
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={handleCancel}
                      className="px-3 py-1.5 flex items-center gap-1.5 text-sm font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-md transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Avbryt
                    </button>
                    <button
                      onClick={handleSave}
                      className="px-3 py-1.5 flex items-center gap-1.5 text-sm font-medium bg-emerald-500 text-zinc-950 hover:bg-emerald-400 rounded-md transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      Spara
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {showOriginal && block.isOptimized && (
                    <div className="p-3 bg-zinc-950/50 rounded-lg border border-zinc-800/50">
                      <div className="text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider">Original</div>
                      <div className="text-zinc-500 text-sm whitespace-pre-wrap leading-relaxed line-through opacity-70">
                        {block.originalContent}
                      </div>
                    </div>
                  )}
                  <div>
                    {showOriginal && block.isOptimized && (
                      <div className="text-xs font-medium text-emerald-500 mb-2 uppercase tracking-wider">Optimerad</div>
                    )}
                    <div className="text-zinc-300 text-sm whitespace-pre-wrap leading-relaxed">
                      {block.content}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          onClick={onNext}
          className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold rounded-lg transition-colors flex items-center gap-2"
        >
          Gå till förhandsgranskning
        </button>
      </div>
    </div>
  );
}
