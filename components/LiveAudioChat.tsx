import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { Icon } from './Icon';
import { VoiceGender } from '../types';

interface LiveAudioChatProps {
  onClose: () => void;
  gender: VoiceGender;
}

export const LiveAudioChat: React.FC<LiveAudioChatProps> = ({ onClose, gender }) => {
  const [status, setStatus] = useState<'connecting' | 'connected' | 'error' | 'closed'>('connecting');
  const [isMicMuted, setIsMicMuted] = useState(false);
  
  // Audio Context Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const isMountedRef = useRef<boolean>(true);
  
  // Playback Refs
  const nextStartTimeRef = useRef<number>(0);
  const scheduledSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  useEffect(() => {
    isMountedRef.current = true;
    let activeSessionPromise: Promise<any> | null = null;

    const startSession = async () => {
      try {
        if (!process.env.API_KEY) {
            console.error("API Key not found");
            if (isMountedRef.current) setStatus('error');
            return;
        }

        // Initialize Audio Contexts
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });

        // Resume Audio Contexts (Crucial for Mobile/Chrome autoplay policies)
        if (audioContextRef.current.state === 'suspended') {
          await audioContextRef.current.resume();
        }

        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

        const voiceName = gender === 'male' ? 'Kore' : 'Aoede';
        
        const sysInstruction = gender === 'male' 
          ? `PERSONA: Você é o Pastor Virtual da 'Bíblia Responde', sábio e infinitamente bondoso.
             TOM DE VOZ: Sua fala é lenta, aveludada, profunda e transmite paz.
             ESTILO: Use pausas naturais. Seja empático. Use termos como "Meu filho", "Querido irmão".
             REGRA: Se pedirem para ler um trecho, capítulo ou salmo, leia o texto sagrado COMPLETO, versículo por versículo, com reverência.` 
          : `PERSONA: Você é a Conselheira Virtual da 'Bíblia Responde', sábia, doce e acolhedora.
             TOM DE VOZ: Sua fala é suave, gentil e calma. Transmita consolo.
             ESTILO: Fale com o coração.
             REGRA: Se pedirem para ler um trecho, capítulo ou salmo, leia o texto sagrado COMPLETO, versículo por versículo, com reverência.`;

        const sessionPromise = ai.live.connect({
          model: 'gemini-2.5-flash-native-audio-preview-12-2025',
          callbacks: {
            onopen: () => {
              if (isMountedRef.current) setStatus('connected');
              
              if (!inputAudioContextRef.current) return;
              
              const context = inputAudioContextRef.current;
              const source = context.createMediaStreamSource(stream);
              const processor = context.createScriptProcessor(4096, 1, 1);
              const gainNode = context.createGain();
              gainNode.gain.value = 0; // Mute input loopback
              
              processor.onaudioprocess = (e) => {
                if (isMicMuted || !isMountedRef.current) return;
                
                const inputData = e.inputBuffer.getChannelData(0);
                const b64Data = floatTo16BitPCM(inputData);
                
                sessionPromise.then(session => {
                  // Double check mount status before sending to prevent network error on closed socket
                  if (isMountedRef.current) {
                    session.sendRealtimeInput({
                      media: {
                        mimeType: 'audio/pcm;rate=16000',
                        data: b64Data
                      }
                    });
                  }
                }).catch(err => console.warn("Session send error", err));
              };

              source.connect(processor);
              processor.connect(gainNode);
              gainNode.connect(context.destination);
              
              sourceRef.current = source;
              processorRef.current = processor;
              gainNodeRef.current = gainNode;
            },
            onmessage: async (msg: LiveServerMessage) => {
              if (!isMountedRef.current) return;

              const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
              if (audioData && audioContextRef.current) {
                await playAudioChunk(audioData, audioContextRef.current);
              }

              if (msg.serverContent?.interrupted) {
                stopAllScheduledAudio();
              }
            },
            onclose: () => {
              if (isMountedRef.current) setStatus('closed');
            },
            onerror: (err) => {
              console.error("Live API Error", err);
              if (isMountedRef.current) setStatus('error');
            }
          },
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { 
                  voiceName: voiceName 
                }
              }
            },
            systemInstruction: sysInstruction
          }
        });

        activeSessionPromise = sessionPromise;

      } catch (err) {
        console.error("Setup failed", err);
        if (isMountedRef.current) setStatus('error');
      }
    };

    startSession();

    return () => {
      isMountedRef.current = false;

      // 1. Stop Media Stream
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }

      // 2. Disconnect Audio Nodes
      if (processorRef.current && sourceRef.current && gainNodeRef.current) {
        try {
          sourceRef.current.disconnect();
          processorRef.current.disconnect();
          gainNodeRef.current.disconnect();
        } catch(e) {}
      }

      // 3. Close Audio Contexts
      if (audioContextRef.current) audioContextRef.current.close().catch(() => {});
      if (inputAudioContextRef.current) inputAudioContextRef.current.close().catch(() => {});

      // 4. Close Session
      if (activeSessionPromise) {
        activeSessionPromise.then(session => {
            session.close();
        }).catch(() => {});
      }
    };
  }, [gender]); 

  const stopAllScheduledAudio = () => {
    scheduledSourcesRef.current.forEach(source => {
      try { source.stop(); } catch (e) {}
    });
    scheduledSourcesRef.current = [];
    if (audioContextRef.current) {
      nextStartTimeRef.current = audioContextRef.current.currentTime;
    }
  };

  const playAudioChunk = async (base64String: string, context: AudioContext) => {
    try {
      const binaryString = atob(base64String);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      const int16Data = new Int16Array(bytes.buffer);
      const float32Data = new Float32Array(int16Data.length);
      for (let i = 0; i < int16Data.length; i++) {
        float32Data[i] = int16Data[i] / 32768.0;
      }

      const buffer = context.createBuffer(1, float32Data.length, 24000);
      buffer.getChannelData(0).set(float32Data);

      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);

      const currentTime = context.currentTime;
      const startTime = Math.max(currentTime, nextStartTimeRef.current);
      
      source.start(startTime);
      nextStartTimeRef.current = startTime + buffer.duration;
      
      scheduledSourcesRef.current.push(source);
      
      source.onended = () => {
        const index = scheduledSourcesRef.current.indexOf(source);
        if (index > -1) {
          scheduledSourcesRef.current.splice(index, 1);
        }
      };
    } catch (e) {
      console.error("Audio decoding error", e);
    }
  };

  const floatTo16BitPCM = (float32Array: Float32Array): string => {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      let s = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    
    let binary = '';
    const bytes = new Uint8Array(int16Array.buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  return (
    <div className="fixed inset-0 bg-amber-950 z-50 flex flex-col items-center justify-center text-white">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Background Blob - Pure Gold/Amber */}
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500 rounded-full opacity-20 blur-3xl transition-transform duration-1000 ${status === 'connected' ? 'scale-125 animate-pulse' : 'scale-50'}`}></div>
      </div>

      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10">
        <button onClick={onClose} className="bg-white/10 p-3 rounded-full hover:bg-white/20 transition-colors">
          <Icon name="ArrowLeft" size={24} className="text-amber-200" />
        </button>
        <span className="font-serif font-bold text-lg tracking-wider text-amber-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
           A BÍBLIA RESPONDE
        </span>
        <div className="w-12"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8">
        {/* Main Circle - Intense Gold/Amber */}
        <div className={`w-40 h-40 rounded-full flex items-center justify-center border-4 transition-all duration-700
          ${status === 'connected' 
             ? 'border-amber-400 shadow-[0_0_60px_rgba(251,191,36,0.5)] bg-amber-900/30' 
             : 'border-stone-500'}
          ${status === 'error' ? 'border-red-500' : ''}
        `}>
           {status === 'connecting' && <div className="animate-spin w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full"></div>}
           {/* Mic Icon - Gold with glow */}
           {status === 'connected' && <Icon name="Mic" size={60} className="text-amber-300 animate-pulse drop-shadow-[0_0_15px_rgba(251,191,36,0.8)]" />}
           {status === 'error' && <Icon name="ShieldAlert" size={60} className="text-red-400" />}
        </div>

        <div className="text-center space-y-2 max-w-xs">
          <h2 className="text-2xl font-serif font-bold text-amber-50">
            {status === 'connecting' && "Conectando..."}
            {status === 'connected' && "Estou ouvindo"}
            {status === 'error' && "Erro na conexão"}
            {status === 'closed' && "Conversa Encerrada"}
          </h2>
          <p className="text-amber-200/80 text-sm">
            {status === 'connected' ? "Pode falar naturalmente." : "Aguarde um momento."}
          </p>
        </div>
      </div>

      <div className="absolute bottom-10 flex items-center gap-6 z-10">
        <button 
          onClick={() => setIsMicMuted(!isMicMuted)}
          className={`p-5 rounded-full transition-all ${isMicMuted ? 'bg-red-500 text-white shadow-lg' : 'bg-white/10 text-white hover:bg-white/20'}`}
        >
          <Icon name={isMicMuted ? "VolumeX" : "Mic"} size={28} />
        </button>
        
        <button 
          onClick={onClose}
          className="bg-red-600 text-white px-8 py-4 rounded-full font-bold shadow-lg hover:bg-red-700 transition-transform hover:scale-105 flex items-center gap-2 border border-red-500"
        >
          <Icon name="VolumeX" size={20} /> Encerrar
        </button>
      </div>
    </div>
  );
};