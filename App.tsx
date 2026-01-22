import React, { useState, useEffect, useRef } from 'react';
import { Message, BibleResponse, AppView, UserSettings, TextSize } from './types';
import { generateBibleResponse } from './services/geminiService';
import { ChatMessage } from './components/ChatMessage';
import { VoiceInput } from './components/VoiceInput';
import { Icon } from './components/Icon';
import { useTTS } from './hooks/useTTS';
import { LiveAudioChat } from './components/LiveAudioChat';

const INITIAL_MESSAGE: Message = {
  id: 'init',
  role: 'model',
  timestamp: Date.now(),
  content: {
    title: "A Paz do Senhor",
    summary: "Sou seu assistente bíblico. Posso tirar dúvidas ou ler capítulos inteiros da Bíblia para você.",
    explanation: ["Pergunte: 'Quem foi Moisés?'", "Ou peça: 'Leia o Salmo 23' ou 'Leia Mateus 5'", "Estou aqui para servir."],
    references: ["Salmos 119:105"],
    application: ["Toque no microfone para falar o que deseja."],
    disclaimer: "Conteúdo educativo."
  }
};

const TERMS_TEXT = `
TERMOS DE USO E PAZ
1. Este aplicativo é um guia de fé auxiliado por IA.
2. Buscamos trazer conforto, mas não substituímos seu pastor ou médico.
3. Use com o coração aberto e respeitoso.
4. Deus abençoe sua jornada de conhecimento.

PRIVACIDADE
1. Suas conversas ficam salvas apenas no seu aparelho.
2. Não gravamos sua voz permanentemente.
3. Seus dados são tratados com respeito e sigilo.
`;

