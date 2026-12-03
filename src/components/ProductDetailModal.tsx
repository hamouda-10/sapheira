import { useState, useEffect } from 'react';
import { X, ShieldCheck, Check, Sparkles } from 'lucide-react';
import { formatEGP, type Product } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (options: {
    product: Product;
    size: string;
    metalChoice: 'platinum' | 'white-gold';
    engraving: string;
    unitPriceEGP: number;
    openCheckout: boolean;
  }) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState('');
  const [metalChoice, setMetalChoice] = useState<'platinum' | 'white-gold'>('platinum');
  const [engraving, setEngraving] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[Math.min(2, product.sizes.length - 1)] || product.sizes[0]);
      setMetalChoice('platinum');
      setEngraving('');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  // White gold 18k is slightly lower than pure platinum 950
  const unitPriceEGP =
    metalChoice === 'platinum' ? product.priceEGP : Math.round(product.priceEGP * 0.92);
  const monthly12 = Math.round(unitPriceEGP / 12);

  const sizeLabel =
    product.sizeType === 'ring'
      ? 'مقاس الخاتم (المقياس الأوروبي / المصري)'
      : product.sizeType === 'chain'
        ? 'طول السلسال'
        : product.sizeType === 'bracelet'
          ? 'مقاس السوار'
          : 'المقاس';

  const handleSubmit = (openCheckout: boolean) => {
    onAddToCart({
      product,
      size: selectedSize,
      metalChoice,
      engraving: engraving.trim(),
      unitPriceEGP,
      openCheckout,
    });
    onClose();
  };

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label={product.nameAr}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-[#050b1c] border border-white/15 rounded-2xl overflow-hidden shadow-2xl my-auto max-h-[92vh] flex flex-col lg:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute top-4 left-4 z-10 w-10 h-10 rounded-full bg-[#020610]/80 border border-white/20 text-white hover:bg-white hover:text-[#020610] transition-colors flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Gallery Column */}
        <div className="lg:w-1/2 bg-[#00030e] flex flex-col justify-between border-b lg:border-b-0 lg:border-l border-white/10">
          <div className="aspect-square w-full max-h-[420px] lg:max-h-none">
            <ProductVisual product={product} />
          </div>
          <div className="px-6 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-white/60">
            <span>رمز القطعة: {product.sku}</span>
            <span className="flex items-center gap-1.5 text-[#b89b5e]">
              <ShieldCheck className="w-4 h-4" />
              <span>{product.certification}</span>
            </span>
          </div>
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:w-1/2 p-6 sm:p-8 overflow-y-auto flex flex-col">
          <div className="flex items-center gap-2 text-xs text-white/55 mb-2">
            <span>{product.categoryLabelAr}</span>
            <span aria-hidden="true">·</span>
            <span>{product.carat}</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400">متوفر للتسليم الفوري</span>
          </div>

          <h2 className="font-ruqaa font-bold text-3xl sm:text-4xl text-white m-0 leading-snug">
            {product.nameAr}
          </h2>
          <p className="mt-2 text-sm text-white/70 leading-relaxed">{product.descriptionAr}</p>

          {/* Price Block */}
          <div className="mt-5 pb-5 border-b border-white/10">
            <div className="flex items-baseline gap-3">
              <span className="tabular-nums text-3xl font-bold text-white">
                {formatEGP(unitPriceEGP)}
              </span>
              <span className="text-xs text-white/55">شامل الضريبة وختم الدمغة المصرية</span>
            </div>
            <p className="mt-1.5 text-xs text-[#b89b5e] tabular-nums flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                تقسيط 0% فوائد: {formatEGP(monthly12)} شهرياً لمدة 12 شهراً عبر فاليو أو البنوك المصرية
              </span>
            </p>
          </div>

          {/* Metal Selector */}
          <div className="mt-5">
            <label className="block text-xs font-medium text-white/75 mb-2.5">
              اختيار المعدن النفيس
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMetalChoice('platinum')}
                className={`p-3 rounded-xl border text-right transition-colors cursor-pointer ${
                  metalChoice === 'platinum'
                    ? 'border-[#3a74ff] bg-[#1e3a8a]/25 text-white'
                    : 'border-white/15 bg-white/[0.02] text-white/75 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between text-sm font-medium">
                  <span>بلاتين نقي 950</span>
                  {metalChoice === 'platinum' && <Check className="w-4 h-4 text-[#89a9ff]" />}
                </div>
                <div className="text-xs text-white/55 mt-0.5 tabular-nums">
                  {formatEGP(product.priceEGP)}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMetalChoice('white-gold')}
                className={`p-3 rounded-xl border text-right transition-colors cursor-pointer ${
                  metalChoice === 'white-gold'
                    ? 'border-[#3a74ff] bg-[#1e3a8a]/25 text-white'
                    : 'border-white/15 bg-white/[0.02] text-white/75 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between text-sm font-medium">
                  <span>ذهب أبيض عيار 18</span>
                  {metalChoice === 'white-gold' && <Check className="w-4 h-4 text-[#89a9ff]" />}
                </div>
                <div className="text-xs text-white/55 mt-0.5 tabular-nums">
                  {formatEGP(Math.round(product.priceEGP * 0.92))}
                </div>
              </button>
            </div>
          </div>

          {/* Size Selector */}
          <div className="mt-5">
            <label className="block text-xs font-medium text-white/75 mb-2.5">{sizeLabel}</label>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[52px] px-3.5 py-2 rounded-lg border text-sm tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-[#020610] border-white font-bold'
                        : 'bg-transparent text-white/80 border-white/20 hover:border-white/50'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Complimentary Engraving */}
          {product.sizeType === 'ring' && (
            <div className="mt-5">
              <label
                htmlFor="engraving-input"
                className="block text-xs font-medium text-white/75 mb-2"
              >
                نقش داخلي مجاني (اختياري — حتى 18 حرفاً)
              </label>
              <input
                id="engraving-input"
                type="text"
                maxLength={18}
                value={engraving}
                onChange={(e) => setEngraving(e.target.value)}
                placeholder="مثال: للأبد · 2026"
                className="w-full h-11 px-3.5 rounded-lg bg-[#020610] border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#3a74ff]"
              />
            </div>
          )}

          {/* Specs Summary */}
          <dl className="mt-5 pt-4 border-t border-white/10 grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-white/45">مصدر الياقوت</dt>
              <dd className="text-white/90 m-0 mt-0.5">{product.origin}</dd>
            </div>
            <div>
              <dt className="text-white/45">درجة النقاء</dt>
              <dd className="text-white/90 m-0 mt-0.5">{product.clarity}</dd>
            </div>
          </dl>

          {/* Primary Actions */}
          <div className="mt-6 pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              className="font-ruqaa py-3.5 px-5 rounded-full border border-white/40 text-white hover:bg-white hover:text-[#020610] transition-colors text-lg cursor-pointer"
            >
              أضف إلى الحقيبة
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(true)}
              className="font-ruqaa py-3.5 px-5 rounded-full bg-[#b89b5e] hover:brightness-110 text-white border-0 transition-all text-lg cursor-pointer"
            >
              شراء فوري بالجنيه المصري
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
