import { useState } from 'react';
import { HardHat } from 'lucide-react';

interface SafeImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  aspectClassName?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  aspectClassName,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#1C1E21] text-white/80 p-6 text-center ${aspectClassName ?? 'w-full h-full'}`}
        role="img"
        aria-label={alt}
      >
        <HardHat className="w-8 h-8 text-[#EA580C] mb-3" strokeWidth={1.5} />
        <span className="text-sm font-medium tracking-tight max-w-xs">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
