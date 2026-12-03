import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  Truck,
  CreditCard,
  ArrowRight,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  PRODUCTS,
  formatEGP,
  type Product,
  type ProductCategory,
} from '../data/products';
import { ProductVisual } from './ProductVisual';

interface StorefrontViewProps {
  initialCategory: ProductCategory;
  autoFocusSearch: boolean;
  cartCount: number;
  onReturnToStage: () => void;
  onOpenCart: () => void;
  onOpenCare: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, openCheckout?: boolean) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export function StorefrontView({
  initialCategory,
  autoFocusSearch,
  cartCount,
  onReturnToStage,
  onOpenCart,
  onOpenCare,
  onSelectProduct,
  onQuickAdd,
}: StorefrontViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (autoFocusSearch) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 120);
    }
  }, [autoFocusSearch]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      const catMatch = selectedCategory === 'all' || p.category === selectedCategory;
      const textMatch =
        !q ||
        p.nameAr.toLowerCase().includes(q) ||
        p.subtitleAr.toLowerCase().includes(q) ||
        p.categoryLabelAr.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return catMatch && textMatch;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.priceEGP - b.priceEGP);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.priceEGP - a.priceEGP);
    }
    return list;
  }, [selectedCategory, searchQuery, sortBy]);

  return (
    <div dir="rtl" className="min-h-screen bg-[#020610] text-white font-body">
      {/* ===== CLEAN 3-ZONE TOP BAR ===== */}
      <header className="sticky top-0 z-30 bg-[#020610]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={onReturnToStage}
            className="font-ruqaa font-bold text-2xl sm:text-3xl text-white flex items-center gap-2.5 bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap shrink-0"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white shrink-0" aria-hidden="true">
              <path d="M12 1l3 5-3 5-3-5zM12 13l3 5-3 5-3-5zM1 12l5-3 5 3-5 3zM13 12l5-3 5 3-5 3z" />
            </svg>
            <span>سافيرا</span>
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-base">
            <button
              type="button"
              onClick={onReturnToStage}
              className="font-ruqaa text-white/75 hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap shrink-0"
            >
              الرحلة التفاعلية
            </button>
            <a
              href="#collection-grid"
              className="font-ruqaa text-white hover:text-white/90 transition-colors no-underline whitespace-nowrap shrink-0"
            >
              المجموعة
            </a>
            <a
              href="#egypt-payments"
              className="font-ruqaa text-white/75 hover:text-white transition-colors no-underline whitespace-nowrap shrink-0"
            >
              الدفع في مصر
            </a>
            <button
              type="button"
              onClick={onOpenCare}
              className="font-ruqaa text-white/75 hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap shrink-0"
            >
              الأصالة والعناية
            </button>
          </nav>

          {/* Zone 3: Single Primary Bag Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              className="font-ruqaa flex items-center gap-2.5 px-4 py-2 rounded-full border border-white/25 hover:border-white/60 hover:bg-white/5 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>حقيبة التسوق</span>
              <span className="font-body tabular-nums text-xs font-bold px-2 py-0.5 rounded-full bg-[#b89b5e] text-white">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* ===== EDITORIAL STORE HERO ===== */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full opacity-35 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(46,104,255,0.65) 0%, rgba(30,58,138,0.2) 55%, transparent 100%)',
          }}
        />
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 relative">
          <button
            type="button"
            onClick={onReturnToStage}
            className="inline-flex items-center gap-2 text-sm text-white/65 hover:text-white transition-colors mb-6 bg-transparent border-0 p-0 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى رحلة الخاتم التفاعلية</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <p className="text-xs sm:text-sm text-[#89a9ff] tracking-wide mb-3">
                دار سافيرا للمجوهرات الراقية · القاهرة · الأسعار بالجنيه المصري شاملة الدمغة وشهادة GIA
              </p>
              <h1 className="font-ruqaa font-bold text-4xl sm:text-6xl leading-tight text-white m-0">
                مجموعة الياقوت الأزرق الملكي
              </h1>
              <p className="mt-4 text-base sm:text-lg text-white/70 max-w-2xl leading-relaxed">
                قطع فريدة مرصعة بالياقوت السيلاني الطبيعي والألماس النقي في إطارات من البلاتين 950
                والذهب الأبيض عيار 18، مع توصيل مؤمّن لجميع محافظات مصر وخيارات دفع محلية مرنة.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-end gap-3 text-sm text-white/70">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#b89b5e] shrink-0" />
                <span>شهادة GIA دولية + دمغة المصلحة المصرية</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#b89b5e] shrink-0" />
                <span>شحن مؤمّن ومجاني للطلبات فوق 50,000 ج.م</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FILTER BAR, SEARCH & CATALOG GRID ===== */}
      <main id="collection-grid" className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {/* Controls Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-8 border-b border-white/10">
          {/* Interactive Category Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`font-ruqaa px-4 py-2 rounded-lg text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'bg-[#1e3a8a] text-white border-[#3a74ff]/40'
                      : 'bg-white/[0.03] text-white/75 border-white/10 hover:text-white hover:bg-white/[0.07]'
                  }`}
                >
                  {cat.labelAr}
                </button>
              );
            })}
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-white/45 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن خاتم، قلادة، سوار..."
                className="w-full h-11 pr-10 pl-9 rounded-lg bg-[#080f22] border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#3a74ff]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="مسح البحث"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white bg-transparent border-0 p-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal className="w-4 h-4 text-white/45 absolute right-3 pointer-events-none" />
              <select
                aria-label="ترتيب المنتجات"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-11 pr-9 pl-4 rounded-lg bg-[#080f22] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3a74ff] cursor-pointer"
              >
                <option value="featured">الأكثر تميزاً</option>
                <option value="price-asc">السعر: من الأقل للأعلى</option>
                <option value="price-desc">السعر: من الأعلى للأقل</option>
              </select>
            </div>
          </div>
        </div>

        {/* Result Count */}
        <div className="flex items-center justify-between text-xs sm:text-sm text-white/55 py-5">
          <span className="tabular-nums">عرض {filteredProducts.length} من أصل {PRODUCTS.length} قطعة فاخرة</span>
          <span>العملة: الجنيه المصري (EGP)</span>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center border border-white/10 rounded-2xl bg-[#00030e]">
            <p className="font-ruqaa text-2xl text-white mb-2">لم نجد قطعاً مطابقة لبحثك</p>
            <p className="text-sm text-white/60 mb-6">جرّب تصفح جميع أقسام مجموعة سافيرا.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="font-ruqaa px-6 py-2.5 rounded-full bg-[#1e3a8a] text-white border-0 cursor-pointer hover:bg-[#2350d8] transition-colors"
            >
              عرض جميع المجوهرات
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredProducts.map((product) => {
              const monthlyInstallment = Math.round(product.priceEGP / 12);
              return (
                <article
                  key={product.id}
                  className="group flex flex-col bg-[#00030e] border border-white/12 rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:border-white/25"
                >
                  {/* 1:1 Studio Image */}
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="relative aspect-square w-full bg-[#00030e] border-0 p-0 cursor-pointer overflow-hidden text-right"
                  >
                    <ProductVisual product={product} />
                  </button>

                  {/* Uniform Card Body */}
                  <div className="flex-1 flex flex-col p-6">
                    {/* Clean Unboxed Metadata */}
                    <div className="flex items-center gap-2 text-xs text-white/55 mb-2">
                      <span>{product.categoryLabelAr}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.carat}</span>
                      {product.editionNote && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#b89b5e]">{product.editionNote}</span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="text-right bg-transparent border-0 p-0 cursor-pointer"
                    >
                      <h2 className="font-ruqaa font-bold text-2xl text-white group-hover:text-[#89a9ff] transition-colors leading-snug m-0">
                        {product.nameAr}
                      </h2>
                    </button>

                    <p className="mt-2 text-sm text-white/60 leading-relaxed line-clamp-2">
                      {product.subtitleAr}
                    </p>

                    <div className="mt-auto pt-5 border-t border-white/10">
                      <div className="flex items-baseline justify-between gap-2 mb-1">
                        <span className="tabular-nums text-xl font-bold text-white">
                          {formatEGP(product.priceEGP)}
                        </span>
                        <span className="text-xs text-white/50">شامل الضريبة والدمغة</span>
                      </div>
                      <p className="text-xs text-[#b89b5e] tabular-nums mb-4">
                        أو {formatEGP(monthlyInstallment)} / شهرياً بدون فوائد (12 شهر)
                      </p>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => onQuickAdd(product, false)}
                          className="font-ruqaa py-2.5 px-3 rounded-lg bg-[#b89b5e] hover:brightness-110 text-white text-base border-0 cursor-pointer transition-all whitespace-nowrap"
                        >
                          أضف للسلة
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="font-ruqaa py-2.5 px-3 rounded-lg bg-transparent border border-white/20 hover:border-white/50 text-white text-base cursor-pointer transition-colors whitespace-nowrap"
                        >
                          التفاصيل والمقاس
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* ===== EGYPTIAN PAYMENTS & TRUST ASSURANCE (LIGHT ALABASTER CONTRAST SECTION) ===== */}
      <section id="egypt-payments" className="bg-[#e9edf5] text-[#070d1c] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs sm:text-sm text-[#1e3a8a] font-medium mb-2">
              تجربة شراء مصرية سلسة وآمنة بالجنيه المصري
            </p>
            <h2 className="font-ruqaa font-bold text-3xl sm:text-5xl text-[#070d1c] m-0 leading-tight">
              خيارات دفع محلية مرنة وتوصيل مؤمّن
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white/80 border border-[#070d1c]/10 rounded-2xl p-7">
              <CreditCard className="w-6 h-6 text-[#1e3a8a] mb-4" strokeWidth={1.6} />
              <h3 className="font-ruqaa font-bold text-2xl text-[#070d1c] mb-2">
                إنستاباي والمحافظ وميزة
              </h3>
              <p className="text-sm text-[#4d5568] leading-relaxed m-0">
                ادفع فوراً بالجنيه المصري عبر إنستاباي (InstaPay)، فودافون كاش، أورنج، اتصالات،
                WE Pay، أو بطاقات ميزة وفيزا وماستركارد الصادرة من جميع البنوك المصرية.
              </p>
            </div>

            <div className="bg-white/80 border border-[#070d1c]/10 rounded-2xl p-7">
              <Sparkles className="w-6 h-6 text-[#b89b5e] mb-4" strokeWidth={1.6} />
              <h3 className="font-ruqaa font-bold text-2xl text-[#070d1c] mb-2">
                تقسيط ميسّر بدون فوائد
              </h3>
              <p className="text-sm text-[#4d5568] leading-relaxed m-0">
                قسّط مشترياتك حتى 24 شهراً عبر فاليو (valU)، سهولة، أمان، أو بطاقات ائتمان
                البنك الأهلي وCIB وQNB — مع خطة 0% فوائد حتى 12 شهراً.
              </p>
            </div>

            <div className="bg-white/80 border border-[#070d1c]/10 rounded-2xl p-7">
              <ShieldCheck className="w-6 h-6 text-[#1e3a8a] mb-4" strokeWidth={1.6} />
              <h3 className="font-ruqaa font-bold text-2xl text-[#070d1c] mb-2">
                معاينة عند الاستلام وضمان
              </h3>
              <p className="text-sm text-[#4d5568] leading-relaxed m-0">
                كل قطعة تصلك في صندوق مخملي مرفقة بشهادة GIA وختم مصلحة الدمغة والموازين المصرية،
                مع إمكانية الدفع عند الاستلام والمعاينة في القاهرة والجيزة والمحافظات.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== QUIET EDITORIAL FOOTER ===== */}
      <footer className="bg-[#020610] border-t border-white/10 py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-white/55">
          <div className="flex items-center gap-3">
            <span className="font-ruqaa font-bold text-xl text-white">سافيرا</span>
            <span aria-hidden="true">·</span>
            <span>دار مجوهرات الياقوت الأزرق · القاهرة، مصر</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={onReturnToStage}
              className="text-white/70 hover:text-white bg-transparent border-0 p-0 cursor-pointer"
            >
              الرحلة التفاعلية
            </button>
            <button
              type="button"
              onClick={onOpenCare}
              className="text-white/70 hover:text-white bg-transparent border-0 p-0 cursor-pointer"
            >
              العناية والمعاينة الخاصة
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              className="text-white/70 hover:text-white bg-transparent border-0 p-0 cursor-pointer"
            >
              حقيبة التسوق ({cartCount})
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
