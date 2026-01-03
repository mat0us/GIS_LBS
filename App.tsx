
import React, { useState, useMemo, useEffect } from 'react';
import { GameState, Company, EvaluationResult } from './types';
import { COMPANIES, LBS_CONCEPTS } from './constants';
import { evaluateStrategy } from './services/geminiService';

// --- Utilities ---
const getLogoUrl = (domain: string, fallbackIndex: number) => {
  const providers = [
    `https://logo.clearbit.com/${domain}`,
    `https://unavatar.io/${domain}?fallback=false`,
    `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
    `https://icons.duckduckgo.com/ip3/${domain}.ico`,
    `https://ui-avatars.com/api/?name=${domain.split('.')[0]}&background=0f172a&color=06b6d4&size=128`
  ];
  return providers[fallbackIndex] || providers[providers.length - 1];
};

function shuffleCompanies(array: Company[]): Company[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result.slice(0, 10);
}

const getRank = (score: number) => {
  if (score >= 900) return { title: 'ARCHITECT', color: 'text-fuchsia-500', bg: 'bg-fuchsia-500/10', icon: 'fa-microchip' };
  if (score >= 700) return { title: 'MASTER', color: 'text-cyan-400', bg: 'bg-cyan-400/10', icon: 'fa-user-shroud' };
  if (score >= 450) return { title: 'OPERATIVE', color: 'text-lime-400', bg: 'bg-lime-400/10', icon: 'fa-crosshairs' };
  return { title: 'INITIATE', color: 'text-slate-400', bg: 'bg-slate-800', icon: 'fa-terminal' };
};

// --- Sub-components ---

const HUDOverlay: React.FC = () => (
  <div className="fixed inset-0 pointer-events-none z-0 opacity-40">
    <div className="absolute top-4 left-4 border-l-2 border-t-2 border-cyan-500 w-12 h-12"></div>
    <div className="absolute top-4 right-4 border-r-2 border-t-2 border-cyan-500 w-12 h-12"></div>
    <div className="absolute bottom-4 left-4 border-l-2 border-b-2 border-cyan-500 w-12 h-12"></div>
    <div className="absolute bottom-4 right-4 border-r-2 border-b-2 border-cyan-500 w-12 h-12"></div>
  </div>
);

const WelcomeScreen: React.FC<{ onStart: () => void }> = ({ onStart }) => (
  <div className="relative z-10 flex flex-col items-center justify-center h-full text-center p-4 animate-in fade-in zoom-in duration-700">
    <div className="cyber-panel p-8 md:p-12 rounded-[2rem] border-2 border-cyan-500/30 max-w-2xl relative overflow-hidden shadow-2xl">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent animate-pulse"></div>
      
      <div className="relative mb-6">
        <div className="w-28 h-28 mx-auto border-2 border-dashed border-cyan-500/40 rounded-[2rem] p-3 animate-[pulse_4s_infinite] flex items-center justify-center relative">
          <div className="absolute inset-2 bg-cyan-500/10 rounded-2xl blur-md"></div>
          <div className="w-full h-full bg-cyan-600/10 rounded-2xl flex items-center justify-center border border-cyan-400/50 shadow-[0_0_30px_rgba(6,182,212,0.2)]">
            <i className="fas fa-satellite text-cyan-400 text-4xl drop-shadow-[0_0_15px_rgba(6,182,212,0.5)]"></i>
          </div>
        </div>
      </div>
      
      <div className="mb-6">
        <h1 className="text-5xl font-black mb-1 tracking-tighter text-white uppercase relative inline-block">
          <span className="relative z-10">NEON<span className="text-cyan-400 italic">OPS</span></span>
        </h1>
        <p className="text-cyan-100/60 font-bold uppercase tracking-[0.5em] text-[9px] block">Spatial Intelligence Protocol</p>
      </div>
      
      <p className="text-slate-300 text-base mb-8 leading-relaxed font-light px-4">
        Intercept corporate data streams. Deploy high-fidelity LBS strategies. 
        <br/><span className="text-cyan-500/80 font-bold text-xs uppercase tracking-widest mt-1 block">Analyze. Strategize. Dominate.</span>
      </p>
      
      <button 
        onClick={onStart}
        className="group relative px-12 py-5 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded-xl transition-all transform active:scale-95 uppercase tracking-[0.4em] text-[10px] shadow-[0_0_30px_rgba(6,182,212,0.4)] overflow-hidden"
      >
        <span className="relative z-10 flex items-center gap-2">
          INIT_MISSION <i className="fas fa-chevron-right text-[9px] group-hover:translate-x-1 transition-transform"></i>
        </span>
        <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
      </button>
      
      <div className="mt-8 flex justify-center gap-8 opacity-40">
        <div className="flex flex-col items-center">
          <span className="text-[8px] font-bold tracking-widest text-slate-500">POOL_NODES</span>
          <span className="text-lg font-black text-white">{COMPANIES.length}</span>
        </div>
        <div className="h-8 w-px bg-slate-700"></div>
        <div className="flex flex-col items-center">
          <span className="text-[8px] font-bold tracking-widest text-slate-500">REGION_LOCK</span>
          <span className="text-lg font-black text-white">EU_CZ</span>
        </div>
      </div>
    </div>
  </div>
);

