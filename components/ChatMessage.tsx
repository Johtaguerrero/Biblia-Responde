import React from 'react';
import { Message, BibleResponse, TextSize } from '../types';
import { Icon } from './Icon';

interface ChatMessageProps {
  message: Message;
  onSpeak: (content: BibleResponse) => void;
  isSpeaking: boolean;
  textSize: TextSize;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, onSpeak, isSpeaking, textSize }) => {
  const isUser = message.role === 'user';

  // Dynamic Text Sizes based on settings
  const getBodySize = () => {
    switch(textSize) {
      case 'large': return 'text-lg';
      case 'extra': return 'text-xl';
      default: return 'text-base';
    }
  };

  const getTitleSize = () => {
    switch(textSize) {
      case 'large': return 'text-2xl';
      case 'extra': return 'text-3xl';
      default: return 'text-xl';
    }
  };

  if (isUser) {
    return (
      <div className="flex justify-end mb-8">
        <div className="bg-amber-100 text-amber-950 rounded-2xl rounded-tr-none py-4 px-6 max-w-[90%] shadow-md border border-amber-200">
          <p className={`${getBodySize()} font-medium`}>{message.content as string}</p>
        </div>
      </div>
    );
  }

  const data = message.content as BibleResponse;

  // --- READING MODE (Full Chapter) ---
  if (data.fullReading) {
    return (
      <div className="flex justify-center mb-10 w-full">
        <div className="bg-[#fffdf5] text-stone-900 rounded-lg p-8 w-full max-w-2xl shadow-xl border-2 border-amber-500 relative">
          
          {/* Header */}
          <div className="text-center mb-6 border-b-2 border-amber-200 pb-4">
             <span className="text-amber-700 text-xs font-bold tracking-[0.2em] uppercase mb-2 block">Sagradas Escrituras</span>
             <h3 className={`${getTitleSize()} font-serif font-bold text-amber-950`}>{data.title}</h3>
          </div>

          {/* Reading Controls */}
          <div className="absolute top-4 right-4">
             <button 
              onClick={() => onSpeak(data)}
              className={`p-3 rounded-full shadow-sm transition-all ${isSpeaking ? 'bg-amber-100 text-amber-700 animate-pulse ring-2 ring-amber-400' : 'bg-white text-stone-400 hover:text-amber-700 border border-amber-200'}`}
              aria-label={isSpeaking ? "Parar leitura" : "Ouvir capítulo"}
            >
              <Icon name={isSpeaking ? "VolumeX" : "Volume2"} size={24} />
            </button>
          </div>

          {/* The Text */}
          <div className={`${getBodySize()} font-serif leading-relaxed text-justify whitespace-pre-line text-stone-900`}>
            {data.fullReading}
          </div>

          {/* Footer */}
          <div className="mt-8 text-center text-sm text-amber-800/60 italic border-t border-amber-100 pt-4">
            "Lâmpada para os meus pés é tua palavra, e luz para o meu caminho." - Salmos 119:105
          </div>
        </div>
      </div>
    );
  }

  // --- STANDARD ANSWER MODE ---
  return (
    <div className="flex justify-start mb-8">
      <div className="bg-white text-stone-800 rounded-3xl rounded-tl-none p-6 max-w-[100%] shadow-lg border-t-4 border-amber-500">
        {/* Header */}
        <div className="flex justify-between items-start mb-4 border-b border-stone-100 pb-3">
          <h3 className={`${getTitleSize()} font-bold text-amber-950 leading-tight sacred-text`}>{data.title}</h3>
          <button 
            onClick={() => onSpeak(data)}
            className={`p-3 ml-2 rounded-full transition-colors ${isSpeaking ? 'bg-amber-100 text-amber-700' : 'text-stone-400 hover:text-amber-700 hover:bg-amber-50'}`}
            aria-label="Ouvir resposta"
          >
            <Icon name={isSpeaking ? "VolumeX" : "Volume2"} size={28} />
          </button>
        </div>

        {/* Summary */}
        <div className="mb-6 p-4 bg-[#fff9e6] rounded-xl border-l-4 border-amber-950">
          <p className={`${getBodySize()} text-stone-800 italic leading-relaxed`}>"{data.summary}"</p>
        </div>

        {/* Explanation */}
        <div className="mb-6 space-y-3">
          <h4 className="font-bold text-sm text-stone-500 uppercase tracking-widest flex items-center gap-2">
            <Icon name="Info" size={16} /> Ensinamento
          </h4>
          <ul className="space-y-3">
            {data.explanation.map((item, idx) => (
              <li key={idx} className={`${getBodySize()} text-stone-800 leading-relaxed flex items-start gap-3`}>
                <span className="mt-2 w-2 h-2 rounded-full bg-amber-600 flex-shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* References */}
        {data.references.length > 0 && (
          <div className="mb-6">
            <h4 className="font-bold text-sm text-amber-900 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Icon name="BookOpen" size={16} /> Palavra de Deus
            </h4>
            <div className="flex flex-wrap gap-2">
              {data.references.map((ref, idx) => (
                <span key={idx} className="text-base font-bold bg-amber-50 text-amber-950 px-4 py-2 rounded-lg border border-amber-200 shadow-sm">
                  {ref}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Application */}
        <div className="mb-4">
          <h4 className="font-bold text-sm text-green-800 uppercase tracking-widest mb-3">Aplicação Prática</h4>
          <div className="space-y-3 bg-green-50 p-4 rounded-xl border border-green-100">
            {data.application.map((app, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <Icon name="Heart" size={20} className="text-green-600 mt-1 flex-shrink-0" />
                <p className={`${getBodySize()} text-stone-800 font-medium`}>{app}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-stone-100 mt-2">
           <span className="text-xs text-stone-400 uppercase tracking-wide max-w-[60%]">{data.disclaimer}</span>
           <div className="flex gap-2">
             <button className="p-3 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all">
               <Icon name="Heart" size={24} />
             </button>
             <button className="p-3 text-stone-400 hover:text-amber-700 hover:bg-amber-50 rounded-full transition-all">
               <Icon name="Share2" size={24} />
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};