export default function App() {
  const [view, setView] = useState<AppView>(AppView.ONBOARDING);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [settings, setSettings] = useState<UserSettings>({ 
    autoSpeak: true, 
    speechRate: 1.0, // Natural Speed
    textSize: 'large',
    voiceGender: 'male' // Default to Male (Deep/Grave)
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Pass rate and gender to TTS hook
  const { speak, stop, isSpeaking } = useTTS(settings.speechRate, settings.voiceGender);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;
    stop();

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsProcessing(true);

    const response = await generateBibleResponse(text);

    const aiMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      content: response,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsProcessing(false);

    if (settings.autoSpeak) {
      speak(response);
    }
  };

  // Helper for text size classes for the INPUT field only
  // (Chat bubbles handle their own size via props)
  const getInputTextSize = () => {
    switch(settings.textSize) {
      case 'extra': return 'text-xl';
      case 'large': return 'text-lg';
      default: return 'text-base';
    }
  };

  const renderOnboarding = () => (
    <div className="flex flex-col h-screen bg-amber-950 text-amber-50 p-6 items-center justify-center text-center relative overflow-hidden">
      <div className="absolute top-0 left-0 w-64 h-64 bg-amber-600 rounded-full opacity-10 -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
      
      <div className="mb-10 bg-white/5 p-8 rounded-full border border-amber-500/50 shadow-[0_0_40px_rgba(217,119,6,0.2)]">
        <Icon name="BookOpen" size={80} className="text-amber-400" />
      </div>
      
      <h1 className="text-4xl font-serif font-bold mb-4 text-amber-100 tracking-wide drop-shadow-md">Bíblia Responde</h1>
      <p className="text-xl mb-8 text-amber-200/80 max-w-xs leading-relaxed font-light">
        Tire dúvidas ou peça para <strong className="text-amber-400 font-bold">ler capítulos inteiros</strong> da Bíblia em voz alta.
      </p>
      
      <div className="space-y-6 w-full max-w-xs z-10">
        <button 
          onClick={() => setView(AppView.CHAT)}
          className="w-full bg-gradient-to-r from-amber-600 to-amber-500 text-amber-950 py-5 rounded-2xl font-bold text-xl shadow-xl hover:from-amber-500 hover:to-amber-400 transition transform hover:-translate-y-1 border border-amber-400/30"
        >
          Iniciar Conversa
        </button>
        <p className="text-sm text-amber-300/60 opacity-80 uppercase tracking-widest">
          Toque para começar com fé
        </p>
      </div>
    </div>
  );

  const renderHeader = () => (
    <div className="h-20 bg-amber-950 border-b-4 border-amber-500 flex items-center justify-between px-4 sticky top-0 z-20 shadow-lg">
      <div className="flex items-center gap-3">
         {view !== AppView.CHAT && (
           <button onClick={() => setView(AppView.CHAT)} className="p-2 bg-amber-900/50 rounded-lg text-amber-100 border border-amber-800">
             <Icon name="ArrowLeft" size={28} />
           </button>
         )}
         <div className="flex flex-col">
            <h1 className="font-serif font-bold text-xl text-amber-50 tracking-wide">Bíblia Responde</h1>
            <span className="text-xs text-amber-400/90 flex items-center gap-2 uppercase tracking-wider font-semibold">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)]"></span>
              Sempre Online
            </span>
         </div>
      </div>
      <button 
        onClick={() => setView(view === AppView.SETTINGS ? AppView.CHAT : AppView.SETTINGS)}
        className={`p-3 rounded-full transition-colors ${view === AppView.SETTINGS ? 'bg-amber-500 text-amber-950 shadow-inner' : 'text-amber-200 hover:bg-amber-900'}`}
        aria-label="Configurações"
      >
        <Icon name="Settings" size={28} />
      </button>
    </div>
  );

  const renderSettings = () => (
    <div className="flex-1 bg-orange-50 p-4 overflow-y-auto">
      <div className="max-w-lg mx-auto space-y-6">
        
        {/* Appearance Card */}
        <div className="bg-white rounded-2xl p-6 shadow-md border-t-4 border-amber-950">
          <h2 className="font-serif font-bold text-2xl mb-6 text-amber-950 flex items-center gap-3">
             <Icon name="BookOpen" className="text-amber-600" /> Leitura
          </h2>

          <div className="mb-6">
             <label className="block text-stone-600 font-bold mb-3 uppercase tracking-wider text-sm">Tamanho do Texto</label>
             <div className="flex bg-stone-100 rounded-xl p-1 gap-1">
                {(['normal', 'large', 'extra'] as TextSize[]).map((size) => (
                  <button
                    key={size}
                    onClick={() => setSettings({...settings, textSize: size})}
                    className={`flex-1 py-3 rounded-lg font-bold transition-all border border-transparent 
                      ${settings.textSize === size 
                        ? 'bg-amber-950 text-white shadow-md transform scale-105' 
                        : 'bg-stone-200 text-stone-500 hover:bg-stone-300'}`}
                  >
                    {size === 'normal' ? 'A' : size === 'large' ? 'A+' : 'A++'}
                  </button>
                ))}
             </div>
          </div>
        </div>

        {/* Audio Card */}
        <div className="bg-white rounded-2xl p-6 shadow-md border-t-4 border-amber-950">
           <h2 className="font-serif font-bold text-2xl mb-6 text-amber-950 flex items-center gap-3">
             <Icon name="Volume2" className="text-amber-600" /> Voz e Áudio
          </h2>
          
          {/* Gender Selection */}
          <div className="mb-6">
             <label className="block text-stone-600 font-bold mb-3 uppercase tracking-wider text-sm">Preferência de Voz</label>
             <div className="flex gap-4">
                <button
                   onClick={() => setSettings({...settings, voiceGender: 'male'})}
                   className={`flex-1 py-4 rounded-xl font-bold transition-all border-2 flex flex-col items-center gap-2
                     ${settings.voiceGender === 'male' 
                       ? 'bg-amber-50 border-amber-950 text-amber-950' 
                       : 'bg-white border-stone-200 text-stone-400 grayscale hover:bg-stone-50'}`}
                >
                   <div className="p-2 bg-amber-950 text-white rounded-full"><Icon name="Mic" size={20}/></div>
                   <span>Masculina</span>
                </button>
                <button
                   onClick={() => setSettings({...settings, voiceGender: 'female'})}
                   className={`flex-1 py-4 rounded-xl font-bold transition-all border-2 flex flex-col items-center gap-2
                     ${settings.voiceGender === 'female' 
                       ? 'bg-amber-50 border-amber-800 text-amber-800' 
                       : 'bg-white border-stone-200 text-stone-400 grayscale hover:bg-stone-50'}`}
                >
                   <div className="p-2 bg-amber-800 text-white rounded-full"><Icon name="Mic" size={20}/></div>
                   <span>Feminina</span>
                </button>
             </div>
          </div>

          <div className="flex items-center justify-between py-4 border-t border-b border-stone-100 mb-4">
            <span className="text-lg text-stone-800 font-medium">Ler respostas automaticamente</span>
            <div 
              onClick={() => setSettings({...settings, autoSpeak: !settings.autoSpeak})}
              className={`w-14 h-8 rounded-full relative cursor-pointer transition-colors ${settings.autoSpeak ? 'bg-green-600' : 'bg-stone-300'}`}
            >
              <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform shadow-sm ${settings.autoSpeak ? 'left-7' : 'left-1'}`}></div>
            </div>
          </div>

          <div className="py-2">
            <span className="text-stone-700 block mb-3 font-medium">Velocidade da Fala: <span className="text-amber-950 font-bold">{settings.speechRate}x</span></span>
            <input 
              type="range" 
              min="0.5" 
              max="1.5" 
              step="0.1" 
              value={settings.speechRate}
              onChange={(e) => setSettings({...settings, speechRate: parseFloat(e.target.value)})}
              className="w-full h-3 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-950"
            />
            <div className="flex justify-between text-sm text-stone-500 mt-2 font-medium">
              <span>Lento</span>
              <span className="font-bold text-amber-950">Natural</span>
              <span>Rápido</span>
            </div>
          </div>
        </div>

        {/* Subscription Card */}
        <div className="bg-gradient-to-br from-amber-100 to-amber-50 rounded-2xl p-6 shadow-md border border-amber-200">
          <h3 className="font-serif font-bold text-2xl text-amber-800 mb-2">Apoie esta Obra 👑</h3>
          <p className="text-amber-900/80 mb-6 text-lg">Tenha acesso ilimitado ao histórico de orações e salve seus versículos favoritos.</p>
          <button className="w-full bg-amber-500 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-amber-600 transition">
            Ser Premium (R$ 9,90/mês)
          </button>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="font-bold text-lg mb-4 text-stone-800">Sobre & Ajuda</h2>
          <div className="text-sm text-stone-600 whitespace-pre-line leading-relaxed">
            {TERMS_TEXT}
          </div>
        </div>
        
        <p className="text-center text-sm text-stone-400 py-6">Versão 1.3.1 • Feito com Fé</p>
      </div>
    </div>
  );

  const renderChat = () => (
    <>
      <div className="flex-1 overflow-y-auto p-4 pb-48 no-scrollbar bg-orange-50">
        {/* Live Conversation CTA */}
        <div className="max-w-lg mx-auto mb-6 pt-4 px-4 sm:px-0 space-y-3">
          <button 
            onClick={() => {
              stop(); 
              setView(AppView.LIVE);
            }}
            className="w-full p-5 rounded-2xl shadow-lg border-2 flex items-center justify-between transition group bg-amber-950 border-amber-700 text-amber-50 hover:bg-amber-900"
          >
            <div className="flex items-center gap-4">
               <div className="p-3 rounded-full text-amber-950 group-hover:scale-110 transition-transform bg-amber-500 shadow-lg border border-amber-400">
                 <Icon name="Mic" size={24} />
               </div>
               <div className="text-left">
                 <h3 className="font-serif font-bold text-lg">Conversa ao Vivo</h3>
                 <p className="opacity-90 text-sm text-amber-200">Fale com o Pastor</p>
               </div>
            </div>
            <Icon name="ArrowLeft" className="rotate-180 opacity-60" />
          </button>
        </div>

        <div className="max-w-lg mx-auto">
          {messages.map((msg) => (
            <ChatMessage 
              key={msg.id} 
              message={msg} 
              onSpeak={speak}
              isSpeaking={isSpeaking}
              textSize={settings.textSize}
            />
          ))}
          {isProcessing && (
            <div className="flex justify-start mb-6">
               <div className="bg-white px-6 py-4 rounded-3xl rounded-tl-none shadow-sm flex items-center gap-3 border border-stone-200">
                 <div className="flex gap-1">
                   <div className="w-3 h-3 bg-amber-600 rounded-full animate-bounce delay-0"></div>
                   <div className="w-3 h-3 bg-amber-600 rounded-full animate-bounce delay-150"></div>
                   <div className="w-3 h-3 bg-amber-600 rounded-full animate-bounce delay-300"></div>
                 </div>
                 <span className="text-base text-stone-500 font-serif italic">Buscando na palavra...</span>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-amber-200 p-4 pb-6 shadow-[0_-5px_20px_rgba(69,25,10,0.05)] z-20">
        <div className="max-w-lg mx-auto flex items-center gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
              placeholder="Pergunte ou peça para ler..."
              disabled={isProcessing}
              className={`w-full bg-[#fffaf0] text-stone-900 border border-amber-200 rounded-2xl py-4 px-6 pr-14 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all placeholder:text-stone-400 placeholder:italic ${getInputTextSize()}`}
            />
            {inputValue.trim() && (
              <button 
                onClick={() => handleSendMessage(inputValue)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-amber-800 text-white rounded-xl hover:bg-amber-900 transition shadow-sm"
              >
                <Icon name="Send" size={20} />
              </button>
            )}
          </div>
          
          <VoiceInput 
            isProcessing={isProcessing} 
            onTranscript={(text) => handleSendMessage(text)} 
          />
        </div>
      </div>
    </>
  );

  if (view === AppView.ONBOARDING) {
    return renderOnboarding();
  }

  // Live Mode Overlay - Passing Gender
  if (view === AppView.LIVE) {
    return <LiveAudioChat onClose={() => setView(AppView.CHAT)} gender={settings.voiceGender} />;
  }

  return (
    <div className="flex flex-col h-screen bg-orange-50 font-sans">
      {renderHeader()}
      {view === AppView.SETTINGS ? renderSettings() : renderChat()}
    </div>
  );
}