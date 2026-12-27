import {
  getCountryLabel,
  isValidNumber,
  formatNumberId,
  buildAseanRanking,
} from "../data-utils.js";
import {
  CHART_COLORS,
  getBarGrowAnimation,
  getBarHighlightUpdateAnimation,
  observeOnce,
} from "../charts/chart-helpers.js";

const BAR_METRICS = {
  electricityGeneration: {
    label: "Total Listrik",
    unit: "TWh",
    decimals: 2,
    focusColor: CHART_COLORS.accent,
  },
  renewablesShareElec: {
    label: "Energi Terbarukan",
    unit: "%",
    decimals: 1,
    focusColor: CHART_COLORS.accent,
  },
  carbonIntensityElec: {
    label: "Intensitas Karbon",
    unit: "gCO2/kWh",
    decimals: 0,
    focusColor: CHART_COLORS.fossil,
  },
};

export function mountComparisonSection(container, store) {
  container.innerHTML = `
    <div class="chapter-header">
      <div class="chapter-heading-wrap">
        <span class="chapter-index" aria-hidden="true">02</span>
        <div>
          <h2 id="bar-title" class="chapter-title">Perbandingan ASEAN (2024)</h2>
          <p id="bar-subtitle" class="chapter-subtitle">Total Listrik · Baseline 0 · Klik batang untuk ganti negara fokus</p>
        </div>
      </div>

      <div id="bar-metric-tabs" class="segmented-group" role="group" aria-label="Pilih metrik perbandingan ASEAN">
        <button type="button" class="seg-btn" data-bar-metric="electricityGeneration" aria-pressed="true">
          Total Listrik
        </button>
        <button type="button" class="seg-btn" data-bar-metric="renewablesShareElec" aria-pressed="false">
          Terbarukan (%)
        </button>
        <button type="button" class="seg-btn" data-bar-metric="carbonIntensityElec" aria-pressed="false">
          Intensitas Karbon
        </button>
      </div>
    </div>

    <div class="comparison-layout">
      <div class="chart-card">
        <div class="chart-stage chart-stage-bar">
          <canvas id="bar-chart" role="img" aria-label="Grafik batang horizontal perbandingan 10 negara ASEAN"></canvas>
        </div>
        <div id="bar-empty" class="empty-state" role="status" hidden>
          <p class="empty-title">Data perbandingan ASEAN tidak tersedia.</p>
          <p class="empty-detail">Tidak ada catatan numerik pada tahun ini.</p>
          <button type="button" class="secondary-btn js-reset-default">Kembali ke Indonesia 2024</button>
        </div>
        <p id="bar-footnote" class="chart-footnote"></p>
      </div>

      <aside class="ranking-panel" aria-labelledby="ranking-heading">
        <h3 id="ranking-heading" class="insight-heading">Peringkat ASEAN</h3>
        <div id="ranking-summary" class="ranking-body"></div>
      </aside>
    </div>
  `;

  const titleEl = container.querySelector("#bar-title");
  const subtitleEl = container.querySelector("#bar-subtitle");
  const tabsEl = container.querySelector("#bar-metric-tabs");
  const canvasEl = container.querySelector("#bar-chart");
  const stageEl = canvasEl.parentElement;
  const emptyEl = container.querySelector("#bar-empty");
  const footnoteEl = container.querySelector("#bar-footnote");
  const rankingEl = container.querySelector("#ranking-summary");

  let chart = null;
  let hasEntered = false;
  let pendingRender = null;
  let currentRanking = null;
  let currentMetric = BAR_METRICS.electricityGeneration;
  let lastDataSignature = "";
  let revealToken = 0;

  tabsEl.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-bar-metric]");
    if (!btn) return;
    store.setState({ barMetric: btn.dataset.barMetric });
  });

  observeOnce(container, () => {
    hasEntered = true;
    if (pendingRender) {
      renderChart(pendingRender.dataset, pendingRender.state, true);
      pendingRender = null;
    }
  });

  function applyHighlightColors(ranking, metric) {
    if (!chart) return;
    chart.data.datasets[0].backgroundColor = ranking.items.map((item) =>
      item.isFocus ? metric.focusColor : CHART_COLORS.peerBar
    );
    chart.data.datasets[0].hoverBackgroundColor = ranking.items.map((item) =>
      item.isFocus ? metric.focusColor : CHART_COLORS.peerBarHover
    );
    chart.options.animation = getBarHighlightUpdateAnimation();
    chart.update();
  }

  function renderChart(dataset, state, forceTwoBeatReveal) {
    const metric = BAR_METRICS[state.barMetric];
    const ranking = buildAseanRanking(dataset.records, state.year, state.barMetric, state.country);
    const countryName = getCountryLabel(state.country);
    currentRanking = ranking;
    currentMetric = metric;

    for (const btn of tabsEl.querySelectorAll("button[data-bar-metric]")) {
      btn.setAttribute("aria-pressed", String(btn.dataset.barMetric === state.barMetric));
    }

    titleEl.textContent = `Perbandingan ASEAN: ${metric.label} (${state.year})`;
    subtitleEl.textContent = `Satuan ${metric.unit} · Baseline 0 · Klik batang untuk ganti negara`;

    if (!ranking.hasData) {
      stageEl.hidden = true;
      emptyEl.hidden = false;
      footnoteEl.textContent = "";
      rankingEl.innerHTML = `<p>Data ${state.year} tidak tersedia.</p>`;
      if (chart) {
        chart.destroy();
        chart = null;
      }
      lastDataSignature = "";
      return;
    }

    stageEl.hidden = false;
    emptyEl.hidden = true;

    const dataSignature = `${state.year}|${state.barMetric}`;
    const runTwoBeat = forceTwoBeatReveal || !chart || dataSignature !== lastDataSignature;

    if (!runTwoBeat && chart) {
      // Only focus country changed: smoothly transition highlight color in place.
      revealToken += 1;
      applyHighlightColors(ranking, metric);
    } else {
      if (chart) {
        chart.destroy();
      }
      lastDataSignature = dataSignature;
      const myToken = ++revealToken;
      let highlightApplied = false;

      const labels = ranking.items.map((item) => item.label);
      const values = ranking.items.map((item) => item.value);
      // Beat 1: grow all 10 bars left-to-right in uniform neutral gray.
      const neutralColors = ranking.items.map(() => CHART_COLORS.peerBar);
      const hoverColors = ranking.items.map((item) =>
        item.isFocus ? metric.focusColor : CHART_COLORS.peerBarHover
      );

      chart = new window.Chart(canvasEl, {
        type: "bar",
        data: {
          labels,
          datasets: [
            {
              label: `${metric.label} (${metric.unit})`,
              data: values,
              backgroundColor: neutralColors,
              hoverBackgroundColor: hoverColors,
              borderRadius: 3,
              barPercentage: 0.72,
              categoryPercentage: 0.84,
            },
          ],
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          animation: getBarGrowAnimation(() => {
            // Beat 2: once all bars finish growing, transition the focus country to accent color.
            if (highlightApplied || myToken !== revealToken || !chart) return;
            highlightApplied = true;
            applyHighlightColors(currentRanking, currentMetric);
          }),
          onHover: (event, elements) => {
            if (event.native?.target) {
              event.native.target.style.cursor = elements.length ? "pointer" : "default";
            }
          },
          onClick: (_event, elements) => {
            if (!elements.length || !currentRanking) return;
            const clicked = currentRanking.items[elements[0].index];
            if (clicked) {
              store.setState({ country: clicked.country, activeSourceKey: null });
            }
          },
          plugins: {
            legend: { display: false },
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
                label: (ctx) => {
                  const item = currentRanking.items[ctx.dataIndex];
                  return `${currentMetric.label}: ${formatNumberId(item.value, currentMetric.decimals)} ${currentMetric.unit}`;
                },
                afterLabel: (ctx) => {
                  const item = currentRanking.items[ctx.dataIndex];
                  return `Peringkat: #${item.rank} dari ${currentRanking.totalRanked} negara`;
                },
                footer: (items) => {
                  const item = currentRanking.items[items[0].dataIndex];
                  return item.isFocus
                    ? "Negara fokus aktif"
                    : "Klik batang untuk pilih negara ini";
                },
              },
            },
          },
          scales: {
            x: {
              beginAtZero: true,
              grid: { color: CHART_COLORS.grid },
              border: { display: false },
              title: {
                display: true,
                text: metric.unit,
                color: CHART_COLORS.ink,
                font: { weight: "600", size: 12 },
              },
              ticks: {
                color: CHART_COLORS.inkMuted,
                callback: (val) => formatNumberId(Number(val), 0),
              },
            },
            y: {
              grid: { display: false },
              border: { display: false },
              ticks: {
                color: (ctx) =>
                  currentRanking?.items[ctx.index]?.isFocus
                    ? CHART_COLORS.ink
                    : CHART_COLORS.inkMuted,
                font: (ctx) => ({
                  weight: currentRanking?.items[ctx.index]?.isFocus ? "700" : "500",
                  size: 12,
                }),
              },
            },
          },
        },
      });
    }

    if (ranking.missingCountries.length > 0) {
      const names = ranking.missingCountries.map(getCountryLabel).join(", ");
      footnoteEl.textContent = `Data ${state.year} tidak tersedia untuk: ${names}.`;
    } else {
      footnoteEl.textContent = "";
    }

    const focusRankText = ranking.focusRank
      ? `#${ranking.focusRank} dari ${ranking.totalRanked}`
      : "Tidak tersedia";
    const focusValueText = isValidNumber(ranking.focusValue)
      ? `${formatNumberId(ranking.focusValue, metric.decimals)} ${metric.unit}`
      : "Tidak tercatat";

    const list = document.createElement("ul");
    list.className = "stat-fact-list";
    list.innerHTML = `
      <li class="stat-fact-item">
        <span class="stat-fact-label">${countryName} (${state.year})</span>
        <span class="stat-fact-value">${focusRankText}</span>
        <span class="stat-fact-meta">${focusValueText}</span>
      </li>
      <li class="stat-fact-item">
        <span class="stat-fact-label">Tertinggi</span>
        <span class="stat-fact-value">${ranking.highest.label}</span>
        <span class="stat-fact-meta">${formatNumberId(ranking.highest.value, metric.decimals)} ${metric.unit}</span>
      </li>
      <li class="stat-fact-item">
        <span class="stat-fact-label">Terendah</span>
        <span class="stat-fact-value">${ranking.lowest.label}</span>
        <span class="stat-fact-meta">${formatNumberId(ranking.lowest.value, metric.decimals)} ${metric.unit}</span>
      </li>
    `;

    rankingEl.innerHTML = "";
    rankingEl.appendChild(list);
  }

  return {
    update(dataset, state, prevState) {
      if (!hasEntered) {
        pendingRender = { dataset, state };
        const metric = BAR_METRICS[state.barMetric];
        titleEl.textContent = `Perbandingan ASEAN: ${metric.label} (${state.year})`;
        return;
      }

      if (
        prevState &&
        prevState.country === state.country &&
        prevState.year === state.year &&
        prevState.barMetric === state.barMetric
      ) {
        return;
      }

      renderChart(dataset, state, false);
    },
  };
}
