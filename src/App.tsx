import { useState, useEffect } from 'react';
import StepIndicator from './components/StepIndicator';
import Step1Upload from './components/Step1Upload';
import Step2Analyze from './components/Step2Analyze';
import Step3Optimize from './components/Step3Optimize';
import Step4Export from './components/Step4Export';
import Step0ApiKey from './components/Step0ApiKey';
import { Step, AnalysisResult, CVBlock } from './types';
import { setGeminiApiKey } from './services/aiService';

const initialMockBlocks: CVBlock[] = [
  {
    id: 'summary',
    title: 'Sammanfattning',
    content: 'Erfaren mjukvaruutvecklare med passion för att bygga skalbara webbapplikationer. Har arbetat mycket med frontend-teknologier och trivs i tvärfunktionella team.',
    originalContent: 'Erfaren mjukvaruutvecklare med passion för att bygga skalbara webbapplikationer. Har arbetat mycket med frontend-teknologier och trivs i tvärfunktionella team.',
  },
  {
    id: 'experience',
    title: 'Arbetslivserfarenhet',
    content: 'Senior Frontend Developer | Tech Corp AB | 2020 - Nu\n- Utvecklade företagets huvudprodukt i React.\n- Förbättrade prestandan med 40%.\n\nWebbutvecklare | Webbyrån | 2017 - 2020\n- Byggde responsiva hemsidor åt olika kunder.',
    originalContent: 'Senior Frontend Developer | Tech Corp AB | 2020 - Nu\n- Utvecklade företagets huvudprodukt i React.\n- Förbättrade prestandan med 40%.\n\nWebbutvecklare | Webbyrån | 2017 - 2020\n- Byggde responsiva hemsidor åt olika kunder.',
  },
  {
    id: 'education',
    title: 'Utbildning',
    content: 'Kandidatexamen i Datavetenskap | Tekniska Högskolan | 2014 - 2017',
    originalContent: 'Kandidatexamen i Datavetenskap | Tekniska Högskolan | 2014 - 2017',
  },
  {
    id: 'skills',
    title: 'Kompetenser',
    content: 'JavaScript, React, Node.js, HTML, CSS, Git',
    originalContent: 'JavaScript, React, Node.js, HTML, CSS, Git',
  }
];

export default function App() {
  const [currentStep, setCurrentStep] = useState<Step | 0>(0);
  const [isApiKeySet, setIsApiKeySet] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      setGeminiApiKey(savedKey);
      setIsApiKeySet(true);
      setCurrentStep(1);
    }
  }, []);

  const handleApiKeySubmit = (key: string) => {
    localStorage.setItem('gemini_api_key', key);
    setGeminiApiKey(key);
    setIsApiKeySet(true);
    setCurrentStep(1);
  };

  const handleResetApiKey = () => {
    localStorage.removeItem('gemini_api_key');
    setIsApiKeySet(false);
    setCurrentStep(0);
  };
  
  // State for Step 1
  const [cvText, setCvText] = useState('');
  const [jobText, setJobText] = useState('');

  // State for Step 2
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  // State for Step 3 & 4
  const [cvBlocks, setCvBlocks] = useState<CVBlock[]>([]);

  const handleCvTextChange = (text: string) => {
    setCvText(text);
    setAnalysisResult(null);
    setCvBlocks([]);
  };

  const handleJobTextChange = (text: string) => {
    setJobText(text);
    setAnalysisResult(null);
    setCvBlocks([]);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-zinc-950 font-bold text-xl">
              C
            </div>
            <h1 className="font-semibold text-lg tracking-tight">CV-maskinen</h1>
          </div>
          {isApiKeySet && (
            <button 
              onClick={handleResetApiKey}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              Byt API-nyckel
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {!isApiKeySet || currentStep === 0 ? (
          <Step0ApiKey onKeySubmit={handleApiKeySubmit} />
        ) : (
          <>
            <StepIndicator currentStep={currentStep as Step} setStep={(step) => setCurrentStep(step)} />

            <div className="mt-8">
              {currentStep === 1 && (
                <Step1Upload 
                  cvText={cvText} 
                  setCvText={handleCvTextChange} 
                  jobText={jobText} 
                  setJobText={handleJobTextChange} 
                  onNext={() => setCurrentStep(2)} 
                />
              )}
              
              {currentStep === 2 && (
                <Step2Analyze 
                  analysisResult={analysisResult}
                  setAnalysisResult={setAnalysisResult}
                  cvText={cvText}
                  jobText={jobText}
                  cvBlocks={cvBlocks}
                  setCvBlocks={setCvBlocks}
                  onNext={() => setCurrentStep(3)} 
                />
              )}
              
              {currentStep === 3 && (
                <Step3Optimize 
                  blocks={cvBlocks}
                  setBlocks={setCvBlocks}
                  jobText={jobText}
                  onNext={() => setCurrentStep(4)} 
                />
              )}
              
              {currentStep === 4 && (
                <Step4Export blocks={cvBlocks} />
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
