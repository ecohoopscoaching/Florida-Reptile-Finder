import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Image as ImageIcon, Loader2, Wand2, Info, ChevronRight, X, ImagePlus } from 'lucide-react';
import { getLocationData, generateEcosystemImage, editEcosystemImage, generateSnakeImage } from '../services/geminiService';
import { LocationData, Ecosystem, Reptile } from '../types';

const LOCATIONS = ['Naples', 'Florida City', 'Orlando'];

export function MainDashboard() {
  const [selectedLocation, setSelectedLocation] = useState<string>(LOCATIONS[0]);
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [errorData, setErrorData] = useState<string | null>(null);
  
  const [selectedEcosystem, setSelectedEcosystem] = useState<Ecosystem | null>(null);
  const [ecosystemImage, setEcosystemImage] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);
  const [errorImage, setErrorImage] = useState<string | null>(null);
  
  const [editPrompt, setEditPrompt] = useState('');
  const [editingImage, setEditingImage] = useState(false);
  const [zoomedEcosystemImage, setZoomedEcosystemImage] = useState(false);

  const [selectedSnake, setSelectedSnake] = useState<Reptile | null>(null);
  const [snakeImage, setSnakeImage] = useState<string | null>(null);
  const [loadingSnakeImage, setLoadingSnakeImage] = useState(false);
  const [errorSnakeImage, setErrorSnakeImage] = useState<string | null>(null);

  useEffect(() => {
    loadLocationData(selectedLocation);
  }, [selectedLocation]);

  const loadLocationData = async (loc: string) => {
    setLoadingData(true);
    setErrorData(null);
    setSelectedEcosystem(null);
    setEcosystemImage(null);
    try {
      const data = await getLocationData(loc);
      setLocationData(data);
    } catch (e: any) {
      console.error(e);
      setErrorData(e.message || "Failed to load location data.");
    } finally {
      setLoadingData(false);
    }
  };

  const handleSelectEcosystem = async (eco: Ecosystem) => {
    setSelectedEcosystem(eco);
    setEcosystemImage(null);
    setErrorImage(null);
    setLoadingImage(true);
    try {
      const img = await generateEcosystemImage(selectedLocation, eco.name);
      setEcosystemImage(img);
    } catch (e: any) {
      console.error(e);
      setErrorImage(e.message || "Failed to generate image.");
    } finally {
      setLoadingImage(false);
    }
  };

  const handleEditImage = async () => {
    if (!ecosystemImage || !editPrompt.trim()) return;
    setEditingImage(true);
    setErrorImage(null);
    try {
      const img = await editEcosystemImage(ecosystemImage, editPrompt);
      setEcosystemImage(img);
      setEditPrompt('');
    } catch (e: any) {
      console.error(e);
      setErrorImage(e.message || "Failed to edit image.");
    } finally {
      setEditingImage(false);
    }
  };

  const handleSelectSnake = async (snake: Reptile) => {
    if (!selectedEcosystem) return;
    setSelectedSnake(snake);
    setSnakeImage(null);
    setErrorSnakeImage(null);
    setLoadingSnakeImage(true);
    try {
      const img = await generateSnakeImage(snake.name, selectedEcosystem.name, selectedLocation);
      setSnakeImage(img);
    } catch (e: any) {
      console.error(e);
      setErrorSnakeImage(e.message || "Failed to generate snake image.");
    } finally {
      setLoadingSnakeImage(false);
    }
  };

  const handleAddSnakeToEcosystem = async (snake: Reptile) => {
    if (!ecosystemImage) return;
    setSelectedSnake(null);
    setEditingImage(true);
    setErrorImage(null);
    
    const prompt = `Seamlessly integrate a realistic ${snake.name} into this habitat. The snake should blend in naturally with the environment, matching the lighting, shadows, and scale of the ecosystem. Position it as if a hiker just spotted it in the wild during Spring (May).`;
    
    try {
      const img = await editEcosystemImage(ecosystemImage, prompt);
      setEcosystemImage(img);
    } catch (e: any) {
      console.error(e);
      setErrorImage(e.message || "Failed to add snake to ecosystem.");
    } finally {
      setEditingImage(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans flex flex-col selection:bg-emerald-500/30">
      <header className="bg-zinc-950/80 backdrop-blur-xl border-b border-white/5 px-6 py-4 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <MapPin className="text-emerald-400 w-5 h-5" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
              Florida Herp Tracker
            </h1>
          </div>
          <div className="flex gap-2 bg-zinc-900/50 p-1.5 rounded-full border border-white/5 backdrop-blur-md">
            {LOCATIONS.map(loc => (
              <button
                key={loc}
                onClick={() => setSelectedLocation(loc)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  selectedLocation === loc 
                    ? 'bg-emerald-500 text-zinc-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
                }`}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
        {/* Atmospheric Background Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[600px] bg-emerald-500/5 blur-[150px] rounded-full pointer-events-none" />

        {/* Left Sidebar: Ecosystems & Reptiles */}
        <div className="lg:col-span-4 flex flex-col gap-6 relative z-10">
          <div className="bg-zinc-900/40 backdrop-blur-xl rounded-3xl p-6 border border-white/5 shadow-2xl">
            <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-zinc-100">
              Ecosystems in {selectedLocation}
            </h2>
            
            {loadingData ? (
              <div className="flex flex-col items-center justify-center py-16 text-zinc-500">
                <Loader2 className="w-8 h-8 animate-spin mb-3 text-emerald-500" />
                <p className="text-sm font-medium">Analyzing local habitats...</p>
              </div>
            ) : errorData ? (
              <div className="flex flex-col items-center justify-center py-16 text-red-400 text-center">
                <p className="text-sm font-medium mb-2">Error loading data</p>
                <p className="text-xs opacity-80">{errorData}</p>
                <button 
                  onClick={() => loadLocationData(selectedLocation)}
                  className="mt-4 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 rounded-lg text-xs font-semibold transition-colors"
                >
                  Retry
                </button>
              </div>
            ) : locationData ? (
              <div className="flex flex-col gap-3">
                {locationData.ecosystems.map((eco, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectEcosystem(eco)}
                    className={`group text-left p-4 rounded-2xl border transition-all duration-300 ${
                      selectedEcosystem?.name === eco.name
                        ? 'border-emerald-500/50 bg-emerald-500/10 shadow-[inset_0_0_20px_rgba(16,185,129,0.05)]'
                        : 'border-white/5 hover:border-white/10 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <h3 className={`font-medium transition-colors ${selectedEcosystem?.name === eco.name ? 'text-emerald-400' : 'text-zinc-200 group-hover:text-zinc-100'}`}>
                        {eco.name}
                      </h3>
                      <ChevronRight className={`w-4 h-4 transition-transform ${selectedEcosystem?.name === eco.name ? 'text-emerald-400 translate-x-1' : 'text-zinc-600 group-hover:text-zinc-400'}`} />
                    </div>
                    <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">{eco.description}</p>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <AnimatePresence mode="wait">
            {selectedEcosystem && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-zinc-900/40 backdrop-blur-xl rounded-3xl p-6 border border-white/5 shadow-2xl flex-1 overflow-hidden flex flex-col"
              >
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-semibold text-zinc-100">Native Snakes</h2>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md border border-emerald-500/20">
                    {selectedEcosystem.reptiles.length} FOUND
                  </span>
                </div>
                <div className="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar">
                  {selectedEcosystem.reptiles.map((rep, idx) => (
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      key={idx} 
                      onClick={() => handleSelectSnake(rep)}
                      className="flex gap-4 p-3 rounded-2xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5 cursor-pointer group"
                    >
                      <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center shrink-0 border border-white/5 shadow-inner group-hover:bg-emerald-500/10 group-hover:border-emerald-500/30 transition-colors">
                        <Info className="w-5 h-5 text-emerald-400 group-hover:text-emerald-300 transition-colors" />
                      </div>
                      <div>
                        <h4 className="font-medium text-zinc-200 text-sm group-hover:text-emerald-400 transition-colors">{rep.name}</h4>
                        <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{rep.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Content: Image Generation & Editing */}
        <div className="lg:col-span-8 relative z-10">
          <div className="bg-zinc-900/40 backdrop-blur-xl rounded-3xl border border-white/5 shadow-2xl overflow-hidden flex flex-col h-full min-h-[600px]">
            {!selectedEcosystem ? (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 p-8 text-center">
                <div className="w-24 h-24 rounded-full bg-zinc-800/50 flex items-center justify-center mb-6 border border-white/5">
                  <ImageIcon className="w-10 h-10 opacity-50" />
                </div>
                <h3 className="text-xl font-medium text-zinc-300 mb-2">Awaiting Telemetry</h3>
                <p className="max-w-md text-sm leading-relaxed">Select an ecosystem from the panel to generate a high-resolution, photorealistic view of the habitat.</p>
              </div>
            ) : (
              <div className="flex flex-col h-full">
                <div className="p-6 border-b border-white/5 flex justify-between items-center bg-zinc-900/60">
                  <div>
                    <h2 className="text-xl font-semibold text-zinc-100">{selectedEcosystem.name}</h2>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <p className="text-xs font-mono text-emerald-400/80 tracking-wider">LIVE_GENERATION_ACTIVE</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex-1 p-6 flex flex-col items-center justify-center bg-zinc-950/50 relative">
                  {loadingImage ? (
                    <div className="flex flex-col items-center text-emerald-500">
                      <div className="relative w-16 h-16 mb-6">
                        <div className="absolute inset-0 border-2 border-emerald-500/20 rounded-full" />
                        <div className="absolute inset-0 border-2 border-emerald-500 rounded-full border-t-transparent animate-spin" />
                        <Loader2 className="absolute inset-0 m-auto w-6 h-6 animate-pulse" />
                      </div>
                      <p className="font-medium tracking-wide">Rendering Environment...</p>
                      <p className="text-xs font-mono text-zinc-500 mt-3">PROCESSING_NEURAL_IMAGERY</p>
                    </div>
                  ) : errorImage ? (
                    <div className="flex flex-col items-center text-red-400 text-center max-w-md">
                      <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4 border border-red-500/20">
                        <Info className="w-8 h-8" />
                      </div>
                      <p className="font-medium mb-2">Image Generation Failed</p>
                      <p className="text-xs opacity-80 mb-6">{errorImage}</p>
                      <button 
                        onClick={() => handleSelectEcosystem(selectedEcosystem)}
                        className="px-6 py-2 bg-red-500/10 hover:bg-red-500/20 rounded-xl text-sm font-semibold transition-colors border border-red-500/20"
                      >
                        Try Again
                      </button>
                    </div>
                  ) : ecosystemImage ? (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.98, filter: 'blur(10px)' }}
                      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      className="w-full h-full flex flex-col"
                    >
                      <div 
                        className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-2xl bg-zinc-900 border border-white/10 group cursor-zoom-in"
                        onClick={() => setZoomedEcosystemImage(true)}
                      >
                        <img 
                          src={ecosystemImage} 
                          alt={selectedEcosystem.name} 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 shadow-[inset_0_0_50px_rgba(0,0,0,0.5)] pointer-events-none" />
                        
                        {editingImage && (
                          <div className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm flex items-center justify-center">
                            <div className="bg-zinc-900/90 border border-white/10 px-6 py-4 rounded-2xl shadow-2xl flex flex-col items-center gap-4">
                              <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
                              <span className="text-emerald-400 font-medium tracking-wide text-sm">Applying Modifications...</span>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-6 bg-zinc-900/80 backdrop-blur-xl rounded-2xl p-2 pl-5 border border-white/10 flex items-center gap-3 shadow-lg focus-within:border-emerald-500/50 focus-within:ring-1 focus-within:ring-emerald-500/50 transition-all">
                        <Wand2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        <input 
                          type="text"
                          value={editPrompt}
                          onChange={(e) => setEditPrompt(e.target.value)}
                          placeholder="e.g., Add an Eastern Diamondback resting on a log..."
                          className="flex-1 bg-transparent border-none focus:ring-0 text-zinc-100 placeholder:text-zinc-600 outline-none text-sm"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleEditImage();
                          }}
                          disabled={editingImage}
                        />
                        <button
                          onClick={handleEditImage}
                          disabled={!editPrompt.trim() || editingImage}
                          className="bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed text-zinc-950 px-6 py-2.5 rounded-xl font-semibold transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)] disabled:shadow-none flex items-center gap-2 text-sm"
                        >
                          Modify
                        </button>
                      </div>
                    </motion.div>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Snake Detail Modal */}
      <AnimatePresence>
        {selectedSnake && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-zinc-950/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-zinc-900 border border-white/10 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="flex justify-between items-center p-5 border-b border-white/5">
                <h3 className="text-lg font-semibold text-zinc-100">{selectedSnake.name}</h3>
                <button 
                  onClick={() => setSelectedSnake(null)}
                  className="p-2 rounded-full hover:bg-white/10 transition-colors text-zinc-400 hover:text-zinc-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto custom-scrollbar">
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-zinc-950 border border-white/5 mb-6 relative flex items-center justify-center">
                  {loadingSnakeImage ? (
                    <div className="flex flex-col items-center text-emerald-500">
                      <Loader2 className="w-8 h-8 animate-spin mb-3" />
                      <p className="text-sm font-medium">Generating Specimen Image...</p>
                    </div>
                  ) : errorSnakeImage ? (
                    <div className="flex flex-col items-center text-red-400 text-center p-4">
                      <Info className="w-8 h-8 mb-3 opacity-80" />
                      <p className="text-sm font-medium mb-1">Image Generation Failed</p>
                      <p className="text-xs opacity-80">{errorSnakeImage}</p>
                      <button 
                        onClick={() => handleSelectSnake(selectedSnake)}
                        className="mt-4 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 rounded-lg text-xs font-semibold transition-colors"
                      >
                        Retry
                      </button>
                    </div>
                  ) : snakeImage ? (
                    <img 
                      src={snakeImage} 
                      alt={selectedSnake.name} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : null}
                </div>
                
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium text-emerald-400 mb-2 uppercase tracking-wider">Field Notes</h4>
                    <p className="text-zinc-300 leading-relaxed text-sm">
                      {selectedSnake.description}
                    </p>
                  </div>
                  
                  {selectedSnake.findingTips && (
                    <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 space-y-4">
                      <h4 className="text-sm font-medium text-emerald-400 uppercase tracking-wider flex items-center gap-2 mb-1">
                        <MapPin className="w-4 h-4" />
                        How to Spot
                      </h4>
                      
                      <div className="space-y-3">
                        <div>
                          <span className="text-emerald-300/80 text-xs font-semibold uppercase tracking-wider block mb-0.5">Where to Look</span>
                          <p className="text-emerald-100/90 leading-relaxed text-sm">
                            {selectedSnake.findingTips.whereToLook}
                          </p>
                        </div>
                        
                        <div>
                          <span className="text-emerald-300/80 text-xs font-semibold uppercase tracking-wider block mb-0.5">What to Look For</span>
                          <p className="text-emerald-100/90 leading-relaxed text-sm">
                            {selectedSnake.findingTips.whatToLookFor}
                          </p>
                        </div>
                        
                        <div>
                          <span className="text-emerald-300/80 text-xs font-semibold uppercase tracking-wider block mb-0.5">Best Time</span>
                          <p className="text-emerald-100/90 leading-relaxed text-sm">
                            {selectedSnake.findingTips.bestTime}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {ecosystemImage && (
                    <button
                      onClick={() => handleAddSnakeToEcosystem(selectedSnake)}
                      disabled={editingImage}
                      className="w-full mt-4 bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-zinc-950 py-3.5 rounded-xl font-semibold transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)] disabled:shadow-none flex items-center justify-center gap-2"
                    >
                      <ImagePlus className="w-5 h-5" />
                      Add to Ecosystem View
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ecosystem Image Zoom Modal */}
      <AnimatePresence>
        {zoomedEcosystemImage && ecosystemImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedEcosystemImage(false)}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-zinc-950/95 backdrop-blur-md cursor-zoom-out"
          >
            <button 
              onClick={() => setZoomedEcosystemImage(false)}
              className="absolute top-6 right-6 p-3 rounded-full bg-black/50 hover:bg-white/10 transition-colors text-white z-10"
            >
              <X className="w-6 h-6" />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={ecosystemImage}
              alt="Zoomed Ecosystem"
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
