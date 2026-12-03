export const higgsUrl = (rawUrl: string, width: number): string =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(rawUrl)}&w=${width}&q=85`;

export const STAGE_ASSETS = {
  ring: higgsUrl(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261203_071306_db0908c5-9821-4167-acdf-c83d10a63c3b.png',
    1600
  ),
  box: higgsUrl(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261203_071309_48ab428b-3416-4c44-b14b-0cf58fcfcc3c.png',
    1200
  ),
  oval: higgsUrl(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261203_071344_adcfb36a-362a-4055-8277-1497721376cd.png',
    1600
  ),
  hand: higgsUrl(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261203_071347_bbfb938c-c447-4a02-9eb5-1a5c3faf6864.png',
    1360
  ),
  handBare: higgsUrl(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261203_072005_b65b9504-1e43-4aca-8734-403785619939.png',
    1360
  ),
  cards: higgsUrl(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261203_071159_67ccb5a0-ad81-4e9b-a597-00b76afd2120.png',
    2048
  ),
} as const;

export type ProductCategory =
  | 'all'
  | 'rings'
  | 'pendants'
  | 'bracelets'
  | 'earrings'
  | 'bands'
  | 'sets';

export interface Product {
  id: string;
  sku: string;
  nameAr: string;
  subtitleAr: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabelAr: string;
  priceEGP: number;
  carat: string;
  metal: string;
  origin: string;
  clarity: string;
  certification: string;
  inStock: boolean;
  editionNote?: string;
  descriptionAr: string;
  image: string;
  imageType?: 'standard' | 'sprite-halo' | 'sprite-oval' | 'bridal-crop';
  sizeType: 'ring' | 'chain' | 'bracelet' | 'none';
  sizes: string[];
  featured?: boolean;
}

export const CATEGORIES: { id: ProductCategory; labelAr: string }[] = [
  { id: 'all', labelAr: 'جميع القطع' },
  { id: 'rings', labelAr: 'خواتم الياقوت' },
  { id: 'pendants', labelAr: 'قلادات الياقوت' },
  { id: 'bracelets', labelAr: 'أساور التنس' },
  { id: 'earrings', labelAr: 'أقراط ماسية' },
  { id: 'bands', labelAr: 'دبل الزفاف' },
  { id: 'sets', labelAr: 'أطقم ملكية' },
];

export const SECTION2_CATEGORIES: {
  labelAr: string;
  category: ProductCategory;
  action?: 'care';
}[] = [
  { labelAr: 'قلادات الياقوت.', category: 'pendants' },
  { labelAr: 'خواتم بيضاوية.', category: 'rings' },
  { labelAr: 'خواتم الخطوبة.', category: 'rings' },
  { labelAr: 'أساور التنس.', category: 'bracelets' },
  { labelAr: 'أقراط الهالة الماسية.', category: 'earrings' },
  { labelAr: 'قلادة الهالة.', category: 'pendants' },
  { labelAr: 'دبل الزفاف.', category: 'bands' },
  { labelAr: 'جلسات المعاينة الخاصة.', category: 'all', action: 'care' },
  { labelAr: 'مجموعات الهدايا.', category: 'sets' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'oval-solitaire-signature',
    sku: 'SPH-OVL-001',
    nameAr: 'خاتم سوليتير القطع البيضاوي',
    subtitleAr: 'ياقوت أزرق ملكي سيلاني مع أكتاف ألماس بافيه',
    category: 'rings',
    categoryLabelAr: 'خواتم الياقوت',
    priceEGP: 185000,
    carat: '2.45 قيراط',
    metal: 'بلاتين 950 / ذهب أبيض عيار 18',
    origin: 'سريلانكا (سيلان) — غير معالج حرارياً',
    clarity: 'نقاء استثنائي VVS1',
    certification: 'شهادة GIA دولية + دمغة المصلحة المصرية',
    inStock: true,
    editionNote: 'القطعة الأيقونية',
    descriptionAr:
      'تحفة دار سافيرا الأيقونية التي تتوسطها جوهرة ياقوت أزرق ملكي بقطع بيضاوي متوازن مثبتة بأربع مخالب مصقولة يدوياً، تحيط بها أكتاف مرصعة بألماس طبيعي نقي لتمنحك بريقاً خالداً يليق بأسمى اللحظات.',
    image: STAGE_ASSETS.cards,
    imageType: 'sprite-oval',
    sizeType: 'ring',
    sizes: ['50', '52', '54', '56', '58', '60'],
    featured: true,
  },
  {
    id: 'royal-halo-ring',
    sku: 'SPH-RYL-002',
    nameAr: 'خاتم رويال بالهالة الماسية',
    subtitleAr: 'تصميم الهالة الملكية المرصع بالألماس الطبيعي',
    category: 'rings',
    categoryLabelAr: 'خواتم الياقوت',
    priceEGP: 215000,
    carat: '3.10 قيراط',
    metal: 'بلاتين 950 نقي',
    origin: 'سريلانكا (سيلان) — زرقة ملكية عميقة',
    clarity: 'نقاء استثنائي IF',
    certification: 'شهادة GIA دولية + دمغة المصلحة المصرية',
    inStock: true,
    editionNote: 'إصدار محدود',
    descriptionAr:
      'مستوحى من تيجان القصور الأوروبية؛ ياقوتة زرقاء فاخرة تحيط بها هالة متوهجة من ست عشرة ماسة مقطوعة بدقة مثالية لتضاعف انعكاس الضوء مع كل حركة.',
    image: STAGE_ASSETS.cards,
    imageType: 'sprite-halo',
    sizeType: 'ring',
    sizes: ['50', '52', '54', '56', '58', '60'],
    featured: true,
  },
  {
    id: 'kashmir-cushion-ring',
    sku: 'SPH-KSH-003',
    nameAr: 'خاتم كشمير بالقطع الوسادي',
    subtitleAr: 'ياقوت وسادي محاط بألماس باغيت مستدق',
    category: 'rings',
    categoryLabelAr: 'خواتم الخطوبة',
    priceEGP: 248000,
    carat: '3.40 قيراط',
    metal: 'بلاتين 950 مصقول يدوياً',
    origin: 'ياقوت أزرق مخملي فاخر',
    clarity: 'نقاء فائق VVS1',
    certification: 'شهادة GIA دولية + دمغة المصلحة المصرية',
    inStock: true,
    editionNote: 'قطعة نادرة',
    descriptionAr:
      'تصميم معماري كلاسيكي يجمع بين دفء القطع الوسادي العميق وأناقة حجرين من الألماس الباغيت المستدق على الجانبين، ليرسم حضوراً مهيباً على اليد.',
    image: '/src/assets/images/sapphire_cushion_ring_1796336113373.jpg',
    imageType: 'standard',
    sizeType: 'ring',
    sizes: ['50', '52', '54', '56', '58', '60'],
  },
  {
    id: 'royal-halo-pendant',
    sku: 'SPH-PND-004',
    nameAr: 'قلادة الهالة الياقوتية الملكية',
    subtitleAr: 'عقد بلاتين مع ياقوتة بيضاوية وهالة ألماس',
    category: 'pendants',
    categoryLabelAr: 'قلادات الياقوت',
    priceEGP: 142500,
    carat: '2.15 قيراط',
    metal: 'ذهب أبيض عيار 18 / بلاتين',
    origin: 'سريلانكا (سيلان)',
    clarity: 'نقاء عالٍ VVS2',
    certification: 'شهادة GIA دولية + دمغة المصلحة المصرية',
    inStock: true,
    descriptionAr:
      'قلادة رقيقة تتدلى على سلسال ناعم من البلاتين لتستقر جوهرة الياقوت الأزرق الساحر في منتصف العنق، محاطة بإطار ماسي متلألئ يعكس رقة التصميم وفخامته.',
    image: '/src/assets/images/sapphire_pendant_royal_1796336110412.jpg',
    imageType: 'standard',
    sizeType: 'chain',
    sizes: ['40 سم', '45 سم', '50 سم'],
  },
  {
    id: 'sapphire-tennis-bracelet',
    sku: 'SPH-TNS-005',
    nameAr: 'سوار تنس الياقوت والألماس',
    subtitleAr: 'تعاقب متناغم بين الياقوت الأزرق والألماس البراق',
    category: 'bracelets',
    categoryLabelAr: 'أساور التنس',
    priceEGP: 265000,
    carat: '6.80 قيراط إجمالي',
    metal: 'بلاتين 950 بقفل أمان مزدوج',
    origin: 'سريلانكا — تطابق لوني كامل',
    clarity: 'ألماس بدرجة لون F ونقاء VVS',
    certification: 'شهادة GIA + ضمان مدى الحياة',
    inStock: true,
    editionNote: 'الأكثر طلباً',
    descriptionAr:
      'انسيابية فائقة تلتف حول المعصم بتناغم بصري أخّاذ؛ حيث يتعاقب أربعة عشر حجراً من الياقوت الأزرق المتطابق لونياً مع ماسات دائرية شديدة اللمعان.',
    image: '/src/assets/images/sapphire_tennis_bracelet_1796336110131.jpg',
    imageType: 'standard',
    sizeType: 'bracelet',
    sizes: ['16 سم', '17.5 سم', '19 سم'],
  },
  {
    id: 'halo-diamond-studs',
    sku: 'SPH-EAR-006',
    nameAr: 'أقراط الهالة الماسية بالياقوت',
    subtitleAr: 'زوج أقراط متطابق بياقوت سيلاني وهالة ألماس',
    category: 'earrings',
    categoryLabelAr: 'أقراط ماسية',
    priceEGP: 98500,
    carat: '1.90 قيراط للزوج',
    metal: 'ذهب أبيض عيار 18',
    origin: 'سريلانكا (سيلان)',
    clarity: 'نقاء VVS1',
    certification: 'شهادة أصالة سافيرا + دمغة المصلحة المصرية',
    inStock: true,
    descriptionAr:
      'لمسة إشراقة يومية ومسائية في آنٍ واحد؛ زوج من الياقوت البيضاوي المختار بدقة للتطابق التام في اللون والعمق، مؤطّر بألماس بافيه يمنح الوجه ضوءاً ناعماً.',
    image: '/src/assets/images/sapphire_halo_earrings_1796336112941.jpg',
    imageType: 'standard',
    sizeType: 'none',
    sizes: ['مقاس قياسي'],
  },
  {
    id: 'eternity-bridal-band',
    sku: 'SPH-BND-007',
    nameAr: 'دبلة الأبدية بالياقوت والألماس',
    subtitleAr: 'ترصيع قناة كامل بقطع البرنسيس الملكي',
    category: 'bands',
    categoryLabelAr: 'دبل الزفاف',
    priceEGP: 124000,
    carat: '2.60 قيراط إجمالي',
    metal: 'بلاتين 950',
    origin: 'سريلانكا — قطع برنسيس مربع',
    clarity: 'نقاء فائق VVS1',
    certification: 'شهادة أصالة + دمغة المصلحة المصرية',
    inStock: true,
    descriptionAr:
      'رمز الوعد الأبدي؛ دبلة زفاف مرصعة على كامل محيطها بقطع مربعة متبادلة من الياقوت الأزرق العميق والألماس الأبيض الصافي داخل إطار بلاتيني ناعم ومريح للارتداء اليومي.',
    image: '/src/assets/images/sapphire_eternity_band_1796336115312.jpg',
    imageType: 'standard',
    sizeType: 'ring',
    sizes: ['50', '52', '54', '56', '58', '60'],
  },
  {
    id: 'imperial-bridal-set',
    sku: 'SPH-SET-008',
    nameAr: 'طقم العروس الملكي الكامل',
    subtitleAr: 'عقد فخم وأقراط متدلية في علبة مخمل كحلي',
    category: 'sets',
    categoryLabelAr: 'أطقم ملكية',
    priceEGP: 465000,
    carat: '14.20 قيراط إجمالي',
    metal: 'بلاتين 950 مشغول يدوياً',
    origin: 'سريلانكا — ياقوت ملكي منتقى',
    clarity: 'نقاء IF – VVS1',
    certification: 'شهادة GIA كاملة لكل حجر رئيسي',
    inStock: true,
    editionNote: 'قطعة واحدة متاحة',
    descriptionAr:
      'طقم سهرات وزفاف استثنائي يجمع بين عقد مرصع بالياقوت الوسادي والكمثري مع زوج أقراط متدلية متناسقة، يُقدّم داخل علبة عرض فاخرة من المخمل الكحلي الداكن مع خدمة التوصيل المؤمّن.',
    image: '/src/assets/images/sapphire_bridal_set_1796336114449.jpg',
    imageType: 'bridal-crop',
    sizeType: 'none',
    sizes: ['مقاس قابل للتعديل'],
  },
];

export const EGYPT_GOVERNORATES = [
  'القاهرة — الزمالك / جاردن سيتي',
  'القاهرة الجديدة — التجمع الخامس',
  'الجيزة — الشيخ زايد / 6 أكتوبر',
  'الجيزة — المهندسين / الدقي',
  'الإسكندرية',
  'العاصمة الإدارية الجديدة',
  'المنصورة — الدقهلية',
  'طنطا — الغربية',
  'بورسعيد',
  'الإسماعيلية',
  'شرم الشيخ — جنوب سيناء',
  'الغردقة — البحر الأحمر',
  'أسيوط',
  'الأقصر',
  'أسوان',
];

export type PaymentMethodId =
  | 'instapay'
  | 'ewallet'
  | 'card'
  | 'installments'
  | 'cod';

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  titleAr: string;
  subtitleAr: string;
  badgeText: string;
}

export const EGYPT_PAYMENT_METHODS: PaymentMethodInfo[] = [
  {
    id: 'instapay',
    titleAr: 'إنستاباي (InstaPay مصر)',
    subtitleAr: 'تحويل بنكي فوري بالجنيه المصري بدون أي رسوم إضافية',
    badgeText: 'الأسرع والأكثر أماناً',
  },
  {
    id: 'ewallet',
    titleAr: 'المحافظ الإلكترونية المصرية',
    subtitleAr: 'فودافون كاش · أورنج كاش · اتصالات كاش · WE Pay',
    badgeText: 'دفع فوري بالمحفظة',
  },
  {
    id: 'card',
    titleAr: 'البطاقة البنكية (ميزة / Visa / MasterCard)',
    subtitleAr: 'جميع بطاقات البنوك المصرية بعملة الجنيه المصري',
    badgeText: 'تشفير بنكي آمن',
  },
  {
    id: 'installments',
    titleAr: 'تقسيط ميسّر حتى 24 شهراً',
    subtitleAr: 'فاليو (valU) · سهولة · أمان · تقسيط بنكي 0% فوائد لـ 12 شهراً',
    badgeText: 'بدون فوائد حتى 12 شهراً',
  },
  {
    id: 'cod',
    titleAr: 'الدفع عند الاستلام والمعاينة',
    subtitleAr: 'عاين القطعة وشهادة الأصالة مع مندوب الشحن المؤمّن قبل السداد',
    badgeText: 'نقداً أو ببطاقة POS',
  },
];

export const FREE_SHIPPING_THRESHOLD_EGP = 50000;
export const INSURED_SHIPPING_FEE_EGP = 350;

export function formatEGP(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ج.م`;
}
