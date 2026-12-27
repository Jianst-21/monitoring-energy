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

// Smooth 60fps pixel-by-pixel left-to-right clip reveal so Bezier curves and fills never step or pop.
export function createLineClipRevealPlugin(durationMs = 1050) {
  let progress = prefersReducedMotion() ? 1 : 0;
  let rafId = null;
  let startTime = null;

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  return {
    id: "lineClipReveal",
    afterInit(chart) {
      if (prefersReducedMotion()) {
        progress = 1;
        return;
      }
      progress = 0;
      startTime = null;

      const step = (now) => {
        if (startTime === null) startTime = now;
        const elapsed = now - startTime;
        const t = Math.min(elapsed / durationMs, 1);
        progress = easeOutCubic(t);
        chart.draw();

        if (t < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          rafId = null;
        }
      };

      rafId = requestAnimationFrame(step);
    },
    beforeDatasetsDraw(chart) {
      if (progress >= 1 || !chart.chartArea) return;
      const { ctx, chartArea } = chart;
      const padX = 10;
      const padY = 14;
      const fullWidth = chartArea.right - chartArea.left + padX * 2;
      const clipWidth = Math.max(0, fullWidth * progress);

      ctx.save();
      ctx.beginPath();
      ctx.rect(
        chartArea.left - padX,
        chartArea.top - padY,
        clipWidth,
        chartArea.bottom - chartArea.top + padY * 2
      );
      ctx.clip();
    },
    afterDatasetsDraw(chart) {
      if (progress >= 1 || !chart.chartArea) return;
      chart.ctx.restore();
    },
    beforeDestroy() {
      stop();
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
    duration: 700,
    easing: "easeOutQuart",
    delay(ctx) {
      if (ctx.type !== "data" || ctx.mode !== "default") return 0;
      return ctx.dataIndex * 22;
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
