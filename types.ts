export interface BibleResponse {
  title: string;
  summary: string;
  explanation: string[];
  references: string[];
  application: string[];
  disclaimer: string;
  fullReading?: string; // New field for full chapter content
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string | BibleResponse;
  timestamp: number;
  isAudio?: boolean;
}

export enum AppView {
  ONBOARDING = 'ONBOARDING',
  CHAT = 'CHAT',
  SETTINGS = 'SETTINGS',
  LEGAL = 'LEGAL',
  LIVE = 'LIVE'
}

export type TextSize = 'normal' | 'large' | 'extra';
export type VoiceGender = 'male' | 'female';

export interface UserSettings {
  autoSpeak: boolean;
  speechRate: number;
  textSize: TextSize;
  voiceGender: VoiceGender;
}