const LogoImage: React.FC<{ domain: string, alt: string, isPixelated?: boolean }> = ({ domain, alt, isPixelated }) => {
  const [fallbackLevel, setFallbackLevel] = useState(0);

  useEffect(() => {
    setFallbackLevel(0);
  }, [domain]);

  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800/40 to-slate-900/80 rounded-2xl overflow-hidden relative border border-white/10 shadow-inner">
      {isPixelated && (
        <div className="absolute inset-0 z-20 pointer-events-none opacity-20" 
             style={{ backgroundImage: 'linear-gradient(transparent 50%, rgba(0,0,0,0.5) 50%)', backgroundSize: '100% 4px' }}></div>
      )}

      {isPixelated && (
        <div className="absolute top-0 left-0 w-full h-0.5 bg-cyan-400/80 blur-[1px] animate-[scan_2s_linear_infinite] z-30 shadow-[0_0_15px_#22d3ee]"></div>
      )}
      
      <img 
        src={getLogoUrl(domain, fallbackLevel)} 
        alt={alt} 
        className={`max-w-[70%] max-h-[70%] object-contain transition-all duration-500 z-10 ${
          isPixelated 
            ? 'blur-[1px] opacity-100 scale-100 contrast-110' 
            : 'drop-shadow-[0_0_20px_rgba(255,255,255,0.5)] scale-100 opacity-100'
        }`}
        onError={() => {
          if (fallbackLevel < 4) setFallbackLevel(prev => prev + 1);
        }}
      />

      {isPixelated && (
        <div className="absolute inset-0 bg-cyan-500/5 pointer-events-none z-0"></div>
      )}
    </div>
  );
};

