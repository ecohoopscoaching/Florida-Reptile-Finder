import { useState, useEffect, ReactNode } from 'react';

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export function ApiKeyGate({ children }: { children: ReactNode }) {
  const [hasKey, setHasKey] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    try {
      if (window.aistudio) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      } else {
        console.warn("window.aistudio not found");
        setHasKey(true); 
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectKey = async () => {
    try {
      if (window.aistudio) {
        await window.aistudio.openSelectKey();
        setHasKey(true);
      }
    } catch (e: any) {
      console.error(e);
      if (e?.message?.includes("Requested entity was not found.")) {
        setHasKey(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (!hasKey) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-950 p-4 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="p-8 bg-zinc-900/50 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 max-w-md text-center relative z-10">
          <h1 className="text-2xl font-semibold mb-4 text-zinc-100">API Key Required</h1>
          <p className="text-zinc-400 mb-8 leading-relaxed">
            This app uses the high-quality Gemini 3.1 Flash Image model to generate photorealistic ecosystems. You need to select a paid Google Cloud API key to continue.
            <br/><br/>
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-emerald-400 hover:text-emerald-300 font-medium underline underline-offset-4 transition-colors">
              Billing Documentation
            </a>
          </p>
          <button
            onClick={handleSelectKey}
            className="px-8 py-3 bg-emerald-500 text-zinc-950 rounded-full font-semibold hover:bg-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)]"
          >
            Select API Key
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
