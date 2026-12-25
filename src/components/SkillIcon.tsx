import React from 'react';
import {
  BarChart3,
  BookOpen,
  Brain,
  Briefcase,
  Calculator,
  Camera,
  Code2,
  Compass,
  Cpu,
  FileText,
  Film,
  Layers,
  MessageSquare,
  Mic,
  Palette,
  PenTool,
  Sigma,
  Terminal,
  TrendingUp,
} from 'lucide-react';

interface SkillIconProps {
  name: string;
  className?: string;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Code2,
  Terminal,
  Cpu,
  Layers,
  BarChart3,
  Brain,
  Palette,
  Film,
  Camera,
  PenTool,
  Mic,
  MessageSquare,
  TrendingUp,
  FileText,
  Sigma,
  BookOpen,
  Calculator,
  Briefcase,
};

export const SkillIcon: React.FC<SkillIconProps> = ({ name, className = 'w-5 h-5' }) => {
  const Icon = ICON_MAP[name] || Compass;
  return <Icon className={className} aria-hidden="true" />;
};
