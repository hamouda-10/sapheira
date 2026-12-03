import { useState } from 'react';
import { Gem } from 'lucide-react';
import type { Product } from '../data/products';

interface ProductVisualProps {
  product: Product;
  className?: string;
}

export function ProductVisual({ product, className = '' }: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#00030e] text-[#3a74ff] p-6 text-center ${className}`}
      >
        <Gem className="w-10 h-10 mb-3 opacity-80" strokeWidth={1.3} />
        <span className="font-ruqaa text-lg text-white/90">{product.nameAr}</span>
      </div>
    );
  }

  if (product.imageType === 'sprite-halo' || product.imageType === 'sprite-oval') {
    const bgPosition = product.imageType === 'sprite-halo' ? '0% 0%' : '100% 0%';
    return (
      <div className={`relative w-full h-full bg-[#00030e] overflow-hidden ${className}`}>
        <div
          role="img"
          aria-label={product.nameAr}
          className="w-full h-full sapheira-card-photo transition-transform duration-500 group-hover:scale-105"
          style={{
            backgroundImage: `url("${product.image}")`,
            backgroundPosition: bgPosition,
            backgroundSize: '200% 200%',
          }}
        />
      </div>
    );
  }

  if (product.imageType === 'bridal-crop') {
    return (
      <div className={`relative w-full h-full bg-[#00030e] overflow-hidden ${className}`}>
        <img
          src={product.image}
          alt={product.nameAr}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-[50%_78%] scale-125 transition-transform duration-500 group-hover:scale-[1.3]"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(closest-side, transparent 62%, rgba(0,3,14,0.75) 100%)',
          }}
        />
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full bg-[#00030e] overflow-hidden ${className}`}>
      <img
        src={product.image}
        alt={product.nameAr}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    </div>
  );
}
