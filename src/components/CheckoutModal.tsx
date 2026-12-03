import { useState, useEffect } from 'react';
import {
  X,
  Check,
  Copy,
  ShieldCheck,
  CreditCard,
  Smartphone,
  Building2,
  CalendarClock,
  Banknote,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import {
  EGYPT_GOVERNORATES,
  EGYPT_PAYMENT_METHODS,
  FREE_SHIPPING_THRESHOLD_EGP,
  INSURED_SHIPPING_FEE_EGP,
  formatEGP,
  type PaymentMethodId,
} from '../data/products';
import type { CartItem, ConfirmedOrder } from '../types/cart';

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  promoCode: string;
  onClose: () => void;
  onOrderConfirmed: (order: ConfirmedOrder) => void;
}

const EWALLET_PROVIDERS = ['فودافون كاش', 'أورنج كاش', 'اتصالات كاش', 'WE Pay'];
const INSTALLMENT_PROVIDERS = ['فاليو (valU)', 'سهولة (Souhoola)', 'أمان (Aman)', 'تقسيط بنكي (NBE / CIB / QNB)'];
const INSTALLMENT_MONTHS = [
  { months: 6, rate: 0, label: '6 أشهر · 0% فوائد' },
  { months: 12, rate: 0, label: '12 شهراً · 0% فوائد' },
  { months: 18, rate: 0.08, label: '18 شهراً · ميسّر' },
  { months: 24, rate: 0.12, label: '24 شهراً · ميسّر' },
];