const GameDashboard: React.FC<{ 
  company: Company, 
  onPropose: (strategy: string, idBonus: number) => void,
  currentIndex: number,
  total: number
}> = ({ company, onPropose, currentIndex, total }) => {
  const [isIdentified, setIsIdentified] = useState(false);
  const [selectedGuess, setSelectedGuess] = useState<string | null>(null);
  const [strategyInput, setStrategyInput] = useState('');
  const [idBonus, setIdBonus] = useState(0);

  const choices = useMemo(() => {
    const others = COMPANIES.filter(c => c.id !== company.id).sort(() => 0.5 - Math.random());
    return [company.name, ...others.slice(0, 3).map(c => c.name)].sort(() => 0.5 - Math.random());
  }, [company.id, company.name]);

  const handleIdentify = (choice: string) => {
    setSelectedGuess(choice);
    const correct = choice === company.name;
    if (correct) setIdBonus(25);
    setTimeout(() => setIsIdentified(true), 800);
  };

  return (
    <div className="relative z-10 max-w-6xl mx-auto h-full flex flex-col p-2 animate-in slide-in-from-bottom-8 duration-700 overflow-hidden">
      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex flex-col">
          <span className="text-cyan-500 font-black text-[8px] tracking-[0.4em] uppercase opacity-70">Channel_Uplink</span>
          <h2 className="text-xl font-black text-white italic tracking-tighter uppercase">DATASET_{currentIndex + 1}.BIN</h2>
        </div>
        <div className="flex gap-1">
          {Array.from({ length: total }).map((_, i) => (
            <div key={i} className={`h-1 w-5 rounded-full transition-all duration-500 ${i === currentIndex ? 'bg-cyan-400 shadow-[0_0_10px_#06b6d4]' : i < currentIndex ? 'bg-cyan-900/50' : 'bg-slate-800'}`} />
          ))}
        </div>
      </div>

      <div className="cyber-panel rounded-[2rem] flex-1 overflow-hidden border border-cyan-500/20 shadow-2xl flex flex-col">
        {!isIdentified ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
            <div className="text-center mb-6">
              <div className="inline-block px-3 py-1 bg-cyan-500/10 text-cyan-400 text-[8px] font-black rounded-full border border-cyan-500/30 uppercase tracking-[0.2em] mb-2">Visual_Scan_Required</div>
              <h3 className="text-3xl font-black text-white tracking-tighter uppercase relative">DECRYPT_BRAND</h3>
            </div>
            
            <div className="w-48 h-48 mb-8 relative group">
              <LogoImage domain={company.domain} alt="Target" isPixelated={true} />
              <div className="absolute -top-2 -left-2 w-8 h-8 border-l-2 border-t-2 border-cyan-500/60 rounded-tl-lg transition-all"></div>
              <div className="absolute -bottom-2 -right-2 w-8 h-8 border-r-2 border-b-2 border-cyan-500/60 rounded-br-lg transition-all"></div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
              {choices.map((choice) => (
                <button
                  key={choice}
                  disabled={selectedGuess !== null}
                  onClick={() => handleIdentify(choice)}
                  className={`py-4 px-6 rounded-xl font-black transition-all border-2 uppercase tracking-widest text-[9px] flex items-center justify-center gap-3 ${
                    selectedGuess === choice
                      ? (choice === company.name 
                          ? 'bg-lime-500/20 border-lime-500 text-lime-400 shadow-[0_0_20px_rgba(132,204,22,0.3)]' 
                          : 'bg-rose-500/20 border-rose-500 text-rose-400 shake')
                      : 'bg-white/5 border-white/5 hover:border-cyan-500/50 hover:bg-cyan-500/10 text-slate-400'
                  }`}
                >
                  <i className="fas fa-fingerprint opacity-30 text-base"></i>
                  {choice}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col md:flex-row animate-in fade-in zoom-in-95 duration-500 overflow-hidden">
            <div className="md:w-1/3 bg-black/40 p-6 md:p-8 border-r border-white/5 flex flex-col items-center justify-center relative overflow-hidden">
              <div className="w-36 h-36 mb-4 relative">
                <LogoImage domain={company.domain} alt={company.name} />
                {idBonus > 0 && (
                   <div className="absolute -bottom-2 -right-2 bg-lime-500 text-black font-black px-2 py-1 rounded-lg text-[8px] shadow-2xl animate-bounce">
                     +25XP
                   </div>
                )}
              </div>
              <h2 className="text-xl font-black text-white text-center mb-1 tracking-tighter uppercase">{company.name}</h2>
              <div className="px-3 py-1 bg-cyan-500/10 text-cyan-400 text-[8px] font-black rounded-lg border border-cyan-500/20 uppercase tracking-[0.1em] mb-4">
                {company.industry}
              </div>
              <p className="text-slate-400 text-xs leading-relaxed text-center font-light opacity-80 max-w-xs">{company.description}</p>
            </div>
            
            <div className="md:w-2/3 p-6 md:p-8 bg-black/20 flex flex-col overflow-hidden">
              <div className="mb-4">
                <span className="text-cyan-500 font-black text-[9px] tracking-[0.4em] uppercase mb-1 block opacity-70">Strategy_Deployment</span>
                <h3 className="text-xl font-black text-white tracking-tighter uppercase">STRATEGY_INPUT</h3>
              </div>
              
              <div className="relative flex-1 mb-4 min-h-0">
                <textarea
                  autoFocus
                  value={strategyInput}
                  onChange={(e) => setStrategyInput(e.target.value)}
                  placeholder="Analyze spatial potential and deploy LBS tech..."
                  className="w-full h-full p-6 bg-black/60 border border-white/5 rounded-2xl focus:border-cyan-500 outline-none transition-all text-cyan-300 font-mono text-base placeholder:text-slate-800 shadow-inner resize-none"
                />
              </div>

              <div className="mb-4">
                <div className="flex flex-wrap gap-1.5 overflow-hidden max-h-16">
                  {LBS_CONCEPTS.sort(() => 0.5 - Math.random()).slice(0, 8).map(concept => (
                    <button 
                      key={concept}
                      onClick={() => setStrategyInput(prev => prev + (prev ? ' ' : '') + concept)}
                      className="px-2 py-1 bg-white/5 hover:bg-cyan-500 hover:text-black text-slate-500 text-[8px] font-black rounded-md border border-white/5 transition-all uppercase"
                    >
                      {concept}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                disabled={!strategyInput.trim() || strategyInput.length < 20}
                onClick={() => onPropose(strategyInput, idBonus)}
                className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded-xl transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] disabled:opacity-10 uppercase tracking-[0.4em] text-[10px]"
              >
                COMMIT_FOR_AUDIT
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const EvaluationView: React.FC<{ 
  result: EvaluationResult, 
  idBonus: number,
  onNext: () => void 
}> = ({ result, idBonus, onNext }) => {
  const [displayedScore, setDisplayedScore] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = result.score;
    if (start === end) return;
    let timer = setInterval(() => {
      start += 1;
      setDisplayedScore(start);
      if (start === end) clearInterval(timer);
    }, 20);
    return () => clearInterval(timer);
  }, [result.score]);

  return (
    <div className="relative z-10 max-w-5xl mx-auto h-full flex flex-col p-2 animate-in zoom-in-95 duration-500 overflow-hidden">
      <div className="cyber-panel rounded-[2rem] flex-1 overflow-hidden border border-white/10 flex flex-col">
        <div className="bg-black/80 p-8 text-center border-b border-white/5 relative flex flex-col items-center justify-center">
          <div className="absolute top-0 left-0 w-full h-0.5 bg-cyan-500"></div>
          
          <span className="text-cyan-500/60 font-black text-[8px] tracking-[0.4em] uppercase mb-2">AUDIT_COMPLETE</span>
          
          <div className="text-8xl font-black tabular-nums tracking-tighter leading-none text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.1)]">
            {displayedScore}
          </div>
          
          <div className="flex flex-col items-center gap-2 mt-2">
            <p className="text-slate-500 font-bold uppercase text-[8px] tracking-[0.2em]">VIABILITY_INDEX</p>
            {idBonus > 0 && (
              <div className="bg-lime-500/10 text-lime-400 text-[8px] font-black px-2 py-1 rounded-lg border border-lime-500/20 animate-pulse">
                AUTH_BONUS +{idBonus}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 p-6 md:p-10 overflow-y-auto custom-scrollbar">
          <div className="mb-8 bg-white/5 p-6 rounded-2xl border border-white/5 shadow-inner">
            <h4 className="text-cyan-500 font-black text-[8px] tracking-[0.3em] uppercase mb-3">AI_FEEDBACK</h4>
            <p className="text-slate-300 text-base font-light leading-relaxed">
              {result.feedback}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div className="space-y-4">
              <h3 className="text-[9px] font-black text-cyan-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <span className="w-2 h-0.5 bg-cyan-400 animate-pulse"></span> SUGGESTED_UPGRADES
              </h3>
              <ul className="space-y-2">
                {result.expertSuggestions.map((s, i) => (
                  <li key={i} className="flex items-start text-xs text-slate-400 font-medium bg-black/40 p-3 rounded-xl border border-white/5">
                    <span className="text-cyan-500 mr-3 font-black text-[9px] mt-0.5">[{i+1}]</span> {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-4">
              <h3 className="text-[9px] font-black text-fuchsia-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <span className="w-2 h-0.5 bg-fuchsia-400"></span> TECH_COMPATIBILITY
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {result.keyTechnologies.map((t, i) => (
                  <span key={i} className="px-3 py-1.5 bg-fuchsia-500/5 text-fuchsia-300 text-[8px] font-black rounded-lg border border-fuchsia-500/20 uppercase">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <button 
            onClick={onNext}
            className="w-full py-5 bg-cyan-600/10 hover:bg-cyan-600 text-white font-black rounded-xl transition-all border border-cyan-500/30 uppercase tracking-[0.4em] text-[10px] flex items-center justify-center gap-4"
          >
            NEXT_DATASET <i className="fas fa-arrow-right"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [currentCompanyIndex, setCurrentCompanyIndex] = useState(0);
  const [sessionCompanies, setSessionCompanies] = useState<Company[]>([]);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [totalScore, setTotalScore] = useState(0);
  const [lastIdBonus, setLastIdBonus] = useState(0);

  const handleStart = () => {
    setSessionCompanies(shuffleCompanies(COMPANIES));
    setCurrentCompanyIndex(0);
    setTotalScore(0);
    setGameState(GameState.PLAYING);
  };

  const handlePropose = async (strategy: string, idBonus: number) => {
    setLastIdBonus(idBonus);
    setGameState(GameState.EVALUATING);
    const result = await evaluateStrategy(sessionCompanies[currentCompanyIndex], strategy);
    setEvaluation(result);
    setTotalScore(prev => prev + result.score + idBonus);
    setGameState(GameState.RESULT);
  };

  const handleNext = () => {
    if (currentCompanyIndex + 1 < sessionCompanies.length) {
      setCurrentCompanyIndex(prev => prev + 1);
      setGameState(GameState.PLAYING);
      setEvaluation(null);
    } else {
      setGameState(GameState.FINISHED);
    }
  };

  const restartGame = () => setGameState(GameState.START);
  const currentRank = getRank(totalScore);

  return (
    <div className="h-screen w-screen relative flex flex-col font-['JetBrains_Mono'] overflow-hidden text-slate-200">
      <HUDOverlay />

      {/* Header HUD - Compact */}
      <header className="relative z-50 p-4 bg-black/60 backdrop-blur-md border-b border-white/5 h-16 flex items-center">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={restartGame}>
            <div className="w-10 h-10 bg-cyan-600/10 rounded-lg flex items-center justify-center border border-cyan-500/30">
              <i className="fas fa-satellite text-cyan-400 text-xl"></i>
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-xl font-black text-white italic tracking-tighter uppercase leading-none">NEON<span className="text-cyan-500">OPS</span></span>
              <span className="text-[7px] font-black text-slate-600 tracking-[0.4em] uppercase mt-0.5">LBS_v5.0</span>
            </div>
          </div>
          
          {gameState !== GameState.START && (
            <div className="flex items-center gap-8 md:gap-12">
              <div className="hidden md:flex flex-col items-end">
                <p className="text-[7px] font-black text-slate-600 tracking-widest mb-0.5 uppercase">RANK</p>
                <div className={`flex items-center gap-2 ${currentRank.color}`}>
                   <i className={`fas ${currentRank.icon} text-xs`}></i>
                   <span className="text-[10px] font-black tracking-widest uppercase">{currentRank.title}</span>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <p className="text-[7px] font-black text-slate-600 tracking-widest mb-0.5 uppercase">REPUTATION</p>
                <p className="text-2xl font-black text-white tabular-nums tracking-tighter leading-none">{totalScore}</p>
              </div>
              <button onClick={restartGame} className="w-8 h-8 rounded-md bg-white/5 hover:bg-rose-500/20 text-slate-600 hover:text-rose-500 transition-all flex items-center justify-center border border-white/10 group">
                <i className="fas fa-power-off text-sm"></i>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area - Full screen flex */}
      <main className="flex-1 overflow-hidden relative p-4">
        {gameState === GameState.START && <WelcomeScreen onStart={handleStart} />}

        {gameState === GameState.PLAYING && sessionCompanies[currentCompanyIndex] && (
          <GameDashboard 
            company={sessionCompanies[currentCompanyIndex]} 
            onPropose={handlePropose}
            currentIndex={currentCompanyIndex}
            total={sessionCompanies.length}
          />
        )}

        {gameState === GameState.EVALUATING && (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 cyber-panel rounded-[2rem] border-cyan-500/30 max-w-4xl mx-auto">
            <div className="relative mb-8">
               <div className="w-16 h-16 border-[4px] border-white/5 border-t-cyan-500 rounded-full animate-spin shadow-[0_0_20px_#06b6d4]"></div>
               <div className="absolute inset-0 flex items-center justify-center">
                 <i className="fas fa-brain text-cyan-400 text-xl animate-pulse"></i>
               </div>
            </div>
            <h2 className="text-2xl font-black text-white mb-4 tracking-tighter italic uppercase">AUDITING_PROPOSAL...</h2>
            <p className="text-cyan-500/60 font-black tracking-[0.4em] text-[9px] uppercase">Validating spatial logic nodes</p>
          </div>
        )}

        {gameState === GameState.RESULT && evaluation && (
          <EvaluationView result={evaluation} idBonus={lastIdBonus} onNext={handleNext} />
        )}

        {gameState === GameState.FINISHED && (
          <div className="h-full max-w-4xl mx-auto flex flex-col items-center justify-center p-8 text-center cyber-panel rounded-[3rem] border-white/10 overflow-hidden relative">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-cyan-500"></div>
             
             <div className={`w-24 h-24 mx-auto mb-6 flex items-center justify-center rounded-[2rem] shadow-xl ${currentRank.bg} border border-white/10`}>
                <i className={`fas ${currentRank.icon} text-5xl ${currentRank.color}`}></i>
             </div>

             <h2 className="text-4xl font-black text-white mb-2 tracking-tighter uppercase leading-none">MISSION_COMPLETE</h2>
             <div className={`inline-block px-6 py-2 rounded-xl bg-black/80 text-white font-black text-sm uppercase tracking-[0.4em] mb-8 border border-white/10`}>
                CERT: <span className={currentRank.color}>{currentRank.title}</span>
             </div>
             
             <div className="bg-black/60 rounded-[2rem] p-8 mb-8 border border-white/5 w-full relative">
               <p className="text-cyan-500/60 font-black tracking-[0.6em] mb-4 text-[8px] uppercase">TOTAL_REPUTATION</p>
               <div className="text-7xl font-black text-white leading-none tracking-tighter mb-4 drop-shadow-[0_0_30px_rgba(6,182,212,0.2)]">{totalScore}</div>
               <p className="text-slate-600 text-[8px] font-bold uppercase tracking-[0.3em]">All datasets saved. Excellent work, Operative.</p>
             </div>

             <button 
               onClick={handleStart}
               className="px-16 py-5 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded-xl transition-all shadow-[0_0_40px_rgba(6,182,212,0.3)] uppercase tracking-[0.4em] text-[10px]"
             >
               REBOOT_SIMULATION
             </button>
          </div>
        )}
      </main>

      {/* Footer Status - Compact */}
      <footer className="relative z-50 p-2 text-center opacity-30 h-8">
        <div className="flex justify-center gap-8 text-[7px] font-black text-slate-600 uppercase tracking-[0.6em]">
          <span>EU_NODE_009</span>
          <span>4096B_ENCRYPTION</span>
        </div>
      </footer>
      
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(6, 182, 212, 0.2);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default App;
