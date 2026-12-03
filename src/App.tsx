import { useEffect, useState, useCallback } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { SapphireStage } from './components/SapphireStage';
import { StorefrontView } from './components/StorefrontView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { CareModal } from './components/CareModal';
import { formatEGP, type Product, type ProductCategory } from './data/products';
import type { CartItem, ConfirmedOrder } from './types/cart';

const CART_STORAGE_KEY = 'sapheira_egypt_cart_v1';

export default function App() {
  const [viewMode, setViewMode] = useState<'stage' | 'store'>('stage');
  const [storeCategory, setStoreCategory] = useState<ProductCategory>('all');
  const [focusStoreSearch, setFocusStoreSearch] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [careOpen, setCareOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as CartItem[];
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [toast, setToast] = useState<{ title: string; subtitle: string } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  // Toggle body scroll locking between 4-section Stage and scrollable Storefront
  useEffect(() => {
    const anyModal = Boolean(selectedProduct || cartOpen || checkoutOpen || careOpen);
    if (viewMode === 'stage' || anyModal) {
      document.body.classList.add('stage-locked');
      document.body.classList.remove('store-open');
    } else {
      document.body.classList.remove('stage-locked');
      document.body.classList.add('store-open');
    }
  }, [viewMode, selectedProduct, cartOpen, checkoutOpen, careOpen]);

  const showToast = useCallback((title: string, subtitle: string) => {
    setToast({ title, subtitle });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(id);
  }, [toast]);

  const addConfiguredItem = useCallback(
    (options: {
      product: Product;
      size: string;
      metalChoice: 'platinum' | 'white-gold';
      engraving: string;
      unitPriceEGP: number;
      openCheckout: boolean;
    }) => {
      const key = `${options.product.id}__${options.size}__${options.metalChoice}__${options.engraving}`;
      setCartItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
        }
        return [
          ...prev,
          {
            key,
            product: options.product,
            size: options.size,
            metalChoice: options.metalChoice,
            engraving: options.engraving,
            unitPriceEGP: options.unitPriceEGP,
            quantity: 1,
          },
        ];
      });

      if (options.openCheckout) {
        setCartOpen(false);
        setCheckoutOpen(true);
      } else {
        showToast(
          `تمت الإضافة إلى حقيبة التسوق`,
          `${options.product.nameAr} · ${formatEGP(options.unitPriceEGP)}`
        );
      }
    },
    [showToast]
  );

  const handleQuickAdd = useCallback(
    (product: Product, openCheckout = false) => {
      const defaultSize = product.sizes[Math.min(2, product.sizes.length - 1)] || product.sizes[0];
      addConfiguredItem({
        product,
        size: defaultSize,
        metalChoice: 'platinum',
        engraving: '',
        unitPriceEGP: product.priceEGP,
        openCheckout,
      });
    },
    [addConfiguredItem]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleOpenStore = useCallback((category: ProductCategory = 'all', focusSearch = false) => {
    setStoreCategory(category);
    setFocusStoreSearch(focusSearch);
    setViewMode('store');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleReturnToStage = useCallback(() => {
    setViewMode('stage');
    setFocusStoreSearch(false);
  }, []);

  const handleOrderConfirmed = useCallback(
    (order: ConfirmedOrder) => {
      setCartItems([]);
      setPromoCode('');
      showToast('تم تأكيد طلبك بنجاح', `رقم الطلب #${order.orderNumber}`);
    },
    [showToast]
  );

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const stagePaused = Boolean(selectedProduct || cartOpen || checkoutOpen || careOpen);

  return (
    <>
      {/* 4-Section Scripted Sapphire Ring Journey Stage */}
      <SapphireStage
        active={viewMode === 'stage'}
        paused={stagePaused}
        cartCount={totalCartCount}
        onOpenStore={handleOpenStore}
        onOpenCart={() => setCartOpen(true)}
        onOpenCare={() => setCareOpen(true)}
        onSelectProduct={setSelectedProduct}
        onQuickAdd={handleQuickAdd}
      />

      {/* Full Arabic Luxury Boutique Storefront */}
      {viewMode === 'store' && (
        <StorefrontView
          initialCategory={storeCategory}
          autoFocusSearch={focusStoreSearch}
          cartCount={totalCartCount}
          onReturnToStage={handleReturnToStage}
          onOpenCart={() => setCartOpen(true)}
          onOpenCare={() => setCareOpen(true)}
          onSelectProduct={setSelectedProduct}
          onQuickAdd={handleQuickAdd}
        />
      )}

      {/* Product Details & Configuration Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addConfiguredItem}
      />

      {/* Slide-over Shopping Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cartItems}
        promoCode={promoCode}
        onApplyPromo={setPromoCode}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
        onBrowseStore={() => handleOpenStore('all')}
      />

      {/* Egyptian Local Payment Checkout Flow */}
      <CheckoutModal
        open={checkoutOpen}
        items={cartItems}
        promoCode={promoCode}
        onClose={() => setCheckoutOpen(false)}
        onOrderConfirmed={handleOrderConfirmed}
      />

      {/* Authenticity, Care & Private Viewing Modal */}
      <CareModal open={careOpen} onClose={() => setCareOpen(false)} />

      {/* Sleek Non-blocking Toast Feedback */}
      {toast && (
        <div
          dir="rtl"
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[60] max-w-sm bg-[#060e24]/95 border border-[#b89b5e]/45 text-white rounded-2xl px-4 py-3.5 shadow-2xl backdrop-blur-md flex items-center gap-3.5"
        >
          <div className="w-9 h-9 rounded-full bg-[#b89b5e]/20 text-[#b89b5e] flex items-center justify-center shrink-0">
            <Check className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-ruqaa text-base leading-tight text-white">{toast.title}</div>
            <div className="text-xs text-white/65 truncate mt-0.5 tabular-nums">
              {toast.subtitle}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setCartOpen(true);
            }}
            className="text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white border-0 cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>السلة</span>
          </button>
        </div>
      )}
    </>
  );
}
