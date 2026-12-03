import { useEffect, useRef, useState, useCallback } from 'react';
import { ShoppingBag, Search, Store, ArrowDown } from 'lucide-react';
import {
  STAGE_ASSETS,
  SECTION2_CATEGORIES,
  PRODUCTS,
  formatEGP,
  type Product,
  type ProductCategory,
} from '../data/products';

interface SapphireStageProps {
  active: boolean;
  paused: boolean;
  cartCount: number;
  onOpenStore: (category?: ProductCategory, focusSearch?: boolean) => void;
  onOpenCart: () => void;
  onOpenCare: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, openCheckout?: boolean) => void;
}

const SEG_DURATIONS = [1.9, 0.75, 0.5, 3.45]; // A, B, C, D in seconds

const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const sub = (u: number, a: number, b: number) => clamp((u - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const cubic = (t: number) => 1 - Math.pow(1 - t, 3);
const quad = (t: number) => 1 - Math.pow(1 - t, 2);
const expo = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const inout = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const GREY_RGB: [number, number, number] = [185, 192, 207]; // #b9c0cf
const INK_RGB: [number, number, number] = [7, 13, 28]; // #070d1c
const ACCENT_RGB: [number, number, number] = [30, 58, 138]; // #1e3a8a

function lerpColor(from: [number, number, number], to: [number, number, number], t: number): string {
  const r = Math.round(lerp(from[0], to[0], t));
  const g = Math.round(lerp(from[1], to[1], t));
  const b = Math.round(lerp(from[2], to[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

const SIGNATURE_OVAL = PRODUCTS[0];
const ROYAL_HALO = PRODUCTS[1];

const STEP_LABELS = ['البداية', 'الصندوق الملكي', 'التشكيلة', 'القطع البيضاوي', 'على اليد'];

export function SapphireStage({
  active,
  paused,
  cartCount,
  onOpenStore,
  onOpenCart,
  onOpenCare,
  onSelectProduct,
  onQuickAdd,
}: SapphireStageProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [navVisible, setNavVisible] = useState(true);
  const [introDone, setIntroDone] = useState(false);

  // Refs for DOM elements updated at 60fps in render(pos)
  const sec0Ref = useRef<HTMLElement>(null);
  const sec1Ref = useRef<HTMLElement>(null);
  const sec2Ref = useRef<HTMLElement>(null);
  const sec3Ref = useRef<HTMLElement>(null);

  const frame0Ref = useRef<HTMLDivElement>(null);
  const frame1Ref = useRef<HTMLDivElement>(null);
  const frame2Ref = useRef<HTMLDivElement>(null);
  const frame3Ref = useRef<HTMLDivElement>(null);
  const frameTopRef = useRef<HTMLDivElement>(null);

  const navRef = useRef<HTMLElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);
  const scrollBtnRef = useRef<HTMLButtonElement>(null);
  const heroCtaRef = useRef<HTMLButtonElement>(null);

  const ring1Ref = useRef<HTMLDivElement>(null);
  const ring1InnerRef = useRef<HTMLDivElement>(null);
  const ring1GlowRef = useRef<HTMLDivElement>(null);
  const ring1ReflRef = useRef<HTMLImageElement>(null);
  const boxLipRef = useRef<HTMLImageElement>(null);
  const ring2Ref = useRef<HTMLImageElement>(null);

  // Section 2 refs
  const headlineLineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const headlineLine4AccentRef = useRef<HTMLSpanElement>(null);
  const headlineLine4InkRef = useRef<HTMLSpanElement>(null);
  const catItemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Section 3 refs
  const cardLeftRef = useRef<HTMLDivElement>(null);
  const cardRightRef = useRef<HTMLDivElement>(null);
  const cardLeftTitleRef = useRef<HTMLDivElement>(null);
  const cardRightTitleRef = useRef<HTMLDivElement>(null);
  const cardRightPhotoRef = useRef<HTMLDivElement>(null);
  const cardOpenedActionsRef = useRef<HTMLDivElement>(null);

  // Section 4 refs
  const handWrapRef = useRef<HTMLDivElement>(null);
  const handRingedRef = useRef<HTMLImageElement>(null);
  const s4TitleRef = useRef<HTMLHeadingElement>(null);
  const s4ParaRef = useRef<HTMLParagraphElement>(null);
  const s4BtnsRef = useRef<HTMLDivElement>(null);
  const s4RuleRef = useRef<HTMLDivElement>(null);

  // Animation engine mutable state
  const stateRef = useRef({
    pos: 0,
    target: 0,
    animating: false,
    from: 0,
    to: 0,
    startTime: 0,
    duration: 0,
    rafId: 0,
    lastStepStart: 0,
    queuedDir: 0 as -1 | 0 | 1,
    queueTimer: 0 as ReturnType<typeof setTimeout> | 0,
    wheelArmed: true,
    wheelIdleTimer: 0 as ReturnType<typeof setTimeout> | 0,
    prevWheelDelta: 0,
    touchStartY: 0,
    touchActive: false,
    introReady: false,
    reducedMotion: false,
    vw: typeof window !== 'undefined' ? window.innerWidth : 1440,
    vh: typeof window !== 'undefined' ? window.innerHeight : 900,
    W: 1440,
    H: 900,
    s: 1,
    ox: 0,
    oy: 0,
    mob: false,
  });

  const renderPos = useCallback((pos: number) => {
    const st = stateRef.current;
    const { vw, vh, W, s, ox, oy, mob } = st;

    const uA = clamp(pos);
    const uB = clamp(pos - 1);
    const uC = clamp(pos - 2);
    const uD = clamp(pos - 3);

    const a = cubic(sub(uA, 0, 0.63));
    const b = cubic(uB);
    const c = expo(uC);
    const d = quad(sub(uD, 0, 0.52));

    const Y0 = -vh * a;
    const Y1 = vh * (1 - a) - vh * b;
    const Y2 = vh * (1 - b) - vh * d;
    const Y3 = vh * (1 - d);

    // Move sections & hide offscreen
    const applySec = (el: HTMLElement | null, y: number) => {
      if (!el) return;
      el.style.transform = `translate3d(0, ${y}px, 0)`;
      el.style.visibility = Math.abs(y) >= vh - 0.5 ? 'hidden' : 'visible';
    };

    applySec(sec0Ref.current, Y0);
    applySec(sec1Ref.current, Y1);
    applySec(sec2Ref.current, Y2);
    applySec(sec3Ref.current, Y3);

    // Nav visibility (hero and opened card)
    const navOp = pos < 1.5 ? 1 - sub(uA, 0, 0.25) : c * (1 - sub(uD, 0, 0.2));
    if (navRef.current && st.introReady) {
      navRef.current.style.opacity = String(navOp);
      navRef.current.style.pointerEvents = navOp > 0.15 ? 'auto' : 'none';
    }
    setNavVisible(navOp > 0.25);

    // ===== SEGMENT A & B: Ring 1 + Box Front Lip =====
    const boxX = mob ? 121 : 108;
    const boxY = mob ? 377 : 24;
    const boxW = mob ? 340 : 888;

    const heroStoneX = mob ? 192 : 718;
    const heroStoneY = mob ? 420 : 470;
    const heroRingW = mob ? 347 : 809;

    const boxStoneX = boxX + (1020 / 2048) * boxW;
    const boxStoneY = boxY + (1059 / 2048) * boxW;
    const targetRingW = (721 / 1772) * boxW;

    const r = cubic(sub(uA, 0.03, 0.66));
    const curStoneX = lerp(heroStoneX, boxStoneX, r);
    const curStoneY = lerp(heroStoneY, boxStoneY + Y1 / s, r);
    const curRingW = lerp(heroRingW, targetRingW, r);

    if (ring1Ref.current) {
      if (pos < 2) {
        ring1Ref.current.style.visibility = 'visible';
        const sc = curRingW / 1000;
        const left = curStoneX - (1013 / 2048) * curRingW;
        const top = curStoneY - (800 / 2048) * curRingW;
        ring1Ref.current.style.transform = `translate3d(${left}px, ${top}px, 0) scale(${sc})`;
      } else {
        ring1Ref.current.style.visibility = 'hidden';
      }
    }

    if (ring1GlowRef.current && st.introReady) {
      ring1GlowRef.current.style.opacity = String(lerp(1, 0.5, r));
    }

    if (ring1ReflRef.current) {
      ring1ReflRef.current.style.opacity = String(0.32 * (1 - sub(r, 0, 0.33)));
    }

    if (boxLipRef.current) {
      const lipOp = pos < 2 ? sub(r, 0.8, 0.97) : 0;
      boxLipRef.current.style.opacity = String(lipOp);
      boxLipRef.current.style.visibility = lipOp > 0.001 ? 'visible' : 'hidden';
      boxLipRef.current.style.transform = `translate3d(${boxX}px, ${boxY + Y1 / s}px, 0)`;
      boxLipRef.current.style.width = `${boxW}px`;
      boxLipRef.current.style.height = `${boxW}px`;
    }

    // ===== SECTION 2: Headline & List =====
    const headVis = sub(uA, 0.585, 0.615);
    headlineLineRefs.current.forEach((el, i) => {
      if (!el) return;
      el.style.opacity = String(headVis);
      const fill = sub(uA, 0.6 + 0.06 * i, 0.76 + 0.06 * i);
      if (i === 3) {
        if (headlineLine4AccentRef.current) {
          headlineLine4AccentRef.current.style.color = lerpColor(GREY_RGB, ACCENT_RGB, fill);
        }
        if (headlineLine4InkRef.current) {
          headlineLine4InkRef.current.style.color = lerpColor(GREY_RGB, INK_RGB, fill);
        }
      } else {
        const targetRgb = i === 2 ? ACCENT_RGB : INK_RGB;
        el.style.color = lerpColor(GREY_RGB, targetRgb, fill);
      }
    });

    catItemRefs.current.forEach((el, i) => {
      if (!el) return;
      const p = cubic(sub(uA, 0.66 + 0.02 * i, 0.84 + 0.02 * i));
      el.style.opacity = String(p);
      el.style.transform = `translate3d(0, ${(1 - p) * 14}px, 0)`;
    });

    // ===== SECTION 3: Two Product Cards & Expansion (Segment C) =====
    const leftRect = mob
      ? { x: 16, y: 24, w: 358, h: 392 }
      : { x: 58, y: 40, w: 649, h: 820 };
    const rightRect = mob
      ? { x: 16, y: 428, w: 358, h: 392 }
      : { x: 734, y: 40, w: 647, h: 820 };

    if (cardLeftRef.current) {
      const shiftLeft = -(leftRect.x + leftRect.w + 40) * c;
      cardLeftRef.current.style.transform = `translate3d(${shiftLeft}px, 0, 0)`;
      cardLeftRef.current.style.opacity = String(1 - c);
      cardLeftRef.current.style.pointerEvents = c > 0.1 ? 'none' : 'auto';
    }

    const fullX = -ox / s;
    const fullY = -oy / s;
    const fullW = vw / s;
    const fullH = vh / s;

    const curRX = lerp(rightRect.x, fullX, c);
    const curRY = lerp(rightRect.y, fullY, c);
    const curRW = lerp(rightRect.w, fullW, c);
    const curRH = lerp(rightRect.h, fullH, c);

    if (cardRightRef.current) {
      cardRightRef.current.style.left = `${curRX}px`;
      cardRightRef.current.style.top = `${curRY}px`;
      cardRightRef.current.style.width = `${curRW}px`;
      cardRightRef.current.style.height = `${curRH}px`;
      cardRightRef.current.style.borderRadius = `${24 * (1 - c)}px`;
      cardRightRef.current.style.borderColor = `rgba(255,255,255,${0.2 * (1 - c)})`;
      cardRightRef.current.style.cursor = Math.abs(pos - 2) < 0.05 ? 'pointer' : 'default';
    }

    const titleOp = 1 - clamp(1.6 * c);
    if (cardLeftTitleRef.current) cardLeftTitleRef.current.style.opacity = String(titleOp);
    if (cardRightTitleRef.current) cardRightTitleRef.current.style.opacity = String(titleOp);

    const openStoneX = mob ? 195 : 720;
    const openStoneY = mob ? 440 : 470;
    const openPhotoW = mob ? 430 : 1000;

    if (cardRightPhotoRef.current) {
      const closedStoneFrameX = rightRect.x + rightRect.w / 2;
      const closedStoneFrameY = rightRect.y + rightRect.h * 0.6;
      const curStoneFrameX = lerp(closedStoneFrameX, openStoneX, c);
      const curStoneFrameY = lerp(closedStoneFrameY, openStoneY, c);
      const photoW = lerp(rightRect.w, openPhotoW, c);
      const photoLeft = curStoneFrameX - curRX - (490 / 1024) * photoW;
      const photoTop = curStoneFrameY - curRY - (618 / 1024) * photoW;

      cardRightPhotoRef.current.style.width = `${photoW}px`;
      cardRightPhotoRef.current.style.height = `${photoW}px`;
      cardRightPhotoRef.current.style.left = `${photoLeft}px`;
      cardRightPhotoRef.current.style.top = `${photoTop}px`;
      cardRightPhotoRef.current.style.opacity = String(1 - sub(uD, 0, 0.03));
    }

    if (cardOpenedActionsRef.current) {
      const actOp = sub(uC, 0.65, 1) * (1 - sub(uD, 0, 0.1));
      cardOpenedActionsRef.current.style.opacity = String(actOp);
      cardOpenedActionsRef.current.style.pointerEvents = actOp > 0.3 ? 'auto' : 'none';
    }

    // ===== SEGMENT D: Ring 2 -> Hand + Section 4 Copy =====
    const handH = mob ? 560 : 1010;
    const handW = (1360 * handH) / 2048;
    const handFinalX = mob ? -10 : -20;
    const handFinalY = mob ? 360 : -40;
    const armX = (602 / 1360) * handW;
    const armY = handH;

    const rise = cubic(sub(uD, 0.06, 0.5));
    const e = inout(sub(uD, 0.64, 0.86));
    const handScale = lerp(0.8, 1, e);
    const shiftX0 = W / 2 - (handFinalX + armX);
    const handTx = shiftX0 * (1 - e);
    const handTy = (1 - rise) * (mob ? 260 : 360);

    if (handWrapRef.current) {
      handWrapRef.current.style.left = `${handFinalX}px`;
      handWrapRef.current.style.top = `${handFinalY}px`;
      handWrapRef.current.style.width = `${handW}px`;
      handWrapRef.current.style.height = `${handH}px`;
      handWrapRef.current.style.transformOrigin = `${armX}px ${armY}px`;
      handWrapRef.current.style.transform = `translate3d(${handTx}px, ${handTy}px, 0) scale(${handScale})`;
    }

    const land = sub(uD, 0.5, 0.56);
    if (handRingedRef.current) {
      handRingedRef.current.style.opacity = String(land);
    }

    // Ring 2 flight onto ring finger
    const ring2StartW = ((676 * 2) / 1732) * openPhotoW;
    const startStoneX = openStoneX;
    const startStoneY = openStoneY + Y2 / s;

    const stoneLocalDx = (856 / 1360) * handW - armX;
    const stoneLocalDy = (782 / 2048) * handH - armY;
    const handStoneFrameX = handFinalX + handTx + armX + stoneLocalDx * handScale;
    const handStoneFrameY = handFinalY + handTy + armY + stoneLocalDy * handScale + Y3 / s;
    const handStoneW = (80 / 1360) * handW * handScale;
    const ring2EndW = handStoneW / (700 / 2048);

    const tFlight = cubic(sub(uD, 0, 0.52));
    const r2StoneX = lerp(startStoneX, handStoneFrameX, tFlight);
    const r2StoneY = lerp(startStoneY, handStoneFrameY, tFlight);
    const r2W = lerp(ring2StartW, ring2EndW, tFlight);
    const r2Op = uD > 0 ? Math.min(sub(uD, 0, 0.025), 1 - land) : 0;

    if (ring2Ref.current) {
      if (r2Op > 0.001) {
        const r2Left = r2StoneX - (1016 / 2048) * r2W;
        const r2Top = r2StoneY - (997 / 2048) * r2W;
        ring2Ref.current.style.visibility = 'visible';
        ring2Ref.current.style.opacity = String(r2Op);
        ring2Ref.current.style.width = `${r2W}px`;
        ring2Ref.current.style.height = `${r2W}px`;
        ring2Ref.current.style.transform = `translate3d(${r2Left}px, ${r2Top}px, 0)`;
      } else {
        ring2Ref.current.style.visibility = 'hidden';
        ring2Ref.current.style.opacity = '0';
      }
    }

    // Section 4 Copy stagger
    const applyCopy = (el: HTMLElement | null, a0: number, b0: number) => {
      if (!el) return;
      const p = cubic(sub(uD, a0, b0));
      el.style.opacity = String(p);
      el.style.transform = `translate3d(0, ${(1 - p) * 24}px, 0)`;
    };
    applyCopy(s4TitleRef.current, 0.8, 0.92);
    applyCopy(s4ParaRef.current, 0.83, 0.95);
    applyCopy(s4BtnsRef.current, 0.86, 0.98);
    applyCopy(s4RuleRef.current, 0.88, 1.0);
  }, []);

  // Layout computation on resize
  const updateLayout = useCallback(() => {
    const st = stateRef.current;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mob = vw < 820 || vw < vh * 0.9;
    const W = mob ? 390 : 1440;
    const H = mob ? 844 : 900;
    const s = Math.min(vw / W, vh / H);
    const ox = (vw - W * s) / 2;
    const oy = (vh - H * s) / 2;

    st.vw = vw;
    st.vh = vh;
    st.mob = mob;
    st.W = W;
    st.H = H;
    st.s = s;
    st.ox = ox;
    st.oy = oy;

    setIsMobile(mob);
    document.documentElement.style.setProperty('--s', String(s));
    document.body.classList.toggle('mob', mob);

    const applyFrame = (el: HTMLDivElement | null) => {
      if (!el) return;
      el.style.width = `${W}px`;
      el.style.height = `${H}px`;
      el.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`;
    };

    applyFrame(frame0Ref.current);
    applyFrame(frame1Ref.current);
    applyFrame(frame2Ref.current);
    applyFrame(frame3Ref.current);
    applyFrame(frameTopRef.current);

    renderPos(st.pos);
  }, [renderPos]);

  // Step transition runner (linear pos tween; easing inside renderPos)
  const startStepTo = useCallback(
    (nextInt: number) => {
      const st = stateRef.current;
      const clampedTarget = clamp(Math.round(nextInt), 0, 4);
      if (clampedTarget === st.pos && !st.animating) return;

      if (st.reducedMotion) {
        st.pos = clampedTarget;
        st.target = clampedTarget;
        st.animating = false;
        setCurrentStep(clampedTarget);
        renderPos(clampedTarget);
        return;
      }

      const startPos = st.pos;
      const diff = clampedTarget - startPos;
      if (Math.abs(diff) < 0.0001) return;

      // Sum exact segment durations if jumping multiple steps via nav click
      let totalDur = 0;
      const lo = Math.min(startPos, clampedTarget);
      const hi = Math.max(startPos, clampedTarget);
      for (let seg = 0; seg < 4; seg++) {
        const overlap = Math.max(0, Math.min(hi, seg + 1) - Math.max(lo, seg));
        if (overlap > 0) {
          totalDur += overlap * SEG_DURATIONS[seg];
        }
      }
      // Cap direct nav jump duration slightly for responsiveness while keeping 1-step exact
      const isSingleStep = Math.abs(diff) <= 1.01;
      const durationMs = (isSingleStep ? totalDur : Math.min(totalDur, 1.85)) * 1000;

      if (st.rafId) cancelAnimationFrame(st.rafId);
      st.from = startPos;
      st.to = clampedTarget;
      st.target = clampedTarget;
      st.duration = Math.max(durationMs, 100);
      st.startTime = performance.now();
      st.lastStepStart = st.startTime;
      st.animating = true;
      setCurrentStep(clampedTarget);

      const tick = (now: number) => {
        const elapsed = now - st.startTime;
        const frac = clamp(elapsed / st.duration);
        st.pos = lerp(st.from, st.to, frac);
        renderPos(st.pos);

        if (frac < 1) {
          st.rafId = requestAnimationFrame(tick);
        } else {
          st.pos = st.to;
          st.animating = false;
          st.rafId = 0;
          renderPos(st.pos);

          // Process 1-deep queued direction respecting minimum 1.1s window
          if (st.queuedDir !== 0) {
            const dir = st.queuedDir;
            st.queuedDir = 0;
            const wait = Math.max(0, 1100 - (performance.now() - st.lastStepStart));
            if (wait <= 10) {
              startStepTo(st.pos + dir);
            } else {
              if (st.queueTimer) clearTimeout(st.queueTimer);
              st.queueTimer = setTimeout(() => {
                st.queueTimer = 0;
                if (!st.animating) startStepTo(st.pos + dir);
              }, wait);
            }
          }
        }
      };

      st.rafId = requestAnimationFrame(tick);
    },
    [renderPos]
  );

  const requestStepDir = useCallback(
    (dir: -1 | 1) => {
      const st = stateRef.current;
      if (!st.introReady) return;
      const now = performance.now();
      const base = st.animating ? st.to : st.pos;
      const candidate = clamp(Math.round(base) + dir, 0, 4);
      if (candidate === Math.round(base)) return;

      const cooldownRemaining = 1100 - (now - st.lastStepStart);

      if (st.animating || cooldownRemaining > 0) {
        st.queuedDir = dir;
        if (!st.animating && cooldownRemaining > 0 && !st.queueTimer) {
          st.queueTimer = setTimeout(() => {
            st.queueTimer = 0;
            const d = st.queuedDir;
            st.queuedDir = 0;
            if (d !== 0 && !st.animating) {
              startStepTo(st.pos + d);
            }
          }, cooldownRemaining);
        }
        return;
      }

      startStepTo(st.pos + dir);
    },
    [startStepTo]
  );

  // Load intro (Web Animations API)
  useEffect(() => {
    const st = stateRef.current;
    st.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    updateLayout();

    const finishImmediately = () => {
      if (st.introReady) return;
      st.introReady = true;
      setIntroDone(true);
      [
        navRef.current,
        taglineRef.current,
        scrollBtnRef.current,
        heroCtaRef.current,
        ring1InnerRef.current,
        ring1GlowRef.current,
        ghostRef.current,
      ].forEach((el) => {
        if (!el) return;
        el.getAnimations?.().forEach((anim) => anim.cancel());
        el.style.opacity = '1';
      });
      if (ring1InnerRef.current) {
        ring1InnerRef.current.style.transform = 'translateY(0)';
        ring1InnerRef.current.style.filter = 'brightness(1)';
      }
      if (ring1GlowRef.current) {
        ring1GlowRef.current.style.transform = 'translate(-50%, -50%) scale(1)';
      }
      renderPos(st.pos);
    };

    if (st.reducedMotion) {
      finishImmediately();
      return;
    }

    // Set initial hidden states before intro starts
    [
      navRef.current,
      taglineRef.current,
      scrollBtnRef.current,
      heroCtaRef.current,
      ring1InnerRef.current,
      ring1GlowRef.current,
      ghostRef.current,
    ].forEach((el) => {
      if (el) el.style.opacity = '0';
    });

    let cancelled = false;
    const preloadAsset = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.src = src;
        if (img.decode) {
          img.decode().then(resolve).catch(resolve);
        } else {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        }
      });

    const readyPromise = Promise.race([
      Promise.all([
        document.fonts?.ready.catch(() => undefined) ?? Promise.resolve(),
        ...Object.values(STAGE_ASSETS).map(preloadAsset),
      ]),
      new Promise<void>((resolve) => setTimeout(resolve, 4000)),
    ]);

    readyPromise.then(() => {
      if (cancelled) return;
      const anims: Animation[] = [];

      const run = (
        el: HTMLElement | null,
        keyframes: Keyframe[],
        options: KeyframeAnimationOptions
      ) => {
        if (!el || !el.animate) return;
        anims.push(el.animate(keyframes, { fill: 'forwards', ...options }));
      };

      run(navRef.current, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 320,
        delay: 60,
        easing: 'ease-out',
      });
      run(taglineRef.current, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 320,
        delay: 100,
        easing: 'ease-out',
      });
      run(scrollBtnRef.current, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 320,
        delay: 140,
        easing: 'ease-out',
      });
      run(heroCtaRef.current, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 320,
        delay: 180,
        easing: 'ease-out',
      });
      run(ring1InnerRef.current, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 170,
        delay: 450,
        easing: 'linear',
      });
      run(
        ring1InnerRef.current,
        [
          { transform: 'translateY(8.5%)', filter: 'brightness(0.6)' },
          { transform: 'translateY(0)', filter: 'brightness(1)' },
        ],
        {
          duration: 620,
          delay: 600,
          easing: 'cubic-bezier(0.33, 1, 0.68, 1)',
        }
      );
      run(
        ring1GlowRef.current,
        [
          { opacity: 0, transform: 'translate(-50%, -50%) scale(0.85)' },
          { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
        ],
        {
          duration: 780,
          delay: 450,
          easing: 'cubic-bezier(0.33, 1, 0.68, 1)',
        }
      );
      run(ghostRef.current, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 600,
        delay: 550,
        easing: 'ease-out',
      });

      const failsafe = setTimeout(finishImmediately, 2500);
      Promise.all(anims.map((a) => a.finished.catch(() => undefined))).then(() => {
        clearTimeout(failsafe);
        if (!cancelled) finishImmediately();
      });
    });

    return () => {
      cancelled = true;
    };
  }, [renderPos, updateLayout]);

  // Resize listener
  useEffect(() => {
    window.addEventListener('resize', updateLayout);
    return () => window.removeEventListener('resize', updateLayout);
  }, [updateLayout]);

  // Input listeners (Wheel, Touch, Keyboard) — only active when stage is shown and no modal/store is open
  useEffect(() => {
    if (!active || paused) return;

    const st = stateRef.current;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!st.introReady) return;

      const delta = e.deltaY;
      const absDelta = Math.abs(delta);

      if (st.wheelIdleTimer) clearTimeout(st.wheelIdleTimer);
      st.wheelIdleTimer = setTimeout(() => {
        st.wheelArmed = true;
        st.prevWheelDelta = 0;
      }, 300);

      // Re-arm on spike through trackpad inertia
      if (
        !st.wheelArmed &&
        absDelta >= 20 &&
        absDelta > Math.abs(st.prevWheelDelta) * 1.8 &&
        performance.now() - st.lastStepStart >= 600
      ) {
        st.wheelArmed = true;
      }

      if (st.wheelArmed && absDelta > 4) {
        st.wheelArmed = false;
        requestStepDir(delta > 0 ? 1 : -1);
      }

      st.prevWheelDelta = delta;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      st.touchStartY = e.touches[0].clientY;
      st.touchActive = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (st.touchActive) e.preventDefault();
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!st.touchActive) return;
      st.touchActive = false;
      if (!st.introReady || e.changedTouches.length === 0) return;
      const dy = st.touchStartY - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 40) {
        requestStepDir(dy > 0 ? 1 : -1);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!st.introReady) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        requestStepDir(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        requestStepDir(-1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active, paused, requestStepDir]);

  // Cleanup RAF on unmount
  useEffect(() => {
    const st = stateRef.current;
    return () => {
      if (st.rafId) cancelAnimationFrame(st.rafId);
      if (st.queueTimer) clearTimeout(st.queueTimer);
      if (st.wheelIdleTimer) clearTimeout(st.wheelIdleTimer);
    };
  }, []);

  const handleOpenOvalCard = () => {
    const st = stateRef.current;
    if (!st.introReady) return;
    if (Math.abs(st.pos - 2) < 0.05 && !st.animating) {
      startStepTo(3);
    }
  };

  // Card photo positioning in closed state
  const leftCardRect = isMobile
    ? { x: 16, y: 24, w: 358, h: 392 }
    : { x: 58, y: 40, w: 649, h: 820 };
  const haloPhotoLeft = leftCardRect.w / 2 - (516 / 1024) * leftCardRect.w;
  const haloPhotoTop = leftCardRect.h * 0.6 - (644 / 1024) * leftCardRect.w;

  const isLightStep = currentStep === 1 || currentStep === 4;

  return (
    <div
      className="sapheira-stage"
      style={{
        display: active ? 'block' : 'none',
      }}
    >
      {/* ===== SECTION 1: HERO (DARK) ===== */}
      <section ref={sec0Ref} className="sapheira-sec sec-dark" aria-label="سافيرا — خاتم الياقوت الأزرق">
        <div ref={frame0Ref} className="sapheira-frame">
          {/* Ghost word behind ring */}
          <div
            ref={ghostRef}
            className="sapheira-ghost font-ruqaa absolute left-0 right-0 text-center font-bold pointer-events-none select-none"
            dir="rtl"
            style={{
              top: isMobile ? 236 : 96,
              fontSize: isMobile ? 78 : 196,
              lineHeight: 1.05,
              letterSpacing: '-0.01em',
            }}
          >
            الياقوت
          </div>

          {/* Vertical tagline on right */}
          <div
            ref={taglineRef}
            className="absolute flex flex-col items-center pointer-events-none"
            style={{
              left: isMobile ? 356 : 1362,
              top: isMobile ? 290 : 206,
              width: 24,
              gap: isMobile ? 14 : 24,
            }}
          >
            <div
              style={{
                width: 1,
                height: isMobile ? 46 : 76,
                background: 'rgba(255,255,255,0.8)',
              }}
            />
            <span
              className="font-ruqaa text-white/85 whitespace-nowrap"
              dir="rtl"
              style={{
                writingMode: 'vertical-rl',
                fontSize: isMobile ? 12 : 16,
                letterSpacing: '0.04em',
              }}
            >
              ياقوت أزرق نادر، صُنع لأجلك
            </span>
          </div>

          {/* Round scroll-down button */}
          <button
            ref={scrollBtnRef}
            type="button"
            onClick={() => startStepTo(1)}
            aria-label="الانتقال إلى القسم التالي"
            className="absolute rounded-full flex items-center justify-center border border-white/85 text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
            style={{
              left: isMobile ? 20 : 57,
              top: isMobile ? 560 : 551,
              width: isMobile ? 46 : 64,
              height: isMobile ? 46 : 64,
            }}
          >
            <svg
              width={isMobile ? 17 : 22}
              height={isMobile ? 17 : 22}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="4" x2="12" y2="19" />
              <polyline points="6 13 12 19 18 13" />
            </svg>
          </button>

          {/* Hero primary CTA: Add to Cart */}
          <button
            ref={heroCtaRef}
            type="button"
            onClick={() => onQuickAdd(SIGNATURE_OVAL, false)}
            className="font-ruqaa absolute rounded-full border border-white/80 text-white hover:bg-white hover:text-[#020610] transition-colors duration-300 cursor-pointer flex items-center justify-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white"
            dir="rtl"
            style={{
              left: isMobile ? 105 : 612,
              top: isMobile ? 700 : 750,
              width: isMobile ? 180 : 216,
              height: isMobile ? 46 : 53,
              fontSize: isMobile ? 17 : 21,
            }}
          >
            أضف إلى السلة
          </button>
        </div>
      </section>

      {/* ===== SECTION 2: RING BOX + HEADLINE (LIGHT) ===== */}
      <section ref={sec1Ref} className="sapheira-sec sec-light" aria-label="تألق باللون الأزرق الملكي">
        <div ref={frame1Ref} className="sapheira-frame">
          {/* 9-item interactive category list */}
          <nav
            aria-label="أقسام المجوهرات"
            className="absolute flex flex-col"
            dir="rtl"
            style={{
              left: isMobile ? 18 : 52,
              top: isMobile ? 404 : 196,
              fontSize: isMobile ? 13 : 18,
              color: 'var(--ink)',
            }}
          >
            {SECTION2_CATEGORIES.map((item, idx) => (
              <button
                key={item.labelAr}
                ref={(el) => {
                  catItemRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => {
                  if (item.action === 'care') {
                    onOpenCare();
                  } else {
                    onOpenStore(item.category);
                  }
                }}
                className="group flex items-center text-right cursor-pointer bg-transparent border-0 p-0 hover:text-[#1e3a8a] transition-colors focus-visible:outline-2 focus-visible:outline-[#1e3a8a]"
                style={{
                  height: isMobile ? 32 : 58,
                  gap: isMobile ? 0 : 16,
                  opacity: 0,
                }}
              >
                <span
                  className="font-ruqaa whitespace-nowrap"
                  style={{ width: isMobile ? 'auto' : 195 }}
                >
                  {item.labelAr}
                </span>
                {!isMobile && (
                  <span
                    className="inline-block transition-all duration-300 group-hover:w-24 group-hover:bg-[#1e3a8a]"
                    style={{
                      width: 73,
                      height: 1,
                      background: 'rgba(7,13,28,0.55)',
                    }}
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Open Navy Velvet Ring Box */}
          <img
            src={STAGE_ASSETS.box}
            alt="علبة خاتم سافيرا من المخمل الكحلي"
            referrerPolicy="no-referrer"
            className="absolute pointer-events-none select-none"
            style={{
              left: isMobile ? 121 : 108,
              top: isMobile ? 377 : 24,
              width: isMobile ? 340 : 888,
              height: isMobile ? 340 : 888,
              objectFit: 'contain',
            }}
          />

          {/* Giant Ruq'ah Arabic Headline filling line-by-line */}
          <div
            className="font-ruqaa font-bold absolute select-none pointer-events-none text-right"
            dir="rtl"
            style={{
              left: isMobile ? 22 : 858,
              top: isMobile ? 64 : 154,
              width: isMobile ? 346 : 530,
              fontSize: isMobile ? 54 : 104,
              lineHeight: 0.96,
              transform: 'scaleY(1.08)',
              transformOrigin: 'top right',
            }}
          >
            <div
              ref={(el) => {
                headlineLineRefs.current[0] = el;
              }}
              style={{ opacity: 0, color: '#b9c0cf' }}
            >
              تألّقٌ
            </div>
            <div
              ref={(el) => {
                headlineLineRefs.current[1] = el;
              }}
              style={{ opacity: 0, color: '#b9c0cf' }}
            >
              استثنائي
            </div>
            <div
              ref={(el) => {
                headlineLineRefs.current[2] = el;
              }}
              style={{ opacity: 0, color: '#b9c0cf' }}
            >
              بزرقةِ
            </div>
            <div
              ref={(el) => {
                headlineLineRefs.current[3] = el;
              }}
              style={{ opacity: 0 }}
            >
              <span ref={headlineLine4AccentRef} style={{ color: '#b9c0cf' }}>
                الملوك
              </span>
              <span ref={headlineLine4InkRef} style={{ color: '#b9c0cf' }}>
                {' '}
                لأجلك
              </span>
            </div>
            <div
              ref={(el) => {
                headlineLineRefs.current[4] = el;
              }}
              style={{ opacity: 0, color: '#b9c0cf' }}
            >
              وحدكِ.
            </div>
          </div>
        </div>
      </section>

      {/* ===== SECTION 3: TWO PRODUCT CARDS (DARK) ===== */}
      <section ref={sec2Ref} className="sapheira-sec sec-dark" aria-label="تشكيلة الخواتم الأيقونية">
        <div ref={frame2Ref} className="sapheira-frame">
          {/* Left Card: Royal Halo */}
          <div
            ref={cardLeftRef}
            onClick={() => onSelectProduct(ROYAL_HALO)}
            role="button"
            tabIndex={0}
            aria-label="عرض تفاصيل خاتم رويال بالهالة الماسية"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectProduct(ROYAL_HALO);
              }
            }}
            className="absolute overflow-hidden cursor-pointer group focus-visible:outline-2 focus-visible:outline-white"
            style={{
              left: leftCardRect.x,
              top: leftCardRect.y,
              width: leftCardRect.w,
              height: leftCardRect.h,
              background: 'var(--card-bg)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: 24,
            }}
          >
            <div
              className="sapheira-card-photo absolute pointer-events-none transition-transform duration-500 group-hover:scale-[1.03]"
              style={{
                width: leftCardRect.w,
                height: leftCardRect.w,
                left: haloPhotoLeft,
                top: haloPhotoTop,
                backgroundImage: `url("${STAGE_ASSETS.cards}")`,
                backgroundPosition: '0 0',
              }}
            />
            <div
              ref={cardLeftTitleRef}
              dir="rtl"
              className="absolute left-0 right-0 text-center pointer-events-none"
              style={{ top: isMobile ? 34 : 56 }}
            >
              <h3
                className="font-ruqaa font-bold text-white m-0"
                style={{ fontSize: isMobile ? 36 : 56, lineHeight: 1.15 }}
              >
                رويال
              </h3>
              <div
                className="font-body text-white/85"
                style={{
                  marginTop: isMobile ? 8 : 16,
                  fontSize: isMobile ? 12 : 14,
                  letterSpacing: '0.16em',
                }}
              >
                تصميم الهالة الماسية · {formatEGP(ROYAL_HALO.priceEGP)}
              </div>
            </div>
          </div>

          {/* Right Card: Oval Cut (expands to full screen on C) */}
          <div
            ref={cardRightRef}
            role="button"
            tabIndex={0}
            aria-label="افتح خاتم القطع البيضاوي"
            onClick={handleOpenOvalCard}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleOpenOvalCard();
              }
            }}
            className="absolute overflow-hidden focus-visible:outline-2 focus-visible:outline-white"
            style={{
              left: isMobile ? 16 : 734,
              top: isMobile ? 428 : 40,
              width: isMobile ? 358 : 647,
              height: isMobile ? 392 : 820,
              background: 'var(--card-bg)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: 24,
            }}
          >
            <div
              ref={cardRightPhotoRef}
              className="sapheira-card-photo absolute pointer-events-none"
              style={{
                backgroundImage: `url("${STAGE_ASSETS.cards}")`,
                backgroundPosition: '100% 0',
              }}
            />
            <div
              ref={cardRightTitleRef}
              dir="rtl"
              className="absolute left-0 right-0 text-center pointer-events-none"
              style={{ top: isMobile ? 34 : 56 }}
            >
              <h3
                className="font-ruqaa font-bold text-white m-0"
                style={{ fontSize: isMobile ? 36 : 56, lineHeight: 1.15 }}
              >
                القطع البيضاوي
              </h3>
              <div
                className="font-body text-white/85"
                style={{
                  marginTop: isMobile ? 8 : 16,
                  fontSize: isMobile ? 12 : 14,
                  letterSpacing: '0.16em',
                }}
              >
                سوليتير ياقوت ملكي · {formatEGP(SIGNATURE_OVAL.priceEGP)}
              </div>
            </div>
          </div>

          {/* Subtle floating purchase bar when card is opened at pos = 3 */}
          <div
            ref={cardOpenedActionsRef}
            dir="rtl"
            className="absolute left-0 right-0 flex items-center justify-center gap-4"
            style={{
              bottom: isMobile ? 54 : 52,
              opacity: 0,
              pointerEvents: 'none',
            }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickAdd(SIGNATURE_OVAL, false);
              }}
              className="font-ruqaa px-7 py-3 rounded-full border border-white/80 text-white hover:bg-white hover:text-[#020610] transition-colors cursor-pointer whitespace-nowrap"
              style={{ fontSize: isMobile ? 15 : 19 }}
            >
              أضف للسلة — {formatEGP(SIGNATURE_OVAL.priceEGP)}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                startStepTo(4);
              }}
              className="font-body px-5 py-3 rounded-full bg-white/10 text-white/90 hover:bg-white/20 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap"
              style={{ fontSize: isMobile ? 12 : 14 }}
            >
              <span>شاهد الخاتم على اليد</span>
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ===== SECTION 4: RING ON THE HAND (LIGHT) ===== */}
      <section ref={sec3Ref} className="sapheira-sec sec-light" aria-label="سافيرا — خلود الحرفية">
        <div ref={frame3Ref} className="sapheira-frame">
          {/* Hand container: bare hand underneath, ringed hand crossfades on top */}
          <div ref={handWrapRef} className="absolute pointer-events-none select-none">
            <img
              src={STAGE_ASSETS.handBare}
              alt="يد أنثوية مرفوعة"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-contain"
            />
            <img
              ref={handRingedRef}
              src={STAGE_ASSETS.hand}
              alt="يد ترتدي خاتم سافيرا بالياقوت الأزرق"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-contain"
              style={{ opacity: 0 }}
            />
          </div>

          {/* Arabic Copy Block */}
          <div
            dir="rtl"
            className="absolute text-right"
            style={{
              left: isMobile ? 22 : 820,
              top: isMobile ? 54 : 268,
              width: isMobile ? 346 : 450,
              color: 'var(--ink)',
            }}
          >
            <h2
              ref={s4TitleRef}
              className="font-ruqaa font-bold m-0"
              style={{
                fontSize: isMobile ? 48 : 78,
                lineHeight: 1.05,
                opacity: 0,
              }}
            >
              سافيرا
            </h2>
            <p
              ref={s4ParaRef}
              className="font-body m-0"
              style={{
                marginTop: isMobile ? 14 : 24,
                fontSize: isMobile ? 14 : 17,
                lineHeight: isMobile ? 1.65 : 1.75,
                color: 'var(--body-copy)',
                opacity: 0,
              }}
            >
              زرقة نادرة وتصميم خالد يأسر الأنظار. تجمع دار سافيرا بين أندر أحجار الياقوت السيلاني
              الطبيعي وأرقى فنون الصياغة اليدوية، لتبدع مجوهرات مرصعة بالبلاتين والألماس تخلّد أجمل
              لحظات حياتك — متوفرة في مصر بضمان مدى الحياة وشحن مؤمّن.
            </p>
            <div
              ref={s4BtnsRef}
              className="flex flex-wrap items-center gap-4"
              style={{
                marginTop: isMobile ? 18 : 34,
                opacity: 0,
              }}
            >
              <button
                type="button"
                onClick={() => onQuickAdd(SIGNATURE_OVAL, true)}
                className="font-ruqaa rounded-full text-white cursor-pointer border-0 transition-all hover:brightness-110 flex items-center justify-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#1e3a8a]"
                style={{
                  width: isMobile ? 142 : 178,
                  height: isMobile ? 42 : 52,
                  background: 'var(--gold)',
                  fontSize: isMobile ? 16 : 20,
                }}
              >
                اشتري الآن
              </button>
              <button
                type="button"
                onClick={() => onOpenStore('all')}
                className="font-ruqaa bg-transparent border border-[#070d1c]/30 text-[#070d1c] hover:bg-[#070d1c] hover:text-white rounded-full cursor-pointer transition-colors flex items-center justify-center gap-2 whitespace-nowrap px-5"
                style={{
                  height: isMobile ? 42 : 52,
                  fontSize: isMobile ? 15 : 18,
                }}
              >
                <Store className="w-4 h-4" />
                <span>تصفح المتجر الكامل</span>
              </button>
            </div>
          </div>

          {/* Hairline rule */}
          <div
            ref={s4RuleRef}
            className="absolute"
            style={{
              left: isMobile ? 22 : 820,
              top: isMobile ? 356 : 756,
              width: isMobile ? 160 : 450,
              height: 1,
              background: 'var(--ink)',
              opacity: 0,
            }}
          />
        </div>
      </section>

      {/* ===== TOP TRAVELLING LAYER (Ring 1, Box Front Lip, Ring 2) ===== */}
      <div className="sapheira-top">
        <div ref={frameTopRef} className="sapheira-frame">
          {/* Ring 1 (Hero -> Box) */}
          <div
            ref={ring1Ref}
            className="absolute top-0 left-0"
            style={{
              width: 1000,
              height: 1000,
              transformOrigin: '0 0',
              willChange: 'transform',
            }}
          >
            <div ref={ring1GlowRef} className="sapheira-glow" />
            <div
              ref={ring1InnerRef}
              className="relative w-full h-full"
              style={{ willChange: 'transform, opacity, filter' }}
            >
              <img
                ref={ring1ReflRef}
                src={STAGE_ASSETS.ring}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="sapheira-reflection"
              />
              <img
                src={STAGE_ASSETS.ring}
                alt="خاتم سافيرا من الياقوت الأزرق الملكي"
                referrerPolicy="no-referrer"
                className="relative w-full h-full object-contain"
              />
            </div>
          </div>

          {/* Box front lip clipped at 57.6% so ring sinks INTO the velvet slot */}
          <img
            ref={boxLipRef}
            src={STAGE_ASSETS.box}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="sapheira-box-lip absolute top-0 left-0 object-contain"
            style={{ opacity: 0, visibility: 'hidden', willChange: 'transform, opacity' }}
          />

          {/* Ring 2 (Opened Card -> Hand) */}
          <img
            ref={ring2Ref}
            src={STAGE_ASSETS.oval}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute top-0 left-0 object-contain"
            style={{ opacity: 0, visibility: 'hidden', willChange: 'transform, opacity' }}
          />
        </div>
      </div>

      {/* ===== FIXED TOP NAV (Hero & Opened Card) ===== */}
      <header
        ref={navRef}
        dir="rtl"
        className="sapheira-nav"
        style={{
          height: isMobile ? 'calc(96px * var(--s))' : 'calc(92px * var(--s))',
        }}
      >
        {/* Brand Logo */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            startStepTo(0);
          }}
          className="font-ruqaa font-bold text-white flex items-center no-underline whitespace-nowrap"
          style={{
            position: 'absolute',
            right: isMobile ? 'calc(20px * var(--s))' : 'calc(46px * var(--s))',
            top: isMobile ? 'calc(32px * var(--s))' : 'calc(46px * var(--s))',
            transform: 'translateY(-50%)',
            fontSize: isMobile ? 'calc(24px * var(--s))' : 'calc(36px * var(--s))',
            gap: '0.35em',
          }}
        >
          <svg
            viewBox="0 0 24 24"
            style={{ width: '0.8em', height: '0.8em', fill: '#ffffff', flexShrink: 0 }}
            aria-hidden="true"
          >
            <path d="M12 1l3 5-3 5-3-5zM12 13l3 5-3 5-3-5zM1 12l5-3 5 3-5 3zM13 12l5-3 5 3-5 3z" />
          </svg>
          <span>سافيرا</span>
        </a>

        {/* Centered 5 Links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="flex items-center justify-center"
          style={{
            position: 'absolute',
            left: '50%',
            top: isMobile ? 'calc(70px * var(--s))' : 'calc(46px * var(--s))',
            transform: 'translate(-50%, -50%)',
            gap: isMobile ? 'calc(18px * var(--s))' : 'calc(54px * var(--s))',
            fontSize: isMobile ? 'calc(14px * var(--s))' : 'calc(22px * var(--s))',
          }}
        >
          {[
            { label: 'الرئيسية', action: () => startStepTo(0), active: currentStep === 0 },
            { label: 'المتجر', action: () => onOpenStore('all'), active: false },
            { label: 'الأحجار', action: () => startStepTo(2), active: currentStep === 2 || currentStep === 3 },
            { label: 'قصتنا', action: () => startStepTo(4), active: currentStep === 4 },
            { label: 'العناية', action: () => onOpenCare(), active: false },
          ].map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={link.action}
              className={`font-ruqaa bg-transparent border-0 p-0 text-white cursor-pointer whitespace-nowrap transition-opacity duration-200 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-white ${
                link.active ? 'opacity-100' : 'opacity-80'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Left Action Icons (Search + Cart Bag) */}
        <div
          className="flex items-center"
          style={{
            position: 'absolute',
            left: isMobile ? 'calc(20px * var(--s))' : 'calc(46px * var(--s))',
            top: isMobile ? 'calc(32px * var(--s))' : 'calc(46px * var(--s))',
            transform: 'translateY(-50%)',
            gap: isMobile ? 'calc(8px * var(--s))' : 'calc(12px * var(--s))',
          }}
        >
          <button
            type="button"
            onClick={() => onOpenStore('all', true)}
            aria-label="البحث في متجر سافيرا"
            className="rounded-full border border-white/85 text-white flex items-center justify-center bg-transparent hover:bg-white/10 transition-colors cursor-pointer"
            style={{
              width: isMobile ? 'calc(32px * var(--s))' : 'calc(42px * var(--s))',
              height: isMobile ? 'calc(32px * var(--s))' : 'calc(42px * var(--s))',
            }}
          >
            <Search
              strokeWidth={2}
              style={{
                width: '46%',
                height: '46%',
              }}
            />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="حقيبة التسوق"
            className="relative rounded-full border border-white/85 text-white flex items-center justify-center bg-transparent hover:bg-white/10 transition-colors cursor-pointer"
            style={{
              width: isMobile ? 'calc(32px * var(--s))' : 'calc(42px * var(--s))',
              height: isMobile ? 'calc(32px * var(--s))' : 'calc(42px * var(--s))',
            }}
          >
            <ShoppingBag
              strokeWidth={2}
              style={{
                width: '46%',
                height: '46%',
              }}
            />
            {cartCount > 0 && (
              <span
                className="font-body tabular-nums absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#b89b5e] text-white text-[11px] font-bold flex items-center justify-center"
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* ===== DISCREET FLOATING STORE & CART SHORTCUT WHEN MAIN NAV IS FADED OUT ===== */}
      {introDone && !navVisible && (
        <div
          dir="rtl"
          className="fixed top-4 left-4 z-10 flex items-center gap-2 transition-opacity duration-300"
        >
          <button
            type="button"
            onClick={() => onOpenStore('all')}
            className={`font-ruqaa px-4 py-2 rounded-full text-sm border transition-colors cursor-pointer flex items-center gap-2 ${
              isLightStep
                ? 'border-[#070d1c]/25 bg-[#e9edf5]/90 text-[#070d1c] hover:bg-[#070d1c] hover:text-white'
                : 'border-white/25 bg-[#020610]/85 text-white hover:bg-white hover:text-[#020610]'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>المتجر</span>
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="حقيبة التسوق"
            className={`relative w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              isLightStep
                ? 'border-[#070d1c]/25 bg-[#e9edf5]/90 text-[#070d1c] hover:bg-[#070d1c] hover:text-white'
                : 'border-white/25 bg-[#020610]/85 text-white hover:bg-white hover:text-[#020610]'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="font-body tabular-nums absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#b89b5e] text-white text-[11px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      )}

      {/* ===== MINIMAL STEP PROGRESS RAIL ===== */}
      {introDone && (
        <div
          aria-label="مراحل رحلة الخاتم"
          className="fixed left-3.5 sm:left-5 top-1/2 -translate-y-1/2 z-10 flex flex-col gap-2.5"
        >
          {STEP_LABELS.map((label, idx) => {
            const isActive = currentStep === idx;
            return (
              <button
                key={label}
                type="button"
                title={label}
                aria-label={label}
                onClick={() => startStepTo(idx)}
                className="group p-1 bg-transparent border-0 cursor-pointer flex items-center"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? isLightStep
                        ? 'w-1.5 h-6 bg-[#1e3a8a]'
                        : 'w-1.5 h-6 bg-white'
                      : isLightStep
                        ? 'w-1.5 h-1.5 bg-[#070d1c]/30 group-hover:bg-[#070d1c]/70'
                        : 'w-1.5 h-1.5 bg-white/30 group-hover:bg-white/75'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
