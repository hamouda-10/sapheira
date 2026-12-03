import { useState, useEffect } from 'react';
import { X, ShieldCheck, Gem, Calendar, Check } from 'lucide-react';

interface CareModalProps {
  open: boolean;
  onClose: () => void;
}

const BOUTIQUES = [
  'بوتيك الزمالك — شارع البرازيل، القاهرة',
  'بوتيك التجمع الخامس — القاهرة الجديدة',
  'بوتيك الشيخ زايد — أركان بلازا، الجيزة',
];

export function CareModal({ open, onClose }: CareModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [boutique, setBoutique] = useState(BOUTIQUES[0]);
  const [date, setDate] = useState('');
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    if (open) {
      setBooked(false);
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

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setBooked(true);
  };

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="العناية بالمجوهرات وحجز جلسة معاينة خاصة"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-[#050b1c] border border-white/15 rounded-2xl overflow-hidden shadow-2xl my-auto max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between bg-[#020610]">
          <h2 className="font-ruqaa font-bold text-2xl sm:text-3xl text-white m-0">
            العناية بالياقوت وجلسات المعاينة الخاصة
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-full border border-white/15 text-white/80 hover:text-white flex items-center justify-center bg-transparent cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 sm:p-8 space-y-8">
          {/* Authenticity & Care pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl bg-[#020610] border border-white/10">
              <ShieldCheck className="w-5 h-5 text-[#b89b5e] mb-3" />
              <h3 className="font-ruqaa text-xl text-white mb-2">أصالة موثّقة ودمغة مصرية</h3>
              <p className="text-xs text-white/65 leading-relaxed m-0">
                كل حجر ياقوت أزرق في دار سافيرا طبيعي 100% ومرفق بشهادة معهد GIA الدولي، إلى جانب
                ختم مصلحة الدمغة والموازين المصرية على البلاتين والذهب الأبيض.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-[#020610] border border-white/10">
              <Gem className="w-5 h-5 text-[#3a74ff] mb-3" />
              <h3 className="font-ruqaa text-xl text-white mb-2">تنظيف وصيانة مدى الحياة</h3>
              <p className="text-xs text-white/65 leading-relaxed m-0">
                نوفر لعملائنا في مصر خدمة التنظيف بالموجات فوق الصوتية، وفحص مخالب التثبيت وتلميع
                البلاتين مجاناً مدى الحياة في جميع فروع سافيرا.
              </p>
            </div>
          </div>

          {/* Private Viewing Appointment Form */}
          <div className="pt-6 border-t border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-[#b89b5e]" />
              <h3 className="font-ruqaa text-2xl text-white m-0">
                احجز جلسة معاينة خاصة في بوتيك سافيرا
              </h3>
            </div>

            {booked ? (
              <div className="p-6 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-center space-y-2">
                <div className="w-11 h-11 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                  <Check className="w-5 h-5" />
                </div>
                <p className="font-ruqaa text-2xl text-white m-0">تم تسجيل موعد المعاينة بنجاح</p>
                <p className="text-xs text-white/70 m-0">
                  سيتواصل معك مستشار المجوهرات على الرقم {phone} لتأكيد زيارتك في {boutique}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pv-name" className="block text-xs text-white/70 mb-1.5">
                      الاسم الكامل
                    </label>
                    <input
                      id="pv-name"
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="الاسم الثلاثي"
                      className="w-full h-11 px-3.5 rounded-lg bg-[#020610] border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#3a74ff]"
                    />
                  </div>
                  <div>
                    <label htmlFor="pv-phone" className="block text-xs text-white/70 mb-1.5">
                      رقم الهاتف المصري
                    </label>
                    <input
                      id="pv-phone"
                      required
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="010xxxxxxxx"
                      className="w-full h-11 px-3.5 rounded-lg bg-[#020610] border border-white/15 text-sm text-white text-right tabular-nums placeholder:text-white/35 focus:outline-none focus:border-[#3a74ff]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pv-branch" className="block text-xs text-white/70 mb-1.5">
                      اختر البوتيك
                    </label>
                    <select
                      id="pv-branch"
                      value={boutique}
                      onChange={(e) => setBoutique(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg bg-[#020610] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3a74ff]"
                    >
                      {BOUTIQUES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="pv-date" className="block text-xs text-white/70 mb-1.5">
                      التاريخ المفضل
                    </label>
                    <input
                      id="pv-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg bg-[#020610] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3a74ff]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="font-ruqaa px-8 py-3 rounded-full bg-[#b89b5e] hover:brightness-110 text-white text-lg border-0 cursor-pointer transition-all"
                >
                  تأكيد حجز المعاينة الخاصة
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
