import * as Speech from 'expo-speech';

export const speakText = (text: string, rate: number = 0.9) => {
  Speech.stop(); // Interrompe fala anterior
  Speech.speak(text, {
    language: 'pt-BR',
    rate: rate, // 0.8 a 0.9 é ideal para idosos (mais lento e solene)
    pitch: 1.0,
  });
};

export const stopSpeech = () => {
  Speech.stop();
};

export const isSpeaking = async () => {
  return await Speech.isSpeakingAsync();
};