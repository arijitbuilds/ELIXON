import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Mic, Settings as SettingsIcon, User, Sparkles, Brain, Heart, Zap } from 'lucide-react';
import { Message, Personality, UserProfile, Language } from './types';
import { generateResponse, detectLanguage } from './lib/elixonEngine';
import { speak } from './lib/voice';
import { saveMessages, loadMessages, saveProfile, loadProfile } from './lib/memory';

export default function App() {
  const [view, setView] = useState<'chat' | 'history'>('chat');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [profile, setProfile] = useState<UserProfile>(loadProfile());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(loadMessages());
  }, []);

  useEffect(() => {
    if (view === 'chat' && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
    saveMessages(messages);
  }, [messages, view]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const lang = detectLanguage(input);
    const userMsg: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: Date.now(),
      language: lang
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate thinking delay
    setTimeout(async () => {
      const history = messages.map(m => m.text);
      try {
        const { text, emotion, intent } = await generateResponse(input, profile.personality, history, profile.preferredLanguage);
        
        const elixonMsg: Message = {
          id: (Date.now() + 1).toString(),
          text,
          sender: 'elixon',
          timestamp: Date.now(),
          emotion,
          intent,
          language: lang
        };

        setMessages(prev => [...prev, elixonMsg]);
        setIsTyping(false);
        speak(text, profile.preferredLanguage, profile.personality, profile.voice);
        
        setProfile(prev => ({ ...prev, lastInteraction: Date.now() }));
        saveProfile({ ...profile, lastInteraction: Date.now() });
      } catch (error) {
        console.error("Failed to generate response:", error);
        setIsTyping(false);
      }
    }, 800);
  };

  const updatePersonality = (p: Personality) => {
    const newProfile = { ...profile, personality: p };
    setProfile(newProfile);
    saveProfile(newProfile);
  };

  const updateVoice = (v: 'Male' | 'Female') => {
    const newProfile = { ...profile, voice: v };
    setProfile(newProfile);
    saveProfile(newProfile);
  };

  const updateLanguage = (l: Language) => {
    const newProfile = { ...profile, preferredLanguage: l };
    setProfile(newProfile);
    saveProfile(newProfile);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-orange-500/30 overflow-hidden flex flex-col">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-900/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/10 blur-[120px] rounded-full" />
      </div>

      {/* Header */}
      <header className="relative z-10 p-6 flex justify-between items-center border-b border-white/5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center shadow-lg shadow-orange-500/20">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tighter uppercase italic">ELIXON</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-mono">Digital Twin v1.0</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <nav className="hidden md:flex items-center gap-6 mr-4">
            <button 
              onClick={() => setView('chat')}
              className={`text-[10px] uppercase tracking-[0.2em] font-bold transition-all ${view === 'chat' ? 'text-orange-500' : 'text-white/40 hover:text-white/60'}`}
            >
              Live Chat
            </button>
            <button 
              onClick={() => setView('history')}
              className={`text-[10px] uppercase tracking-[0.2em] font-bold transition-all ${view === 'history' ? 'text-orange-500' : 'text-white/40 hover:text-white/60'}`}
            >
              History
            </button>
          </nav>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[10px] uppercase tracking-wider text-white/60 font-medium">{profile.personality} Mode</span>
          </div>
          <button 
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <SettingsIcon className="w-5 h-5 text-white/70" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative z-10 overflow-hidden flex flex-col max-w-4xl mx-auto w-full">
        {view === 'chat' ? (
          <>
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth mask-fade-edges"
            >
              {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-60">
                  <Brain className="w-16 h-16 text-orange-500/50" />
                  <div className="space-y-2">
                    <h2 className="text-2xl font-light italic">Waiting for your input...</h2>
                    <p className="text-sm text-white/40 max-w-xs">I'm your digital reflection. Speak your mind, I'm listening.</p>
                  </div>
                </div>
              )}

              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] md:max-w-[70%] space-y-2 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                      <div className={`flex items-center gap-2 mb-1 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                        <span className="text-[10px] uppercase tracking-widest text-white/30 font-bold">
                          {msg.sender === 'user' ? 'You' : 'Elixon'}
                        </span>
                        <span className="text-[10px] text-white/10 font-mono">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      <div className={`
                        p-4 rounded-2xl text-sm leading-relaxed
                        ${msg.sender === 'user' 
                          ? 'bg-white/10 border border-white/10 rounded-tr-none' 
                          : 'bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-tl-none backdrop-blur-sm'}
                      `}>
                        {msg.text}
                      </div>

                      {msg.sender === 'elixon' && (
                        <div className="flex gap-2 mt-2">
                          {msg.emotion && (
                            <span className="px-2 py-0.5 bg-white/5 rounded text-[9px] uppercase tracking-tighter text-white/40 border border-white/5">
                              {msg.emotion}
                            </span>
                          )}
                          {msg.intent && (
                            <span className="px-2 py-0.5 bg-orange-500/10 rounded text-[9px] uppercase tracking-tighter text-orange-400 border border-orange-500/20">
                              {msg.intent}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {isTyping && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-white/5 p-4 rounded-2xl rounded-tl-none border border-white/10">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-6 pt-0">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition duration-500" />
                <div className="relative bg-[#111] border border-white/10 rounded-2xl flex items-center p-2">
                  <button className="p-3 text-white/40 hover:text-orange-500 transition-colors">
                    <Mic className="w-5 h-5" />
                  </button>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Talk to your twin..."
                    className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-3 px-2 placeholder:text-white/20"
                  />
                  <button 
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="p-3 bg-orange-500 hover:bg-orange-600 disabled:bg-white/5 disabled:text-white/20 rounded-xl transition-all shadow-lg shadow-orange-500/20"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <p className="text-center text-[9px] text-white/20 mt-4 uppercase tracking-[0.3em]">
                Emotional Intelligence Simulation Active
              </p>
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto p-8 space-y-12">
            <div className="space-y-2">
              <h2 className="text-4xl font-bold italic tracking-tighter uppercase">Memory Bank</h2>
              <p className="text-[10px] uppercase tracking-[0.5em] text-white/30">Past interactions stored locally</p>
            </div>

            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="py-20 text-center text-white/20 uppercase tracking-widest text-xs">No memories found</div>
              ) : (
                messages.slice().reverse().map((msg) => (
                  <div key={msg.id} className="p-6 bg-white/5 border border-white/5 rounded-2xl hover:border-white/10 transition-all group">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <span className={`text-[10px] uppercase tracking-widest font-bold ${msg.sender === 'user' ? 'text-white/40' : 'text-orange-500'}`}>
                          {msg.sender === 'user' ? 'User Input' : 'Elixon Response'}
                        </span>
                        <span className="text-[9px] font-mono text-white/10">
                          {new Date(msg.timestamp).toLocaleString()}
                        </span>
                      </div>
                      {msg.intent && (
                        <span className="text-[9px] uppercase tracking-tighter text-white/20 group-hover:text-orange-500/40 transition-colors">
                          {msg.intent}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed">{msg.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {/* Settings Sidebar */}
      <AnimatePresence>
        {isSettingsOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSettingsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-sm bg-[#0a0a0a] border-l border-white/10 z-50 p-8 flex flex-col"
            >
              <div className="flex justify-between items-center mb-12">
                <h2 className="text-2xl font-bold italic tracking-tighter uppercase">Configuration</h2>
                <button onClick={() => setIsSettingsOpen(false)} className="text-white/40 hover:text-white">✕</button>
              </div>

              <div className="space-y-10">
                <section className="space-y-4">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-bold">Personality Mode</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'Girlfriend', icon: Heart, color: 'text-pink-400' },
                      { id: 'Coach', icon: Zap, color: 'text-yellow-400' },
                      { id: 'Mom', icon: User, color: 'text-blue-400' },
                      { id: 'Friend', icon: Sparkles, color: 'text-purple-400' }
                    ].map((p) => (
                      <button
                        key={p.id}
                        onClick={() => updatePersonality(p.id as Personality)}
                        className={`
                          p-4 rounded-xl border flex flex-col items-center gap-2 transition-all
                          ${profile.personality === p.id 
                            ? 'bg-white/10 border-white/30 ring-1 ring-white/20' 
                            : 'bg-white/5 border-white/5 hover:border-white/20'}
                        `}
                      >
                        <p.icon className={`w-5 h-5 ${p.color}`} />
                        <span className="text-xs font-medium">{p.id}</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="space-y-4">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-bold">Voice Type</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'Male', icon: User },
                      { id: 'Female', icon: User }
                    ].map((v) => (
                      <button
                        key={v.id}
                        onClick={() => updateVoice(v.id as 'Male' | 'Female')}
                        className={`
                          p-4 rounded-xl border flex flex-col items-center gap-2 transition-all
                          ${profile.voice === v.id 
                            ? 'bg-white/10 border-white/30 ring-1 ring-white/20' 
                            : 'bg-white/5 border-white/5 hover:border-white/20'}
                        `}
                      >
                        <v.icon className={`w-5 h-5 ${v.id === 'Male' ? 'text-blue-400' : 'text-pink-400'}`} />
                        <span className="text-xs font-medium">{v.id} Voice</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="space-y-4">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-bold">Preferred Language</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'en', label: 'English' },
                      { id: 'hi', label: 'Hindi' },
                      { id: 'bn', label: 'Bengali' }
                    ].map((l) => (
                      <button
                        key={l.id}
                        onClick={() => updateLanguage(l.id as Language)}
                        className={`
                          py-3 px-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all
                          ${profile.preferredLanguage === l.id 
                            ? 'bg-white/10 border-white/30 ring-1 ring-white/20' 
                            : 'bg-white/5 border-white/5 hover:border-white/20'}
                        `}
                      >
                        <span className="text-[10px] font-bold uppercase tracking-tighter">{l.id}</span>
                        <span className="text-[10px] text-white/60">{l.label}</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="space-y-4">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-bold">System Status</label>
                  <div className="bg-white/5 rounded-xl p-4 border border-white/5 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-white/60">Memory Usage</span>
                      <span className="text-xs font-mono text-orange-400">{messages.length} Nodes</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-white/60">Emotional Sync</span>
                      <span className="text-xs font-mono text-green-400">98.4%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-white/60">Last Sync</span>
                      <span className="text-xs font-mono text-white/40">{new Date(profile.lastInteraction).toLocaleTimeString()}</span>
                    </div>
                  </div>
                </section>
              </div>

              <div className="mt-auto pt-8 border-t border-white/5">
                <button 
                  onClick={() => {
                    setMessages([]);
                    saveMessages([]);
                  }}
                  className="w-full py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-bold uppercase tracking-widest rounded-xl border border-red-500/20 transition-all"
                >
                  Reset Memory
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style>{`
        .mask-fade-edges {
          mask-image: linear-gradient(to bottom, transparent 0%, black 5%, black 95%, transparent 100%);
        }
        ::-webkit-scrollbar {
          width: 4px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
}
