export const CHART_COLORS = Object.freeze({
  ink: "#111827",
  inkMuted: "#4B5563",
  grid: "#E5E7EB",
  surface: "#FFFFFF",
  accent: "#0F766E",
  accentFill: "rgba(15, 118, 110, 0.08)",
  fossil: "#B43B15",
  fossilFill: "rgba(180, 59, 21, 0.08)",
  // #7C8A99 provides 3.53:1 non-text contrast against #FFFFFF (WCAG 1.4.11).
  peerBar: "#7C8A99",
  peerBarHover: "#5B6775",
});

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function configureChartDefaults() {
  if (!window.Chart) return;
  window.Chart.defaults.font.family = '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  window.Chart.defaults.font.size = 12;
  window.Chart.defaults.color = CHART_COLORS.inkMuted;
}

// Draws line segments point-by-point from left to right without vertical upward jump.
export function getProgressiveLineAnimations(pointCount) {
  if (prefersReducedMotion()) {
    return { x: false, y: false };
  }

  const count = Math.max(pointCount, 2);
  const totalDuration = 1200;
  const delayBetweenPoints = totalDuration / count;

  const previousY = (ctx) => {
    if (ctx.index === 0) {
      return ctx.chart.scales.y.getPixelForValue(ctx.parsed?.y ?? 0);
    }
    const prevPoint = ctx.chart.getDatasetMeta(ctx.datasetIndex).data[ctx.index - 1];
    return prevPoint
      ? prevPoint.getProps(["y"], true).y
      : ctx.chart.scales.y.getPixelForValue(ctx.parsed?.y ?? 0);
  };

  return {
    x: {
      type: "number",
      easing: "linear",
      duration: delayBetweenPoints,
      from: NaN,
      delay(ctx) {
        if (ctx.type !== "data" || ctx.xStarted) return 0;
        ctx.xStarted = true;
        return ctx.index * delayBetweenPoints;
      },
    },
    y: {
      type: "number",
      easing: "linear",
      duration: delayBetweenPoints,
      from: previousY,
      delay(ctx) {
        if (ctx.type !== "data" || ctx.yStarted) return 0;
        ctx.yStarted = true;
        return ctx.index * delayBetweenPoints;
      },
    },
  };
}

export function getBarGrowAnimation(onComplete) {
  if (prefersReducedMotion()) {
    return {
      duration: 0,
      onComplete,
    };
  }
  return {
    duration: 720,
    easing: "easeOutQuart",
    delay(ctx) {
      if (ctx.type !== "data" || ctx.mode !== "default") return 0;
      return ctx.dataIndex * 40;
    },
    onComplete,
  };
}

export function getBarHighlightUpdateAnimation() {
  if (prefersReducedMotion()) return false;
  return {
    duration: 420,
    easing: "easeOutCubic",
  };
}

export function getPieRevealAnimation() {
  if (prefersReducedMotion()) return false;
  return {
    animateRotate: true,
    animateScale: false,
    duration: 620,
    easing: "easeOutCubic",
  };
}

export function getPieHoverTransitions() {
  if (prefersReducedMotion()) {
    return { active: { animation: { duration: 0 } } };
  }
  return {
    active: {
      animation: {
        duration: 280,
        easing: "easeOutCubic",
      },
    },
  };
}

export function getUpdateAnimation() {
  if (prefersReducedMotion()) return false;
  return {
    duration: 320,
    easing: "easeOutCubic",
  };
}

export function observeOnce(element, onVisible) {
  if (!element) {
    onVisible();
    return;
  }
  if (typeof IntersectionObserver !== "function" || prefersReducedMotion()) {
    onVisible();
    return;
  }

  let triggered = false;
  const trigger = () => {
    if (triggered) return;
    triggered = true;
    observer.disconnect();
    onVisible();
  };

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        trigger();
      }
    },
    { threshold: 0.18, rootMargin: "0px 0px -30px 0px" }
  );

  observer.observe(element);
}
