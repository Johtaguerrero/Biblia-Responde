import React from 'react';
import { 
  Mic, 
  Send, 
  BookOpen, 
  Settings, 
  Volume2, 
  VolumeX, 
  Share2, 
  ArrowLeft, 
  Menu,
  Heart,
  Info,
  ShieldAlert
} from 'lucide-react';

export const Icons = {
  Mic,
  Send,
  BookOpen,
  Settings,
  Volume2,
  VolumeX,
  Share2,
  ArrowLeft,
  Menu,
  Heart,
  Info,
  ShieldAlert
};

interface IconProps {
  name: keyof typeof Icons;
  size?: number;
  className?: string;
  onClick?: () => void;
}

export const Icon: React.FC<IconProps> = ({ name, size = 24, className = "", onClick }) => {
  const IconComponent = Icons[name];
  return <IconComponent size={size} className={className} onClick={onClick} />;
};