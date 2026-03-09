import { useState, useRef, ChangeEvent } from 'react';
import { FileText, Briefcase, Upload, Loader2, AlertCircle } from 'lucide-react';
import { extractTextFromFile } from '../utils/fileParser';

interface Step1UploadProps {
  cvText: string;
  setCvText: (text: string) => void;
  jobText: string;
  setJobText: (text: string) => void;
  onNext: () => void;
}

export default function Step1Upload({ cvText, setCvText, jobText, setJobText, onNext }: Step1UploadProps) {
  const [isUploadingCV, setIsUploadingCV] = useState(false);
  const [isUploadingJob, setIsUploadingJob] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const cvInputRef = useRef<HTMLInputElement>(null);
  const jobInputRef = useRef<HTMLInputElement>(null);

  const canProceed = cvText.trim().length > 0 && jobText.trim().length > 0;

  const handleFileUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    setText: (text: string) => void,
    setUploading: (loading: boolean) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    
    try {
      const text = await extractTextFromFile(file);
      setText(text);
    } catch (err) {
      console.error(err);
      setError(`Kunde inte läsa filen "${file.name}". Se till att det är en PDF eller TXT-fil.`);
    } finally {
      setUploading(false);
      // Reset input so the same file can be selected again if needed
      if (e.target) e.target.value = '';
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-semibold text-zinc-100 mb-2">Ladda upp ditt material</h2>
        <p className="text-zinc-400">Klistra in eller ladda upp ditt nuvarande CV och jobbannonsen du vill söka.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* CV Upload/Paste */}
        <div className="flex flex-col bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden focus-within:border-emerald-500/50 transition-colors">
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-500" />
              <h3 className="font-medium text-zinc-200">Ditt CV</h3>
            </div>
            
            <input 
              type="file" 
              ref={cvInputRef} 
              onChange={(e) => handleFileUpload(e, setCvText, setIsUploadingCV)} 
              accept=".pdf,.txt" 
              className="hidden" 
            />
            <button 
              onClick={() => cvInputRef.current?.click()}
              disabled={isUploadingCV}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-md transition-colors disabled:opacity-50"
            >
              {isUploadingCV ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              Ladda upp fil
            </button>
          </div>
          <textarea
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
            placeholder="Klistra in texten från ditt CV här, eller ladda upp en PDF/TXT-fil..."
            className="w-full h-96 p-4 bg-transparent text-zinc-300 placeholder:text-zinc-600 resize-none focus:outline-none"
          />
        </div>

        {/* Job Description Upload/Paste */}
        <div className="flex flex-col bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden focus-within:border-emerald-500/50 transition-colors">
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900">
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-emerald-500" />
              <h3 className="font-medium text-zinc-200">Jobbannons</h3>
            </div>
            
            <input 
              type="file" 
              ref={jobInputRef} 
              onChange={(e) => handleFileUpload(e, setJobText, setIsUploadingJob)} 
              accept=".pdf,.txt" 
              className="hidden" 
            />
            <button 
              onClick={() => jobInputRef.current?.click()}
              disabled={isUploadingJob}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-md transition-colors disabled:opacity-50"
            >
              {isUploadingJob ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              Ladda upp fil
            </button>
          </div>
          <textarea
            value={jobText}
            onChange={(e) => setJobText(e.target.value)}
            placeholder="Klistra in arbetsbeskrivningen här, eller ladda upp en PDF/TXT-fil..."
            className="w-full h-96 p-4 bg-transparent text-zinc-300 placeholder:text-zinc-600 resize-none focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={onNext}
          disabled={!canProceed}
          className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-semibold rounded-lg transition-colors flex items-center gap-2"
        >
          Gå vidare till analys
        </button>
      </div>
    </div>
  );
}
