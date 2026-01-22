import React, { useState, useEffect, useRef } from 'react';
import { Icon } from './Icon';

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  isProcessing: boolean;
}

export const VoiceInput: React.FC<VoiceInputProps> = ({ onTranscript, isProcessing }) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Speech Recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'pt-BR';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        onTranscript(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [onTranscript]);

  const toggleListening = () => {
    if (isProcessing) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsListening(true);
        } catch (e) {
          console.error("Mic start error", e);
        }
      } else {
        alert("Seu dispositivo não suporta reconhecimento de voz.");
      }
    }
  };

  return (
    <div className="flex flex-col items-center">
      <button
        onClick={toggleListening}
        disabled={isProcessing}
        aria-label={isListening ? "Parar de ouvir" : "Falar pergunta"}
        className={`p-6 rounded-full transition-all duration-500 shadow-xl border-4 
          ${isListening 
            ? 'bg-red-600 border-red-200 text-white animate-pulse scale-110' 
            : 'bg-amber-500 border-amber-200 text-amber-950 hover:bg-amber-400 hover:scale-105'
          }
          ${isProcessing ? 'opacity-50 cursor-not-allowed bg-stone-400 border-stone-300' : ''}
        `}
      >
        <Icon name="Mic" size={40} />
      </button>
      <span className="text-xs font-bold text-stone-500 mt-2 uppercase tracking-widest">
        {isListening ? "Ouvindo..." : "Falar"}
      </span>
    </div>
  );
};