import {
  getCountryLabel,
  isValidNumber,
  formatNumberId,
  formatSignedDelta,
  buildTrendSeries,
} from "../data-utils.js";
import {
  CHART_COLORS,
  createLineClipRevealPlugin,
  getUpdateAnimation,
  observeOnce,
} from "../charts/chart-helpers.js";

export function mountTrendSection(container, store) {
  container.innerHTML = `
    <div class="chapter-header">
      <div class="chapter-heading-wrap">
        <span class="chapter-index" aria-hidden="true">01</span>
        <div>
          <h2 id="trend-title" class="chapter-title">Tren Fosil vs Terbarukan: Indonesia</h2>
          <p id="trend-subtitle" class="chapter-subtitle">2000-2024 · TWh · Klik titik tahun untuk ubah snapshot</p>
        </div>
      </div>

      <div id="trend-metric-tabs" class="segmented-group" role="group" aria-label="Pilih metrik grafik tren">
        <button type="button" class="seg-btn" data-trend-metric="generation" aria-pressed="true">
          Fosil vs Terbarukan
        </button>
        <button type="button" class="seg-btn" data-trend-metric="emissions" aria-pressed="false">
          Emisi Listrik
        </button>
      </div>
    </div>

    <div class="trend-layout">
      <div class="chart-card">
        <div class="chart-stage chart-stage-line">
          <canvas id="trend-chart" role="img" aria-label="Grafik garis tren energi listrik tahunan"></canvas>
        </div>
        <div id="trend-empty" class="empty-state" role="status" hidden>
          <p class="empty-title">Data tren tidak tersedia.</p>
          <p class="empty-detail">Tidak ada catatan numerik untuk pilihan ini.</p>
          <button type="button" class="secondary-btn js-reset-default">Kembali ke Indonesia 2024</button>
        </div>
      </div>

      <aside class="insight-panel" aria-labelledby="trend-insight-heading">
        <h3 id="trend-insight-heading" class="insight-heading">Ringkasan Tren</h3>
        <div id="trend-insight" class="insight-body"></div>
      </aside>
    </div>
  `;

  const titleEl = container.querySelector("#trend-title");
  const subtitleEl = container.querySelector("#trend-subtitle");
  const tabsEl = container.querySelector("#trend-metric-tabs");
  const canvasEl = container.querySelector("#trend-chart");
  const stageEl = canvasEl.parentElement;
  const emptyEl = container.querySelector("#trend-empty");
  const insightEl = container.querySelector("#trend-insight");

  let chart = null;
  let hasEntered = false;
  let pendingRender = null;
  let currentYears = [];
  let lastSeriesSignature = "";

  tabsEl.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-trend-metric]");
    if (!btn) return;
    store.setState({ trendMetric: btn.dataset.trendMetric });
  });

  observeOnce(container, () => {
    hasEntered = true;
    if (pendingRender) {
      renderChart(pendingRender.dataset, pendingRender.state, true);
      pendingRender = null;
    }
  });

  function renderInsight(summary, isEmissions) {
    const { startYear, endYear } = summary;
    const list = document.createElement("ul");
    list.className = "stat-fact-list";

    if (isEmissions) {
      const delta =
        isValidNumber(summary.emissionsStart) && isValidNumber(summary.emissionsEnd)
          ? summary.emissionsEnd - summary.emissionsStart
          : null;
      const pct =
        isValidNumber(delta) && isValidNumber(summary.emissionsStart) && summary.emissionsStart > 0
          ? (delta / summary.emissionsStart) * 100
          : null;

      list.innerHTML = `
        <li class="stat-fact-item">
          <span class="stat-fact-label">Emisi ${startYear}</span>
          <span class="stat-fact-value">${formatNumberId(summary.emissionsStart, 2)} MtCO2e</span>
        </li>
        <li class="stat-fact-item">
          <span class="stat-fact-label">Emisi ${endYear}</span>
          <span class="stat-fact-value">${formatNumberId(summary.emissionsEnd, 2)} MtCO2e</span>
        </li>
        <li class="stat-fact-item">
          <span class="stat-fact-label">Perubahan (${startYear}-${endYear})</span>
          <span class="stat-fact-value">${formatSignedDelta(delta, 2, "MtCO2e")}</span>
          <span class="stat-fact-meta">${
            isValidNumber(pct) ? formatSignedDelta(pct, 1, "%") : "Nilai awal 0"
          }</span>
        </li>
      `;
    } else {
      const fossilDelta =
        isValidNumber(summary.fossilStart) && isValidNumber(summary.fossilEnd)
          ? summary.fossilEnd - summary.fossilStart
          : null;
      const renDelta =
        isValidNumber(summary.renewablesStart) && isValidNumber(summary.renewablesEnd)
          ? summary.renewablesEnd - summary.renewablesStart
          : null;
      const gap =
        isValidNumber(summary.fossilEnd) && isValidNumber(summary.renewablesEnd)
          ? Math.abs(summary.fossilEnd - summary.renewablesEnd)
          : null;

      list.innerHTML = `
        <li class="stat-fact-item">
          <span class="stat-fact-label">Fosil (${endYear})</span>
          <span class="stat-fact-value">${formatNumberId(summary.fossilEnd, 2)} TWh</span>
          <span class="stat-fact-meta">${formatSignedDelta(fossilDelta, 2, "TWh")} sejak ${startYear}</span>
        </li>
        <li class="stat-fact-item">
          <span class="stat-fact-label">Terbarukan (${endYear})</span>
          <span class="stat-fact-value">${formatNumberId(summary.renewablesEnd, 2)} TWh</span>
          <span class="stat-fact-meta">${formatSignedDelta(renDelta, 2, "TWh")} sejak ${startYear}</span>
        </li>
        <li class="stat-fact-item">
          <span class="stat-fact-label">Selisih (${endYear})</span>
          <span class="stat-fact-value">${isValidNumber(gap) ? `${formatNumberId(gap, 2)} TWh` : "Data tidak tersedia"}</span>
          <span class="stat-fact-meta">${
            isValidNumber(summary.fossilEnd) && isValidNumber(summary.renewablesEnd)
              ? summary.fossilEnd >= summary.renewablesEnd
                ? "Dominan fosil"
                : "Dominan terbarukan"
              : "Tidak tersedia"
          }</span>
        </li>
      `;
    }

    insightEl.innerHTML = "";
    insightEl.appendChild(list);
  }

  function buildDatasets(trend, state, isEmissions) {
    const pointRadii = trend.years.map((y) => (y === state.year ? 5.5 : 2.5));
    const pointBorderWidths = trend.years.map((y) => (y === state.year ? 2 : 0));

    if (isEmissions) {
      return [
        {
          label: "Emisi Listrik (MtCO2e)",
          data: trend.emissionsMt,
          borderColor: CHART_COLORS.fossil,
          backgroundColor: CHART_COLORS.fossilFill,
          borderWidth: 2.5,
          fill: true,
          tension: 0.18,
          spanGaps: false,
          pointRadius: pointRadii,
          pointBorderColor: CHART_COLORS.surface,
          pointBorderWidth: pointBorderWidths,
          pointHoverRadius: 6,
          pointBackgroundColor: CHART_COLORS.fossil,
        },
      ];
    }

    return [
      {
        label: "Energi Fosil (TWh)",
        data: trend.fossilTwh,
        borderColor: CHART_COLORS.fossil,
        backgroundColor: CHART_COLORS.fossilFill,
        borderWidth: 2.5,
        fill: true,
        tension: 0.18,
        spanGaps: false,
        pointRadius: pointRadii,
        pointBorderColor: CHART_COLORS.surface,
        pointBorderWidth: pointBorderWidths,
        pointHoverRadius: 6,
        pointStyle: "circle",
        pointBackgroundColor: CHART_COLORS.fossil,
      },
      {
        label: "Energi Terbarukan (TWh)",
        data: trend.renewablesTwh,
        borderColor: CHART_COLORS.accent,
        backgroundColor: CHART_COLORS.accentFill,
        borderWidth: 2.5,
        borderDash: [7, 4],
        fill: true,
        tension: 0.18,
        spanGaps: false,
        pointRadius: trend.years.map((y) => (y === state.year ? 6 : 3)),
        pointBorderColor: CHART_COLORS.surface,
        pointBorderWidth: pointBorderWidths,
        pointHoverRadius: 6.5,
        pointStyle: "rectRot",
        pointBackgroundColor: CHART_COLORS.accent,
      },
    ];
  }

  function renderChart(dataset, state, forceProgressiveDraw) {
    const endYear = dataset.metadata.yearRange[1];
    const trend = buildTrendSeries(dataset.records, state.country, state.trendStartYear, endYear);
    const countryName = getCountryLabel(state.country);
    const isEmissions = state.trendMetric === "emissions";
    const unit = isEmissions ? "MtCO2e" : "TWh";

    for (const btn of tabsEl.querySelectorAll("button[data-trend-metric]")) {
      btn.setAttribute("aria-pressed", String(btn.dataset.trendMetric === state.trendMetric));
    }

    titleEl.textContent = isEmissions
      ? `Tren Emisi Listrik: ${countryName}`
      : `Tren Fosil vs Terbarukan: ${countryName}`;
    subtitleEl.textContent = `${trend.summary.startYear}-${trend.summary.endYear} · ${unit} · Klik titik tahun untuk ubah snapshot`;

    const hasVisibleSeries = isEmissions ? trend.hasEmissionsData : trend.hasGenerationData;

    if (!trend.hasData || !hasVisibleSeries) {
      stageEl.hidden = true;
      emptyEl.hidden = false;
      insightEl.innerHTML = `<p>Data ${countryName} tidak tersedia.</p>`;
      if (chart) {
        chart.destroy();
        chart = null;
      }
      lastSeriesSignature = "";
      return;
    }

    stageEl.hidden = false;
    emptyEl.hidden = true;
    currentYears = trend.years;

    const seriesSignature = `${state.country}|${state.trendStartYear}|${state.trendMetric}`;
    const shouldDrawProgressively =
      forceProgressiveDraw || !chart || seriesSignature !== lastSeriesSignature;
    const datasets = buildDatasets(trend, state, isEmissions);

    if (!shouldDrawProgressively && chart) {
      // Only the highlighted snapshot year changed: update point markers without replaying draw.
      chart.data.datasets.forEach((ds, idx) => {
        ds.pointRadius = datasets[idx].pointRadius;
        ds.pointBorderWidth = datasets[idx].pointBorderWidth;
      });
      chart.options.animations = {};
      chart.options.animation = getUpdateAnimation();
      chart.update();
    } else {
      if (chart) {
        chart.destroy();
      }
      lastSeriesSignature = seriesSignature;
      chart = new window.Chart(canvasEl, {
        type: "line",
        data: { labels: trend.years, datasets },
        plugins: [createLineClipRevealPlugin(1050)],
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          layout: { padding: { top: 4 } },
          interaction: { mode: "index", intersect: false },
          onHover: (event, elements) => {
            if (event.native?.target) {
              event.native.target.style.cursor = elements.length ? "pointer" : "default";
            }
          },
          onClick: (_event, elements) => {
            if (!elements.length) return;
            const clickedYear = currentYears[elements[0].index];
            if (isValidNumber(clickedYear)) {
              store.setState({ year: clickedYear, activeSourceKey: null });
            }
          },
          plugins: {
            legend: {
              position: "top",
              align: "start",
              labels: {
                color: CHART_COLORS.ink,
                usePointStyle: true,
                boxWidth: 10,
                padding: 18,
                font: { weight: "600", size: 12 },
              },
            },
            tooltip: {
              backgroundColor: CHART_COLORS.ink,
              titleColor: CHART_COLORS.surface,
              bodyColor: "#F3F4F6",
              footerColor: "#CBD5E1",
              padding: 12,
              boxPadding: 6,
              titleMarginBottom: 6,
              bodySpacing: 4,
              footerMarginTop: 6,
              cornerRadius: 6,
              callbacks: {
                title: (items) => `Tahun ${items[0].label}`,
                label: (ctx) => {
                  const cleanLabel = ctx.dataset.label.replace(/\s*\([^)]*\)$/, "");
                  const val = ctx.parsed.y;
                  if (!isValidNumber(val)) return `${cleanLabel}: Data tidak tersedia`;
                  return `${cleanLabel}: ${formatNumberId(val, 2)} ${unit}`;
                },
                footer: (items) => `Klik titik untuk ubah snapshot ke ${items[0].label}`,
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: CHART_COLORS.inkMuted, maxRotation: 0, autoSkipPadding: 14 },
            },
            y: {
              beginAtZero: true,
              grid: { color: CHART_COLORS.grid },
              border: { display: false },
              title: {
                display: true,
                text: unit,
                color: CHART_COLORS.ink,
                font: { weight: "600", size: 12 },
              },
              ticks: {
                color: CHART_COLORS.inkMuted,
                callback: (val) => formatNumberId(Number(val), 0),
              },
            },
          },
        },
      });
    }

    renderInsight(trend.summary, isEmissions);
  }

  return {
    update(dataset, state, prevState) {
      if (!hasEntered) {
        pendingRender = { dataset, state };
        const countryName = getCountryLabel(state.country);
        const isEmissions = state.trendMetric === "emissions";
        titleEl.textContent = isEmissions
          ? `Tren Emisi Listrik: ${countryName}`
          : `Tren Fosil vs Terbarukan: ${countryName}`;
        return;
      }

      if (
        prevState &&
        prevState.country === state.country &&
        prevState.year === state.year &&
        prevState.trendStartYear === state.trendStartYear &&
        prevState.trendMetric === state.trendMetric
      ) {
        return;
      }

      renderChart(dataset, state, false);
    },
  };
}
