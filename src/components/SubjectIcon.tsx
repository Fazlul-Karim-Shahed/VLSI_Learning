import {
  Binary,
  BookOpen,
  CircuitBoard,
  Code2,
  Cpu,
  Layers,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';

interface SubjectIconProps {
  name: string;
  size?: number;
}

export function SubjectIcon({ name, size = 18 }: SubjectIconProps) {
  switch (name) {
    case 'code-2':
      return <Code2 size={size} strokeWidth={1.75} />;
    case 'cpu':
      return <Cpu size={size} strokeWidth={1.75} />;
    case 'shield-check':
      return <ShieldCheck size={size} strokeWidth={1.75} />;
    case 'circuit-board':
      return <CircuitBoard size={size} strokeWidth={1.75} />;
    case 'binary':
      return <Binary size={size} strokeWidth={1.75} />;
    case 'layers':
      return <Layers size={size} strokeWidth={1.75} />;
    case 'terminal':
      return <Terminal size={size} strokeWidth={1.75} />;
    case 'zap':
      return <Zap size={size} strokeWidth={1.75} />;
    default:
      return <BookOpen size={size} strokeWidth={1.75} />;
  }
}
