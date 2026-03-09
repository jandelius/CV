import { useEffect, useState } from 'react';
import { Target, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { AnalysisResult, CVBlock } from '../types';
import { analyzeCV, parseCVToBlocks } from '../services/aiService';

interface Step2AnalyzeProps {
  onNext: () => void;
  setAnalysisResult: (result: AnalysisResult) => void;
  analysisResult: AnalysisResult | null;
  cvText: string;
  jobText: string;
  setCvBlocks: (blocks: CVBlock[]) => void;
  cvBlocks: CVBlock[];
}

export default function Step2Analyze({ onNext, setAnalysisResult, analysisResult, cvText, jobText, setCvBlocks, cvBlocks }: Step2AnalyzeProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(!analysisResult || cvBlocks.length === 0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if ((!analysisResult || cvBlocks.length === 0) && !error) {
      let isMounted = true;
      
      const performAnalysis = async () => {
        try {
          const [result, blocks] = await Promise.all([
            analyzeCV(cvText, jobText),
            parseCVToBlocks(cvText, jobText)
          ]);
          if (isMounted) {
            setAnalysisResult({
              score: result.score,
              missingKeywords: result.missing_keywords,
              feedback: result.feedback
            });
            setCvBlocks(blocks);
            setIsAnalyzing(false);
          }
        } catch (err) {
          if (isMounted) {
            console.error(err);
            setError('Ett fel uppstod vid analysen. Vänligen försök igen.');
            setIsAnalyzing(false);
          }
        }
      };
      
      performAnalysis();
      
      return () => {
        isMounted = false;
      };
    }
  }, [analysisResult, cvBlocks.length, cvText, jobText, setAnalysisResult, setCvBlocks, error]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-24 animate-in fade-in duration-500">
        <AlertCircle className="w-12 h-12 text-red-500 mb-6" />
        <h2 className="text-2xl font-semibold text-zinc-100 mb-2">Något gick fel</h2>
        <p className="text-zinc-400 mb-6">{error}</p>
        <button onClick={() => { setError(null); setIsAnalyzing(true); }} className="px-4 py-2 bg-zinc-800 text-zinc-200 rounded-md hover:bg-zinc-700">
          Försök igen
        </button>
      </div>
    );
  }

  if (isAnalyzing) {
    return (
      <div className="flex flex-col items-center justify-center py-24 animate-in fade-in duration-500">
        <Loader2 className="w-12 h-12 text-emerald-500 animate-spin mb-6" />
        <h2 className="text-2xl font-semibold text-zinc-100 mb-2">Analyserar matchning...</h2>
        <p className="text-zinc-400 flex items-center gap-2">
          Jämför ditt CV mot jobbannonsen med AI
          <span className="flex gap-1">
            <span className="animate-bounce" style={{ animationDelay: '0ms' }}>.</span>
            <span className="animate-bounce" style={{ animationDelay: '150ms' }}>.</span>
            <span className="animate-bounce" style={{ animationDelay: '300ms' }}>.</span>
          </span>
        </p>
      </div>
    );
  }

  if (!analysisResult) return null;

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (analysisResult.score / 100) * circumference;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-semibold text-zinc-100 mb-2">Analysresultat</h2>
        <p className="text-zinc-400">Här är hur väl ditt CV matchar rollen.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {/* Score Card */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500/0 via-emerald-500 to-emerald-500/0 opacity-20" />
          <h3 className="text-sm font-medium text-zinc-400 mb-6 uppercase tracking-wider">Matchningspoäng</h3>
          
          <div className="relative flex items-center justify-center">
            <svg className="transform -rotate-90 w-40 h-40">
              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                className="text-zinc-800"
              />
              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="text-emerald-500 transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-bold text-zinc-100">{analysisResult.score}</span>
              <span className="text-sm text-zinc-500">/ 100</span>
            </div>
          </div>
        </div>

        {/* Keywords Card */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 md:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-emerald-500" />
            <h3 className="font-medium text-zinc-200">Topp 5 saknade nyckelord</h3>
          </div>
          <div className="flex flex-wrap gap-2 mb-6">
            {analysisResult.missingKeywords.map((keyword, idx) => (
              <span key={idx} className="px-3 py-1.5 bg-zinc-800/50 border border-zinc-700/50 text-zinc-300 rounded-md text-sm flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                {keyword}
              </span>
            ))}
          </div>

          <div className="flex items-start gap-3 p-4 bg-zinc-800/30 rounded-xl border border-zinc-800/50">
            <div className="mt-0.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <h4 className="text-sm font-medium text-zinc-200 mb-1">Recruiter Feedback</h4>
              <p className="text-sm text-zinc-400 leading-relaxed">
                {analysisResult.feedback}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={onNext}
          className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold rounded-lg transition-colors flex items-center gap-2"
        >
          Gå vidare till optimering
        </button>
      </div>
    </div>
  );
}