export function CheckoutModal({
  open,
  items,
  promoCode,
  onClose,
  onOrderConfirmed,
}: CheckoutModalProps) {
  const [step, setStep] = useState<'shipping' | 'payment' | 'receipt'>('shipping');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorate, setGovernorate] = useState(EGYPT_GOVERNORATES[0]);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('instapay');
  const [instapayRef, setInstapayRef] = useState('');
  const [walletProvider, setWalletProvider] = useState(EWALLET_PROVIDERS[0]);
  const [walletPhone, setWalletPhone] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [installmentProvider, setInstallmentProvider] = useState(INSTALLMENT_PROVIDERS[0]);
  const [installmentMonths, setInstallmentMonths] = useState(12);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  useEffect(() => {
    if (open) {
      setStep('shipping');
      setFormError(null);
      setConfirmedOrder(null);
    }
  }, [open]);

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
  const discount =
    promoCode.trim().toUpperCase() === 'SAPHEIRA10' ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = subtotal - discount;
  const shipping =
    items.length === 0
      ? 0
      : afterDiscount >= FREE_SHIPPING_THRESHOLD_EGP
        ? 0
        : INSURED_SHIPPING_FEE_EGP;
  const total = afterDiscount + shipping;

  const selectedPlan =
    INSTALLMENT_MONTHS.find((p) => p.months === installmentMonths) || INSTALLMENT_MONTHS[1];
  const monthlyPayment = Math.round((total * (1 + selectedPlan.rate)) / selectedPlan.months);

  const handleCopy = (value: string, key: string) => {
    navigator.clipboard?.writeText(value).catch(() => undefined);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleNextToPayment = () => {
    const cleanPhone = phone.replace(/\s|-/g, '');
    if (customerName.trim().length < 3) {
      setFormError('يرجى إدخال الاسم الكامل للمستلم.');
      return;
    }
    if (!/^01[0125][0-9]{8}$/.test(cleanPhone)) {
      setFormError('يرجى إدخال رقم هاتف مصري صحيح مكوّن من 11 رقماً (يبدأ بـ 010 أو 011 أو 012 أو 015).');
      return;
    }
    if (address.trim().length < 8) {
      setFormError('يرجى إدخال العنوان التفصيلي لتسليم الشحنة المؤمّنة.');
      return;
    }
    setFormError(null);
    if (!walletPhone) setWalletPhone(cleanPhone);
    setStep('payment');
  };

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  const detectCardNetwork = (num: string) => {
    const d = num.replace(/\D/g, '');
    if (d.startsWith('5078')) return 'ميزة (Meeza)';
    if (d.startsWith('4')) return 'Visa';
    if (d.startsWith('5') || d.startsWith('2')) return 'MasterCard';
    return 'بطاقة بنكية مصرية';
  };

  const handleConfirmOrder = () => {
    let paymentSummaryAr = '';

    if (paymentMethod === 'instapay') {
      if (instapayRef.trim().length < 4) {
        setFormError('يرجى إدخال آخر 4 أرقام من رقم مرجع تحويل إنستاباي أو حسابك على إنستاباي.');
        return;
      }
      paymentSummaryAr = `إنستاباي (InstaPay) — مرجع: ${instapayRef.trim()}`;
    } else if (paymentMethod === 'ewallet') {
      const cleanWallet = walletPhone.replace(/\s|-/g, '');
      if (!/^01[0125][0-9]{8}$/.test(cleanWallet)) {
        setFormError('يرجى إدخال رقم محفظة إلكترونية مصري صحيح.');
        return;
      }
      paymentSummaryAr = `${walletProvider} — محفظة ${cleanWallet}`;
    } else if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16 || cardExpiry.length < 5 || cardCvv.length < 3 || !cardHolder.trim()) {
        setFormError('يرجى استكمال بيانات البطاقة البنكية بشكل صحيح.');
        return;
      }
      paymentSummaryAr = `${detectCardNetwork(cardNumber)} تنتهي بـ ${digits.slice(-4)}`;
    } else if (paymentMethod === 'installments') {
      paymentSummaryAr = `${installmentProvider} — ${selectedPlan.months} شهراً (${formatEGP(monthlyPayment)} / شهر)`;
    } else {
      paymentSummaryAr = 'الدفع عند الاستلام والمعاينة مع مندوب الشحن المؤمّن';
    }

    setFormError(null);
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const certNum = Math.floor(100000 + Math.random() * 900000);
    const order: ConfirmedOrder = {
      orderNumber: `SPH-2026-${randNum}`,
      certificateSerial: `GIA-EG-${certNum}`,
      createdAt: new Date().toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      customerName: customerName.trim(),
      phone: phone.trim(),
      governorate,
      address: address.trim(),
      paymentMethod,
      paymentSummaryAr,
      items: [...items],
      subtotalEGP: subtotal,
      discountEGP: discount,
      shippingEGP: shipping,
      totalEGP: total,
    };

    setConfirmedOrder(order);
    setStep('receipt');
    onOrderConfirmed(order);
  };

  const renderMethodIcon = (id: PaymentMethodId) => {
    switch (id) {
      case 'instapay':
        return <Building2 className="w-5 h-5" />;
      case 'ewallet':
        return <Smartphone className="w-5 h-5" />;
      case 'card':
        return <CreditCard className="w-5 h-5" />;
      case 'installments':
        return <CalendarClock className="w-5 h-5" />;
      case 'cod':
        return <Banknote className="w-5 h-5" />;
    }
  };

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="إتمام الطلب والدفع بالجنيه المصري"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#050b1c] border border-white/15 rounded-2xl overflow-hidden shadow-2xl my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between bg-[#020610]">
          <div>
            <h2 className="font-ruqaa font-bold text-2xl sm:text-3xl text-white m-0">
              {step === 'receipt' ? 'تم تأكيد طلبك بنجاح' : 'إتمام الطلب والدفع بالجنيه المصري'}
            </h2>
            {step !== 'receipt' && (
              <div className="flex items-center gap-3 text-xs text-white/55 mt-1">
                <span className={step === 'shipping' ? 'text-[#b89b5e] font-bold' : ''}>
                  1. بيانات التوصيل في مصر
                </span>
                <span aria-hidden="true">/</span>
                <span className={step === 'payment' ? 'text-[#b89b5e] font-bold' : ''}>
                  2. طريقة الدفع المحلية
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-full border border-white/15 text-white/80 hover:text-white flex items-center justify-center bg-transparent cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8">
          {step === 'receipt' && confirmedOrder ? (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="text-center pb-6 border-b border-white/10">
                <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-400 flex items-center justify-center mx-auto mb-4">
                  <Check className="w-7 h-7" />
                </div>
                <p className="text-xs text-[#b89b5e] mb-1">
                  رقم الطلب #{confirmedOrder.orderNumber} · شهادة الأصالة {confirmedOrder.certificateSerial}
                </p>
                <h3 className="font-ruqaa font-bold text-3xl text-white m-0">
                  شكراً لاختيارك دار سافيرا، {confirmedOrder.customerName}
                </h3>
                <p className="text-sm text-white/65 mt-2">
                  جاري تجهيز قطعتك في صندوق المخمل الكحلي المعتمد وإرسالها عبر الشحن المؤمّن خلال
                  2–3 أيام عمل إلى {confirmedOrder.governorate}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#020610] border border-white/10 rounded-xl p-5">
                <div>
                  <div className="text-xs text-white/45 mb-1">بيانات المستلم والعنوان</div>
                  <div className="text-white font-medium">{confirmedOrder.customerName}</div>
                  <div className="text-white/75 tabular-nums">{confirmedOrder.phone}</div>
                  <div className="text-white/75 mt-1">
                    {confirmedOrder.governorate} — {confirmedOrder.address}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-white/45 mb-1">طريقة السداد المعتمدة</div>
                  <div className="text-white font-medium">{confirmedOrder.paymentSummaryAr}</div>
                  <div className="text-xs text-emerald-400 mt-2 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>تغطية تأمينية كاملة حتى لحظة الاستلام</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#020610] border border-white/10 rounded-xl p-5 space-y-3 text-sm">
                <div className="font-ruqaa text-lg text-white border-b border-white/10 pb-2">
                  ملخص القطع ({confirmedOrder.items.reduce((s, i) => s + i.quantity, 0)})
                </div>
                {confirmedOrder.items.map((item) => (
                  <div key={item.key} className="flex justify-between gap-4">
                    <div>
                      <span className="text-white">{item.product.nameAr}</span>
                      <span className="text-white/50 text-xs mr-2">
                        × {item.quantity} ({item.size})
                      </span>
                    </div>
                    <span className="tabular-nums text-white font-medium shrink-0">
                      {formatEGP(item.unitPriceEGP * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="pt-3 border-t border-white/10 flex justify-between items-baseline font-bold text-base">
                  <span className="text-white">الإجمالي المدفوع / المستحق</span>
                  <span className="tabular-nums text-xl text-[#b89b5e]">
                    {formatEGP(confirmedOrder.totalEGP)}
                  </span>
                </div>
              </div>

              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="font-ruqaa px-10 py-3 rounded-full bg-[#b89b5e] text-white text-lg border-0 cursor-pointer hover:brightness-110 transition-all"
                >
                  متابعة التصفح
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left/Main Form Column */}
              <div className="lg:col-span-7 space-y-5">
                {formError && (
                  <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs leading-relaxed">
                    {formError}
                  </div>
                )}

                {step === 'shipping' ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-white mb-2">
                      <MapPin className="w-4 h-4 text-[#b89b5e]" />
                      <h3 className="font-ruqaa text-2xl m-0">عنوان التوصيل المؤمّن داخل مصر</h3>
                    </div>

                    <div>
                      <label htmlFor="chk-name" className="block text-xs text-white/70 mb-1.5">
                        الاسم الكامل
                      </label>
                      <input
                        id="chk-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="مثال: سارة محمود الشريف"
                        className="w-full h-11 px-3.5 rounded-lg bg-[#020610] border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#3a74ff]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="chk-phone" className="block text-xs text-white/70 mb-1.5">
                          رقم الهاتف المصري (للتأكيد قبل التسليم)
                        </label>
                        <input
                          id="chk-phone"
                          type="tel"
                          dir="ltr"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="01012345678"
                          className="w-full h-11 px-3.5 rounded-lg bg-[#020610] border border-white/15 text-sm text-white text-right tabular-nums placeholder:text-white/35 focus:outline-none focus:border-[#3a74ff]"
                        />
                      </div>

                      <div>
                        <label htmlFor="chk-gov" className="block text-xs text-white/70 mb-1.5">
                          المحافظة / المنطقة
                        </label>
                        <select
                          id="chk-gov"
                          value={governorate}
                          onChange={(e) => setGovernorate(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-lg bg-[#020610] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3a74ff]"
                        >
                          {EGYPT_GOVERNORATES.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="chk-addr" className="block text-xs text-white/70 mb-1.5">
                        العنوان التفصيلي (الشارع، رقم العمارة، الشقة / الفيلا)
                      </label>
                      <textarea
                        id="chk-addr"
                        rows={3}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="مثال: 14 شارع البرازيل، الزمالك، الدور الثالث"
                        className="w-full p-3.5 rounded-lg bg-[#020610] border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#3a74ff] resize-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="chk-notes" className="block text-xs text-white/70 mb-1.5">
                        ملاحظات تغليف الهدايا أو موعد الاستلام المفضل (اختياري)
                      </label>
                      <input
                        id="chk-notes"
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="مثال: بطاقة إهداء خاصة · التسليم بعد الساعة 5 مساءً"
                        className="w-full h-11 px-3.5 rounded-lg bg-[#020610] border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#3a74ff]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleNextToPayment}
                      className="font-ruqaa w-full py-3.5 mt-2 rounded-full bg-[#b89b5e] hover:brightness-110 text-white text-xl border-0 cursor-pointer transition-all"
                    >
                      المتابعة لاختيار طريقة الدفع
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-ruqaa text-2xl text-white m-0">
                        اختر وسيلة الدفع بالجنيه المصري
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setFormError(null);
                          setStep('shipping');
                        }}
                        className="text-xs text-white/65 hover:text-white flex items-center gap-1 bg-transparent border-0 p-0 cursor-pointer"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                        <span>تعديل العنوان</span>
                      </button>
                    </div>

                    {/* 5 Local Payment Method Cards */}
                    <div className="space-y-2.5">
                      {EGYPT_PAYMENT_METHODS.map((method) => {
                        const selected = paymentMethod === method.id;
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => {
                              setPaymentMethod(method.id);
                              setFormError(null);
                            }}
                            className={`w-full text-right p-4 rounded-xl border transition-colors cursor-pointer flex items-start gap-3.5 ${
                              selected
                                ? 'border-[#3a74ff] bg-[#1e3a8a]/20 text-white'
                                : 'border-white/12 bg-[#020610] text-white/75 hover:border-white/30'
                            }`}
                          >
                            <div
                              className={`mt-0.5 ${
                                selected ? 'text-[#89a9ff]' : 'text-white/50'
                              }`}
                            >
                              {renderMethodIcon(method.id)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold text-sm text-white">
                                  {method.titleAr}
                                </span>
                                <span className="text-[11px] text-[#b89b5e]">
                                  {method.badgeText}
                                </span>
                              </div>
                              <p className="text-xs text-white/55 mt-1 m-0">{method.subtitleAr}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Active Payment Method Form Panel */}
                    <div className="p-5 rounded-xl bg-[#020610] border border-white/12 space-y-4">
                      {paymentMethod === 'instapay' && (
                        <>
                          <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#0b1530] border border-[#3a74ff]/30">
                            <div>
                              <div className="text-[11px] text-white/55">
                                عنوان الدفع الفوري لدار سافيرا (IPA)
                              </div>
                              <div
                                dir="ltr"
                                className="font-mono text-sm font-bold text-white mt-0.5 text-right"
                              >
                                sapheira.egypt@instapay
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopy('sapheira.egypt@instapay', 'ipa')}
                              className="px-3 py-1.5 rounded-lg border border-white/20 text-xs text-white hover:bg-white/10 bg-transparent cursor-pointer flex items-center gap-1.5"
                            >
                              {copiedField === 'ipa' ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>تم النسخ</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>نسخ</span>
                                </>
                              )}
                            </button>
                          </div>
                          <div>
                            <label
                              htmlFor="instapay-ref"
                              className="block text-xs text-white/75 mb-1.5"
                            >
                              حساب إنستاباي المُحوِّل منه أو رقم مرجع التحويل
                            </label>
                            <input
                              id="instapay-ref"
                              type="text"
                              value={instapayRef}
                              onChange={(e) => setInstapayRef(e.target.value)}
                              placeholder="مثال: sara@instapay أو رقم مرجع 849201"
                              className="w-full h-11 px-3.5 rounded-lg bg-[#050b1c] border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#3a74ff]"
                            />
                          </div>
                        </>
                      )}

                      {paymentMethod === 'ewallet' && (
                        <>
                          <div>
                            <label className="block text-xs text-white/75 mb-2">
                              اختر مزود المحفظة الإلكترونية
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              {EWALLET_PROVIDERS.map((prov) => (
                                <button
                                  key={prov}
                                  type="button"
                                  onClick={() => setWalletProvider(prov)}
                                  className={`py-2 px-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                                    walletProvider === prov
                                      ? 'border-[#3a74ff] bg-[#1e3a8a]/30 text-white font-bold'
                                      : 'border-white/15 bg-transparent text-white/70 hover:border-white/35'
                                  }`}
                                >
                                  {prov}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#0b1530] border border-[#3a74ff]/30">
                            <div>
                              <div className="text-[11px] text-white/55">
                                رقم محفظة التحصيل الرسمية لدار سافيرا
                              </div>
                              <div
                                dir="ltr"
                                className="tabular-nums text-sm font-bold text-white mt-0.5 text-right"
                              >
                                010 9842 1100
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopy('01098421100', 'wallet')}
                              className="px-3 py-1.5 rounded-lg border border-white/20 text-xs text-white hover:bg-white/10 bg-transparent cursor-pointer flex items-center gap-1.5"
                            >
                              {copiedField === 'wallet' ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>تم النسخ</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>نسخ الرقم</span>
                                </>
                              )}
                            </button>
                          </div>
                          <div>
                            <label
                              htmlFor="wallet-phone"
                              className="block text-xs text-white/75 mb-1.5"
                            >
                              رقم المحفظة الإلكترونية الخاص بك
                            </label>
                            <input
                              id="wallet-phone"
                              type="tel"
                              dir="ltr"
                              value={walletPhone}
                              onChange={(e) => setWalletPhone(e.target.value)}
                              placeholder="010xxxxxxxx"
                              className="w-full h-11 px-3.5 rounded-lg bg-[#050b1c] border border-white/15 text-sm text-white text-right tabular-nums placeholder:text-white/35 focus:outline-none focus:border-[#3a74ff]"
                            />
                          </div>
                        </>
                      )}

                      {paymentMethod === 'card' && (
                        <div className="space-y-3.5">
                          <div className="flex items-center justify-between text-xs text-white/65">
                            <span>الشبكة المكتشفة: {detectCardNetwork(cardNumber)}</span>
                            <span>دفع بعملة الجنيه المصري (EGP)</span>
                          </div>
                          <div>
                            <label
                              htmlFor="card-holder"
                              className="block text-xs text-white/75 mb-1"
                            >
                              الاسم على البطاقة
                            </label>
                            <input
                              id="card-holder"
                              type="text"
                              value={cardHolder}
                              onChange={(e) => setCardHolder(e.target.value)}
                              placeholder="SARA MAHMOUD"
                              className="w-full h-11 px-3.5 rounded-lg bg-[#050b1c] border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#3a74ff]"
                            />
                          </div>
                          <div>
                            <label htmlFor="card-num" className="block text-xs text-white/75 mb-1">
                              رقم البطاقة (ميزة / Visa / MasterCard)
                            </label>
                            <input
                              id="card-num"
                              type="text"
                              dir="ltr"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                              placeholder="5078 1234 5678 9012"
                              className="w-full h-11 px-3.5 rounded-lg bg-[#050b1c] border border-white/15 text-sm text-white text-right tabular-nums placeholder:text-white/35 focus:outline-none focus:border-[#3a74ff]"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label
                                htmlFor="card-exp"
                                className="block text-xs text-white/75 mb-1"
                              >
                                تاريخ الانتهاء (MM/YY)
                              </label>
                              <input
                                id="card-exp"
                                type="text"
                                dir="ltr"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                                placeholder="09/29"
                                className="w-full h-11 px-3.5 rounded-lg bg-[#050b1c] border border-white/15 text-sm text-white text-right tabular-nums placeholder:text-white/35 focus:outline-none focus:border-[#3a74ff]"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="card-cvv"
                                className="block text-xs text-white/75 mb-1"
                              >
                                رمز الأمان (CVV)
                              </label>
                              <input
                                id="card-cvv"
                                type="password"
                                maxLength={4}
                                dir="ltr"
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                                placeholder="•••"
                                className="w-full h-11 px-3.5 rounded-lg bg-[#050b1c] border border-white/15 text-sm text-white text-right tabular-nums placeholder:text-white/35 focus:outline-none focus:border-[#3a74ff]"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {paymentMethod === 'installments' && (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs text-white/75 mb-2">
                              شريك التقسيط المعتمد في مصر
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {INSTALLMENT_PROVIDERS.map((prov) => (
                                <button
                                  key={prov}
                                  type="button"
                                  onClick={() => setInstallmentProvider(prov)}
                                  className={`py-2.5 px-3 rounded-lg border text-xs text-right cursor-pointer transition-colors ${
                                    installmentProvider === prov
                                      ? 'border-[#3a74ff] bg-[#1e3a8a]/30 text-white font-bold'
                                      : 'border-white/15 bg-transparent text-white/70 hover:border-white/35'
                                  }`}
                                >
                                  {prov}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs text-white/75 mb-2">
                              مدة التقسيط الشهري
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                              {INSTALLMENT_MONTHS.map((plan) => {
                                const mPay = Math.round(
                                  (total * (1 + plan.rate)) / plan.months
                                );
                                return (
                                  <button
                                    key={plan.months}
                                    type="button"
                                    onClick={() => setInstallmentMonths(plan.months)}
                                    className={`p-3 rounded-lg border text-right cursor-pointer transition-colors ${
                                      installmentMonths === plan.months
                                        ? 'border-[#b89b5e] bg-[#b89b5e]/15 text-white'
                                        : 'border-white/15 bg-transparent text-white/75 hover:border-white/35'
                                    }`}
                                  >
                                    <div className="text-xs font-bold">{plan.label}</div>
                                    <div className="text-sm tabular-nums text-[#b89b5e] mt-1 font-bold">
                                      {formatEGP(mPay)} / شهرياً
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      {paymentMethod === 'cod' && (
                        <div className="space-y-2 text-xs text-white/75 leading-relaxed">
                          <p className="m-0 text-white font-medium text-sm">
                            المعاينة الكاملة عند الاستلام مع مندوب سافيرا المؤمّن
                          </p>
                          <p className="m-0">
                            يمكنك فحص القطعة وشهادة GIA وختم مصلحة الدمغة والموازين المصرية قبل
                            إتمام السداد نقداً بالجنيه المصري أو عبر ماكينة الدفع المحمولة (POS).
                          </p>
                          <p className="m-0 text-[#b89b5e] tabular-nums font-bold pt-1">
                            المبلغ المستحق عند الاستلام: {formatEGP(total)}
                          </p>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleConfirmOrder}
                      className="font-ruqaa w-full py-3.5 rounded-full bg-[#b89b5e] hover:brightness-110 text-white text-xl border-0 cursor-pointer transition-all"
                    >
                      تأكيد الطلب — {formatEGP(total)}
                    </button>
                  </div>
                )}
              </div>

              {/* Right Summary Column */}
              <div className="lg:col-span-5">
                <div className="bg-[#020610] border border-white/12 rounded-2xl p-6 space-y-4 sticky top-0">
                  <h3 className="font-ruqaa text-2xl text-white m-0 pb-3 border-b border-white/10">
                    ملخص الطلب
                  </h3>
                  <div className="space-y-3 max-h-60 overflow-y-auto pl-1">
                    {items.map((item) => (
                      <div key={item.key} className="flex justify-between gap-3 text-sm">
                        <div className="min-w-0">
                          <div className="text-white font-medium truncate">
                            {item.product.nameAr}
                          </div>
                          <div className="text-xs text-white/50">
                            الكمية: {item.quantity} · المقاس: {item.size}
                          </div>
                        </div>
                        <span className="tabular-nums text-white shrink-0">
                          {formatEGP(item.unitPriceEGP * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-white/10 space-y-2 text-sm">
                    <div className="flex justify-between text-white/65">
                      <span>المجموع الفرعي</span>
                      <span className="tabular-nums">{formatEGP(subtotal)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>خصم VIP</span>
                        <span className="tabular-nums">− {formatEGP(discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-white/65">
                      <span>الشحن المؤمّن</span>
                      <span className="tabular-nums">
                        {shipping === 0 ? 'مجاني' : formatEGP(shipping)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline pt-3 border-t border-white/10 font-bold">
                      <span className="text-white">الإجمالي</span>
                      <span className="tabular-nums text-2xl text-[#b89b5e]">
                        {formatEGP(total)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-start gap-2.5 text-xs text-white/55">
                    <ShieldCheck className="w-4 h-4 text-[#b89b5e] shrink-0 mt-0.5" />
                    <span>
                      يُسلَّم الطلب مرفقاً بشهادة GIA الأصلية، فاتورة ضريبية مصرية، وضمان سافيرا
                      مدى الحياة للتنظيف والصيانة.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
