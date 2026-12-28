import React, { useState } from 'react';
import { Footprints } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  className = '',
  objectPosition = 'object-center',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFEFF1] text-zinc-500 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Footprints className="h-8 w-8 stroke-[1.25] text-zinc-400" />
        <span className="mt-2 px-4 text-center text-xs font-medium text-zinc-500">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${objectPosition} ${className}`}
    />
  );
};
