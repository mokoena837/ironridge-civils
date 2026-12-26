import {
  Building2,
  Droplets,
  Hammer,
  HardHat,
  Layers,
  Route,
  ShieldCheck,
  Wrench,
} from 'lucide-react';

interface ServiceIconProps {
  name: string;
  className?: string;
}

export function ServiceIcon({ name, className = 'w-5 h-5' }: ServiceIconProps) {
  switch (name) {
    case 'Route':
      return <Route className={className} strokeWidth={1.75} />;
    case 'Layers':
      return <Layers className={className} strokeWidth={1.75} />;
    case 'Droplets':
      return <Droplets className={className} strokeWidth={1.75} />;
    case 'Hammer':
      return <Hammer className={className} strokeWidth={1.75} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} strokeWidth={1.75} />;
    case 'HardHat':
      return <HardHat className={className} strokeWidth={1.75} />;
    case 'Wrench':
      return <Wrench className={className} strokeWidth={1.75} />;
    case 'Building2':
    default:
      return <Building2 className={className} strokeWidth={1.75} />;
  }
}
