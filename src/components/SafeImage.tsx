import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { getPhotoDataUrl } from '../lib/storage';

interface SafeImageProps {
  photoRef: string;
  alt: string;
  className?: string;
  onClick?: () => void;
}

export function SafeImage({ photoRef, alt, className = '', onClick }: SafeImageProps) {
  const [src, setSrc] = useState<string | null>(() => {
    if (
      photoRef.startsWith('/src/') ||
      photoRef.startsWith('http') ||
      photoRef.startsWith('data:')
    ) {
      return photoRef;
    }
    return null;
  });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    if (
      photoRef.startsWith('/src/') ||
      photoRef.startsWith('http') ||
      photoRef.startsWith('data:')
    ) {
      setSrc(photoRef);
      return;
    }
    getPhotoDataUrl(photoRef).then((resolved) => {
      if (active) {
        setSrc(resolved);
        if (!resolved) setFailed(true);
      }
    });
    return () => {
      active = false;
    };
  }, [photoRef]);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#EFF6FF] to-[#E2E8F0] px-3 text-center text-[#64748B] ${className}`}
      >
        <ImageOff size={20} className="opacity-70" />
        <span className="text-xs font-medium">Photo unavailable</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      onClick={onClick}
      className={className}
    />
  );
}
