import { useState, useCallback, useEffect, useRef } from 'react';
import { BibleResponse, VoiceGender } from '../types';

export const useTTS = (rate: number = 1.0, gender: VoiceGender = 'male') => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);

  const synthesisRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const chunksRef = useRef<string[]>([]);
  const currentChunkIndexRef = useRef(0);
  const pauseTimeoutRef = useRef<any>(null);

  // Load voices based on gender preference
  const loadVoices = useCallback(() => {
    if (!window.speechSynthesis) return;
    const voices = window.speechSynthesis.getVoices();
    
    let selectedVoice: SpeechSynthesisVoice | undefined;

    // Filter mainly for Portuguese voices
    const ptVoices = voices.filter(v => v.lang.includes('pt-BR') || v.lang.includes('pt'));

    if (gender === 'male') {
      // Priority 1: Explicit Male Voice in PT-BR
      selectedVoice = ptVoices.find(v => 
        v.name.toLowerCase().includes('male') || 
        v.name.toLowerCase().includes('masculino') || 
        v.name.toLowerCase().includes('daniel')
      );
      // Priority 2: Google Português (Often generic/female, but we will pitch shift it)
      if (!selectedVoice) selectedVoice = ptVoices.find(v => v.name.includes('Google'));
    } else {
      // Priority 1: Explicit Female or Known Good Female Voices
      selectedVoice = ptVoices.find(v => 
        v.name.toLowerCase().includes('female') || 
        v.name.toLowerCase().includes('feminino') || 
        v.name.toLowerCase().includes('luciana') ||
        v.name.toLowerCase().includes('maria')
      );
      // Priority 2: Google Português (Standard is usually female-sounding)
      if (!selectedVoice) selectedVoice = ptVoices.find(v => v.name.includes('Google'));
    }
    
    // Fallback to any PT voice
    if (!selectedVoice) selectedVoice = ptVoices[0];

    if (selectedVoice) {
      setVoice(selectedVoice);
    }
  }, [gender]);

  useEffect(() => {
    if ('speechSynthesis' in window) {
      setSupported(true);
      synthesisRef.current = window.speechSynthesis;
      
      loadVoices();
      
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }

    return () => {
      if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
      if (synthesisRef.current) synthesisRef.current.cancel();
    };
  }, [loadVoices]);

  // Intelligent Chunking for "Pastoral" Reading
  // Splits by commas to allow breathing pauses, and periods for reflection pauses.
  const chunkText = (text: string): string[] => {
    // Regex matches: any sequence of chars that ends with [.,!?;] OR the end of string
    // We explicitly include comma (,) and semicolon (;) to force pauses.
    const result = text.match(/[^.!?։,;]+[.!?։,;]+/g);
    
    if (!result) return [text];
    return result;
  };

  const speakNextChunk = useCallback(() => {
    if (!synthesisRef.current) return;
    
    const chunks = chunksRef.current;
    const index = currentChunkIndexRef.current;

    if (index >= chunks.length) {
      setIsSpeaking(false);
      return;
    }

    const chunk = chunks[index];
    const utterance = new SpeechSynthesisUtterance(chunk);
    utterance.lang = 'pt-BR';
    
    // RATE ADJUSTMENT:
    // Even "Normal" (1.0) should be slightly slow for elderly comprehension.
    // We apply a 0.9 multiplier to whatever the user chose to ensure "Solemnity".
    utterance.rate = Math.max(0.5, Math.min(rate * 0.9, 1.3));
    
    // PITCH ADJUSTMENT:
    if (gender === 'male') {
       // 0.9 provides a deeper, calmer authority without sounding robotic (like 0.5 would)
       utterance.pitch = 0.9;
    } else {
       // 1.0 is standard clarity. High pitch can be hard for elderly ears to hear clearly.
       utterance.pitch = 1.0;
    }

    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = () => {
      currentChunkIndexRef.current += 1;

      // DYNAMIC PAUSE LOGIC
      // Check the last character of the spoken chunk to determine pause length.
      const lastChar = chunk.trim().slice(-1);
      
      let pauseDuration = 0;

      if ([',', ';'].includes(lastChar)) {
        // Breathing pause (Commas)
        pauseDuration = 500; 
      } else if (['.', '!', '?', '։'].includes(lastChar)) {
        // Reflection pause (Sentences) - Very long for elderly comprehension
        pauseDuration = 1200;
      } else {
        // Default small gap
        pauseDuration = 300;
      }

      pauseTimeoutRef.current = setTimeout(() => {
        speakNextChunk();
      }, pauseDuration); 
    };

    utterance.onerror = (e) => {
      console.error("TTS Error", e);
      // Try to continue to next chunk even if one fails
      currentChunkIndexRef.current += 1;
      pauseTimeoutRef.current = setTimeout(() => {
        speakNextChunk();
      }, 500);
    };

    utteranceRef.current = utterance;
    synthesisRef.current.speak(utterance);
  }, [rate, voice, gender]);

  const speak = useCallback((data: BibleResponse) => {
    if (!synthesisRef.current) return;

    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    synthesisRef.current.cancel();
    
    let textToRead = '';

    if (data.fullReading) {
      // Announcement then reading
      textToRead = `Leitura de ${data.title}. ${data.fullReading}`;
    } else {
      // Summary -> Explanation -> Application
      // We add specific pauses in the text construction for better flow
      textToRead = `${data.title}. ${data.summary}. Atenção ao ensinamento: ${data.application.join('. ')}.`;
    }

    chunksRef.current = chunkText(textToRead);
    currentChunkIndexRef.current = 0;
    
    setIsSpeaking(true);
    speakNextChunk();

  }, [speakNextChunk]); // chunkText is static inside component or stable

  const stop = useCallback(() => {
    if (synthesisRef.current) {
      if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
      synthesisRef.current.cancel();
      setIsSpeaking(false);
      chunksRef.current = [];
    }
  }, []);

  return { speak, stop, isSpeaking, supported };
};