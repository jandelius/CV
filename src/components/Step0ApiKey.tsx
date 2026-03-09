import { useState, FormEvent } from 'react';
import { Key, ArrowRight } from 'lucide-react';

interface Step0ApiKeyProps {
  onKeySubmit: (key: string) => void;
}

export default function Step0ApiKey({ onKeySubmit }: Step0ApiKeyProps) {
  const [apiKey, setApiKey] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      onKeySubmit(apiKey.trim());
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-md mx-auto mt-20">
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 text-center shadow-xl">
        <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <Key className="w-6 h-6" />
        </div>
        
        <h2 className="text-2xl font-semibold text-zinc-100 mb-3">Välkommen till CV-maskinen</h2>
        <p className="text-zinc-400 text-sm mb-8 leading-relaxed">
          För att använda AI-funktionerna behöver du ange din egen Gemini API-nyckel. 
          Nyckeln sparas endast lokalt i din webbläsare.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="text-left">
            <label htmlFor="apiKey" className="block text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">
              Gemini API-nyckel
            </label>
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-200 focus:outline-none focus:border-emerald-500/50 transition-colors"
              autoFocus
            />
          </div>

          <button
            type="submit"
            disabled={!apiKey.trim()}
            className="w-full px-6 py-3 bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            Starta CV-maskinen
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-6 text-xs text-zinc-600">
          Har du ingen nyckel? Du kan hämta en gratis från{' '}
          <a 
            href="https://aistudio.google.com/app/apikey" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-emerald-500 hover:underline"
          >
            Google AI Studio
          </a>.
        </p>
      </div>
    </div>
  );
}
