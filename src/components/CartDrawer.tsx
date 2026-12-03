import { useState, useEffect } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, ShieldCheck, Tag } from 'lucide-react';
import {
  FREE_SHIPPING_THRESHOLD_EGP,
  INSURED_SHIPPING_FEE_EGP,
  formatEGP,
} from '../data/products';
import type { CartItem } from '../types/cart';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  promoCode: string;
  onApplyPromo: (code: string) => void;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
  onBrowseStore: () => void;
}

export function CartDrawer({
  open,
  items,
  promoCode,
  onApplyPromo,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
  onBrowseStore,
}: CartDrawerProps) {
  const [couponInput, setCouponInput] = useState(promoCode);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  useEffect(() => {
    setCouponInput(promoCode);
  }, [promoCode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce((acc, item) => acc + item.unitPriceEGP * item.quantity, 0);
  const hasVipDiscount = promoCode.trim().toUpperCase() === 'SAPHEIRA10';
  const discount = hasVipDiscount ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = subtotal - discount;
  const shipping =
    items.length === 0
      ? 0
      : afterDiscount >= FREE_SHIPPING_THRESHOLD_EGP
        ? 0
        : INSURED_SHIPPING_FEE_EGP;
  const total = afterDiscount + shipping;

  const handleApplyCoupon = () => {
    const clean = couponInput.trim().toUpperCase();
    if (!clean) {
      onApplyPromo('');
      setCouponMsg(null);
      return;
    }
    if (clean === 'SAPHEIRA10') {
      onApplyPromo(clean);
      setCouponMsg('تم تفعيل خصم عملاء سافيرا المميز (10%)');
    } else {
      setCouponMsg('الكود غير صالح — جرّب كود الترحيب SAPHEIRA10');
    }
  };

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="حقيبة التسوق"
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md bg-[#050b1c] border-r border-white/15 h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#b89b5e]" />
            <h2 className="font-ruqaa font-bold text-2xl text-white m-0">حقيبة التسوق</h2>
            <span className="text-xs text-white/55 tabular-nums">
              ({items.reduce((s, i) => s + i.quantity, 0)} قطعة)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الحقيبة"
            className="w-9 h-9 rounded-full border border-white/15 text-white/80 hover:text-white hover:border-white/40 flex items-center justify-center bg-transparent cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Insured Shipping Notice */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-[#0c1633] border-b border-white/10 text-xs text-white/85 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#b89b5e] shrink-0" />
            {shipping === 0 ? (
              <span>مبارك! طلبك مؤهل للشحن المؤمّن والمجاني لجميع محافظات مصر.</span>
            ) : (
              <span className="tabular-nums">
                أضف {formatEGP(FREE_SHIPPING_THRESHOLD_EGP - afterDiscount)} للحصول على شحن مؤمّن
                ومجاني.
              </span>
            )}
          </div>
        )}

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-white/25 mb-4" strokeWidth={1.2} />
              <p className="font-ruqaa text-2xl text-white mb-2">حقيبتك فارغة حالياً</p>
              <p className="text-sm text-white/55 mb-6 max-w-xs leading-relaxed">
                اكتشف تشكيلة سافيرا من خواتم وقلادات وأساور الياقوت الأزرق الملكي.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseStore();
                }}
                className="font-ruqaa px-6 py-3 rounded-full bg-[#b89b5e] text-white border-0 cursor-pointer hover:brightness-110 transition-all"
              >
                تصفح متجر سافيرا
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 pb-4 border-b border-white/10 last:border-b-0"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden border border-white/10 shrink-0 bg-[#00030e]">
                  <ProductVisual product={item.product} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-ruqaa font-bold text-lg text-white m-0 leading-snug truncate">
                      {item.product.nameAr}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.key)}
                      aria-label={`إزالة ${item.product.nameAr}`}
                      className="text-white/40 hover:text-rose-400 bg-transparent border-0 p-1 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-white/55 mt-1">
                    {item.metalChoice === 'platinum' ? 'بلاتين 950' : 'ذهب أبيض عيار 18'} · المقاس:{' '}
                    {item.size}
                  </p>
                  {item.engraving && (
                    <p className="text-xs text-[#b89b5e] mt-0.5">النقش: «{item.engraving}»</p>
                  )}

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-lg border border-white/15 bg-[#020610]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, -1)}
                        aria-label="تقليل الكمية"
                        className="w-8 h-8 flex items-center justify-center text-white/80 hover:text-white bg-transparent border-0 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm tabular-nums font-medium text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, 1)}
                        aria-label="زيادة الكمية"
                        className="w-8 h-8 flex items-center justify-center text-white/80 hover:text-white bg-transparent border-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="tabular-nums font-bold text-sm text-white">
                      {formatEGP(item.unitPriceEGP * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals & Checkout CTA */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-white/10 bg-[#020610] space-y-4">
            {/* Promo Code */}
            <div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-white/40 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="كود الخصم (مثال: SAPHEIRA10)"
                    className="w-full h-10 pr-9 pl-3 rounded-lg bg-[#080f22] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#3a74ff]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 h-10 rounded-lg border border-white/25 text-xs text-white hover:bg-white/10 bg-transparent cursor-pointer whitespace-nowrap"
                >
                  تطبيق
                </button>
              </div>
              {couponMsg && (
                <p
                  className={`text-xs mt-1.5 ${
                    hasVipDiscount ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {couponMsg}
                </p>
              )}
            </div>

            {/* Breakdown */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-white/70">
                <span>المجموع الفرعي</span>
                <span className="tabular-nums">{formatEGP(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>خصم VIP (SAPHEIRA10)</span>
                  <span className="tabular-nums">− {formatEGP(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-white/70">
                <span>الشحن المؤمّن داخل مصر</span>
                <span className="tabular-nums">
                  {shipping === 0 ? 'مجاني' : formatEGP(shipping)}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-white/10 text-base font-bold text-white">
                <span>الإجمالي النهائي</span>
                <span className="tabular-nums text-xl text-[#b89b5e]">{formatEGP(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="font-ruqaa w-full py-3.5 rounded-full bg-[#b89b5e] hover:brightness-110 text-white text-xl border-0 cursor-pointer transition-all"
            >
              إتمام الطلب والدفع بالجنيه المصري
            </button>
            <p className="text-[11px] text-center text-white/45 m-0">
              يدعم إنستاباي · فودافون كاش · ميزة · فيزا · فاليو · الدفع عند الاستلام
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
