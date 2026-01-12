
import React, { useState, useEffect } from 'react';
import { calculateStats, formatNumber } from './utils/dateUtils';
import { LifeStats } from './types';
import { GeminiInsights } from './components/GeminiInsights';
import { Settings } from './components/Settings';

const App: React.FC = () => {
  const [birthDate, setBirthDate] = useState<Date | null>(() => {
    const saved = localStorage.getItem('chronos_dob');
    return saved ? new Date(saved) : null;
  });

  const [maxAge, setMaxAge] = useState<number>(() => {
    const saved = localStorage.getItem('chronos_max_age');
    return saved ? parseInt(saved, 10) : 80;
  });
  
  const [livedStats, setLivedStats] = useState<LifeStats | null>(null);
  const [remainingStats, setRemainingStats] = useState<LifeStats | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(!birthDate);
  const [viewMode, setViewMode] = useState<'lived' | 'remaining'>('lived');
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    if (!birthDate) return;
    const update = () => {
      const { lived, remaining } = calculateStats(birthDate, maxAge);
      setLivedStats(lived);
      setRemainingStats(remaining);
    };
    const interval = setInterval(update, 1000);
    update();
    return () => clearInterval(interval);
  }, [birthDate, maxAge]);

  const handleSaveSettings = (date: string, age: number) => {
    const newDate = new Date(date);
    setBirthDate(newDate);
    setMaxAge(age);
    localStorage.setItem('chronos_dob', date);
    localStorage.setItem('chronos_max_age', age.toString());
    setIsSettingsOpen(false);
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setDeferredPrompt(null);
  };

  const toggleTheater = () => setIsTheaterMode(!isTheaterMode);

  if (!birthDate || isSettingsOpen) {
    return (
      <div className="h-screen flex items-center justify-center p-6 bg-[#030712] overflow-hidden">
        <Settings 
          onSave={handleSaveSettings} 
          currentBirthDate={birthDate} 
          currentMaxAge={maxAge}
          onCancel={() => setIsSettingsOpen(false)} 
          onInstall={deferredPrompt ? handleInstallClick : undefined}
        />
      </div>
    );
  }

  const activeStats = viewMode === 'lived' ? livedStats : remainingStats;
  const accentColor = viewMode === 'lived' ? 'blue' : 'amber';

  return (
    <div className={`h-screen w-screen mode-transition bg-[#030712] text-white flex flex-col overflow-hidden select-none safe-top safe-bottom`}>
      {/* Background Dynamics */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className={`absolute -top-32 -left-32 w-96 h-96 opacity-20 blur-[120px] rounded-full mode-transition ${viewMode === 'lived' ? 'bg-blue-600' : 'bg-amber-600'}`}></div>
        <div className={`absolute -bottom-32 -right-32 w-96 h-96 opacity-10 blur-[120px] rounded-full mode-transition ${viewMode === 'lived' ? 'bg-purple-600' : 'bg-red-600'}`}></div>
      </div>

      {/* Header - Auto hide in Theater Mode */}
      <header className={`px-6 pt-8 pb-2 flex justify-between items-center relative z-20 shrink-0 transition-opacity duration-500 ${isTheaterMode ? 'opacity-0' : 'opacity-100'}`}>
        <div className="flex flex-col">
          <h1 className="text-[10px] font-black tracking-[0.4em] flex items-center gap-2 opacity-60">
            CHRONOS <span className={`px-1.5 py-0.5 rounded-sm text-[7px] text-white ${viewMode === 'lived' ? 'bg-blue-600' : 'bg-amber-600'}`}>{viewMode}</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-2">
          <button onClick={toggleTheater} className="p-2.5 glass rounded-2xl active:scale-90 transition-transform">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          </button>
          <button onClick={() => setIsSettingsOpen(true)} className="p-2.5 glass rounded-2xl active:scale-90 transition-transform">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            </svg>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main 
        className={`flex-1 px-6 pb-8 flex flex-col justify-between gap-6 relative z-10 transition-all duration-700 ${isTheaterMode ? 'py-12' : ''}`}
        onClick={() => isTheaterMode && setIsTheaterMode(false)}
      >
        
        {/* Years Indicator */}
        <section className="flex flex-col items-center justify-center flex-1">
            <div className={`text-[10px] font-black uppercase tracking-[0.6em] mb-4 opacity-50 mode-transition ${viewMode === 'lived' ? 'text-blue-400' : 'text-amber-400'}`}>
              {viewMode === 'lived' ? 'Lived' : 'Remaining'}
            </div>
            <div className="text-[10rem] sm:text-[12rem] font-black tracking-tighter leading-[0.75] text-white drop-shadow-2xl">
              {activeStats?.years}
            </div>
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.5em] mt-6">Solar Cycles</div>
            
            <div className={`w-full max-w-[240px] glass rounded-full h-1.5 mt-10 p-0.5 border-white/5 overflow-hidden transition-opacity ${isTheaterMode ? 'opacity-20' : 'opacity-100'}`}>
                <div 
                  className={`h-full rounded-full mode-transition ${viewMode === 'lived' ? 'bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 'bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]'}`}
                  style={{ width: `${livedStats?.percentageComplete || 0}%` }}
                ></div>
            </div>
        </section>

        {/* Secondary Grid - Hide in Theater Mode */}
        {!isTheaterMode && (
          <section className="grid grid-cols-2 gap-3 shrink-0 animate-in fade-in duration-1000">
            <CompactWidget label="Months" value={formatNumber(activeStats?.months || 0)} />
            <CompactWidget label="Weeks" value={formatNumber(activeStats?.weeks || 0)} />
            
            <div className="col-span-2 glass rounded-[2rem] p-5 flex items-center justify-between bg-white/[0.02]">
              <div className="flex flex-col">
                <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Total Days</span>
                <div className="text-3xl font-black font-mono tracking-tight leading-none mt-1">
                  {formatNumber(activeStats?.totalDays || 0)}
                </div>
              </div>
              <div className={`text-4xl font-black font-mono tabular-nums mode-transition ${viewMode === 'lived' ? 'text-blue-400' : 'text-amber-400'}`}>
                {formatNumber(activeStats?.seconds || 0)}<span className="text-[10px] ml-1 opacity-30">S</span>
              </div>
            </div>
          </section>
        )}

        {/* AI Insight Bar */}
        {!isTheaterMode && (
          <section className="shrink-0 mb-2">
            <GeminiInsights birthDate={birthDate!} stats={livedStats!} condensed={true} />
          </section>
        )}
      </main>

      {/* Mode Switcher Footer */}
      {!isTheaterMode && (
        <footer className="px-6 pb-10 pt-2 shrink-0">
          <div className="flex glass p-1 rounded-2xl border-white/5 bg-white/[0.02]">
            <button 
              onClick={() => setViewMode('lived')}
              className={`flex-1 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'lived' ? 'bg-white text-black shadow-xl' : 'text-gray-500'}`}
            >
              Past
            </button>
            <button 
              onClick={() => setViewMode('remaining')}
              className={`flex-1 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'remaining' ? 'bg-white text-black shadow-xl' : 'text-gray-500'}`}
            >
              Future
            </button>
          </div>
        </footer>
      )}

      {/* Theater Mode Exit Overlay */}
      {isTheaterMode && (
        <div className="fixed bottom-8 left-0 right-0 flex justify-center opacity-20 hover:opacity-100 transition-opacity">
           <p className="text-[8px] font-black uppercase tracking-widest">Tap to exit Theater Mode</p>
        </div>
      )}
    </div>
  );
};

const CompactWidget: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="glass rounded-[1.5rem] p-5 flex flex-col justify-center bg-white/[0.01]">
    <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1">{label}</span>
    <div className="text-2xl font-black tracking-tighter leading-none">
      {value}
    </div>
  </div>
);

export default App;
