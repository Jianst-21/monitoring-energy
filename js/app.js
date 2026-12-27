import {
  getCountryLabel,
  isValidNumber,
  formatNumberId,
  formatSignedDelta,
  buildCountrySummary,
  buildTrendSeries,
  buildAseanRanking,
  buildElectricityMix,
} from "./data-utils.js";

const DATA_URL = "./data/asean-energy-2000-2024.json";
const DEFAULT_STATE = {
  country: "Indonesia",
  year: 2024,
  trendStartYear: 2000,
  trendMetric: "generation",
  barMetric: "electricityGeneration",
};

const BAR_METRICS = {
  electricityGeneration: {
    label: "Total Pembangkitan Listrik",
    unit: "TWh",
    decimals: 2,
    focusColor: "#0F766E",
    subtitle: "Horizontal Bar Chart total pembangkitan listrik 10 negara ASEAN (baseline 0 TWh).",
  },
  renewablesShareElec: {
    label: "Pangsa Energi Terbarukan",
    unit: "%",
    decimals: 1,
    focusColor: "#0F766E",
    subtitle: "Horizontal Bar Chart persentase listrik dari sumber terbarukan di ASEAN (baseline 0%).",
  },
  carbonIntensityElec: {
    label: "Intensitas Karbon Listrik",
    unit: "gCO2/kWh",
    decimals: 0,
    focusColor: "#B43B15",
    subtitle: "Horizontal Bar Chart rata-rata emisi karbon per kWh listrik di ASEAN (baseline 0 gCO2/kWh).",
  },
};

const COLORS = {
  ink: "#111827",
  inkMuted: "#4B5563",
  grid: "#E5E7EB",
  surface: "#FFFFFF",
  accent: "#0F766E",
  accentFill: "rgba(15, 118, 110, 0.08)",
  fossil: "#B43B15",
  fossilFill: "rgba(180, 59, 21, 0.08)",
  // #7C8A99 provides >= 3.5:1 non-text contrast against #FFFFFF for peer bars (WCAG 1.4.11).
  peerBar: "#7C8A99",
  peerBarHover: "#5B6775",
};

let dataset = null;
let state = { ...DEFAULT_STATE };
const charts = {
  trend: null,
  bar: null,
  pie: null,
};

const els = {
  menuToggle: document.getElementById("menu-toggle"),
  siteNav: document.getElementById("site-nav"),
  countrySelect: document.getElementById("country-select"),
  yearSelect: document.getElementById("year-select"),
  rangeControls: document.getElementById("range-controls"),
  resetBtn: document.getElementById("reset-filters-btn"),
  appStatus: document.getElementById("app-status"),
  errorPanel: document.getElementById("error-panel"),
  errorMessage: document.getElementById("error-message"),
  retryBtn: document.getElementById("retry-load-btn"),
  dashboardContent: document.getElementById("dashboard-content"),
  kpiHeading: document.getElementById("kpi-heading"),
  kpiTotal: document.getElementById("kpi-total"),
  kpiTotalDelta: document.getElementById("kpi-total-delta"),
  kpiRenewables: document.getElementById("kpi-renewables"),
  kpiRenewablesDelta: document.getElementById("kpi-renewables-delta"),
  kpiCarbon: document.getElementById("kpi-carbon"),
  kpiCarbonDelta: document.getElementById("kpi-carbon-delta"),
  trendTitle: document.getElementById("trend-title"),
  trendSubtitle: document.getElementById("trend-subtitle"),
  trendMetricTabs: document.getElementById("trend-metric-tabs"),
  trendCanvas: document.getElementById("trend-chart"),
  trendEmpty: document.getElementById("trend-empty"),
  trendInsight: document.getElementById("trend-insight"),
  barTitle: document.getElementById("bar-title"),
  barSubtitle: document.getElementById("bar-subtitle"),
  barMetricTabs: document.getElementById("bar-metric-tabs"),
  barCanvas: document.getElementById("bar-chart"),
  barEmpty: document.getElementById("bar-empty"),
  barFootnote: document.getElementById("bar-footnote"),
  rankingSummary: document.getElementById("ranking-summary"),
  pieTitle: document.getElementById("pie-title"),
  pieSubtitle: document.getElementById("pie-subtitle"),
  pieCanvas: document.getElementById("pie-chart"),
  pieEmpty: document.getElementById("pie-empty"),
  mixTableCaption: document.getElementById("mix-table-caption"),
  mixTableBody: document.getElementById("mix-table-body"),
  mixFootnote: document.getElementById("mix-footnote"),
};

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getAnimationConfig() {
  return prefersReducedMotion() ? false : { duration: 240 };
}

function configureChartDefaults() {
  if (!window.Chart) return;
  window.Chart.defaults.font.family = '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  window.Chart.defaults.font.size = 12;
  window.Chart.defaults.color = COLORS.inkMuted;
}

function setLoadingState(isLoading) {
  els.appStatus.hidden = !isLoading;
  els.appStatus.setAttribute("aria-busy", String(isLoading));
  els.dashboardContent.hidden = isLoading;
  if (isLoading) {
    els.errorPanel.hidden = true;
  }
}

function setErrorState(message) {
  els.appStatus.hidden = true;
  els.appStatus.setAttribute("aria-busy", "false");
  els.dashboardContent.hidden = true;
  els.errorMessage.textContent = message;
  els.errorPanel.hidden = false;
}

function populateFilterOptions(metadata) {
  const countries = [...metadata.countries].sort((a, b) =>
    getCountryLabel(a).localeCompare(getCountryLabel(b), "id")
  );
  els.countrySelect.innerHTML = "";
  for (const country of countries) {
    const opt = document.createElement("option");
    opt.value = country;
    opt.textContent = getCountryLabel(country);
    els.countrySelect.appendChild(opt);
  }

  const [minYear, maxYear] = metadata.yearRange;
  els.yearSelect.innerHTML = "";
  for (let y = maxYear; y >= minYear; y -= 1) {
    const opt = document.createElement("option");
    opt.value = String(y);
    opt.textContent = String(y);
    els.yearSelect.appendChild(opt);
  }
}

function syncControlsFromState() {
  els.countrySelect.value = state.country;
  els.yearSelect.value = String(state.year);

  for (const btn of els.rangeControls.querySelectorAll("button[data-start-year]")) {
    const active = Number(btn.dataset.startYear) === state.trendStartYear;
    btn.setAttribute("aria-pressed", String(active));
  }

  for (const btn of els.trendMetricTabs.querySelectorAll("button[data-trend-metric]")) {
    const active = btn.dataset.trendMetric === state.trendMetric;
    btn.setAttribute("aria-pressed", String(active));
  }

  for (const btn of els.barMetricTabs.querySelectorAll("button[data-bar-metric]")) {
    const active = btn.dataset.barMetric === state.barMetric;
    btn.setAttribute("aria-pressed", String(active));
  }
}

function renderKpiSummary() {
  const summary = buildCountrySummary(dataset.records, state.country, state.year);
  const countryName = getCountryLabel(state.country);
  els.kpiHeading.textContent = `Ringkasan ${countryName} pada ${state.year}`;

  if (!summary.hasData) {
    els.kpiTotal.textContent = "Data tidak tersedia";
    els.kpiTotalDelta.textContent = `Tidak ada catatan pada ${state.year}`;
    els.kpiRenewables.textContent = "Data tidak tersedia";
    els.kpiRenewablesDelta.textContent = `Tidak ada catatan pada ${state.year}`;
    els.kpiCarbon.textContent = "Data tidak tersedia";
    els.kpiCarbonDelta.textContent = `Tidak ada catatan pada ${state.year}`;
    return;
  }

  const prevYear = state.year - 1;

  els.kpiTotal.innerHTML = isValidNumber(summary.totalTwh)
    ? `${formatNumberId(summary.totalTwh, 2)}<span class="kpi-unit">TWh</span>`
    : "Data tidak tersedia";
  els.kpiTotalDelta.textContent = isValidNumber(summary.totalDeltaTwh)
    ? `${formatSignedDelta(summary.totalDeltaTwh, 2, "TWh")} dibanding ${prevYear}`
    : `Pembanding tahun ${prevYear} tidak tersedia`;

  els.kpiRenewables.innerHTML = isValidNumber(summary.renewablesSharePct)
    ? `${formatNumberId(summary.renewablesSharePct, 1)}<span class="kpi-unit">%</span>`
    : "Data tidak tersedia";
  els.kpiRenewablesDelta.textContent = isValidNumber(summary.renewablesDeltaPct)
    ? `${formatSignedDelta(summary.renewablesDeltaPct, 1, "poin %")} dibanding ${prevYear}`
    : `Pembanding tahun ${prevYear} tidak tersedia`;

  els.kpiCarbon.innerHTML = isValidNumber(summary.carbonIntensity)
    ? `${formatNumberId(summary.carbonIntensity, 0)}<span class="kpi-unit">gCO2/kWh</span>`
    : "Data tidak tersedia";
  els.kpiCarbonDelta.textContent = isValidNumber(summary.carbonDelta)
    ? `${formatSignedDelta(summary.carbonDelta, 0, "gCO2/kWh")} dibanding ${prevYear}`
    : `Pembanding tahun ${prevYear} tidak tersedia`;
}

function renderTrendSection() {
  const endYear = dataset.metadata.yearRange[1];
  const trend = buildTrendSeries(dataset.records, state.country, state.trendStartYear, endYear);
  const countryName = getCountryLabel(state.country);
  const isEmissions = state.trendMetric === "emissions";

  els.trendTitle.textContent = isEmissions
    ? `Bagaimana tren emisi gas rumah kaca sektor listrik di ${countryName}?`
    : `Bagaimana tren pembangkitan listrik fosil dibanding energi terbarukan di ${countryName}?`;

  els.trendSubtitle.textContent = isEmissions
    ? `Line Chart deret waktu (${trend.summary.startYear}-${trend.summary.endYear}), sumbu nilai dimulai dari 0 MtCO2e.`
    : `Line Chart deret waktu (${trend.summary.startYear}-${trend.summary.endYear}), sumbu nilai dimulai dari 0 TWh.`;

  const stage = els.trendCanvas.parentElement;
  const hasVisibleSeries = isEmissions ? trend.hasEmissionsData : trend.hasGenerationData;

  if (!trend.hasData || !hasVisibleSeries) {
    stage.hidden = true;
    els.trendEmpty.hidden = false;
    els.trendInsight.innerHTML = `<p>Tidak ada catatan historis yang tersedia untuk ${countryName} pada rentang ${state.trendStartYear}-${endYear}.</p>`;
    if (charts.trend) {
      charts.trend.destroy();
      charts.trend = null;
    }
    return;
  }

  stage.hidden = false;
  els.trendEmpty.hidden = true;

  const datasets = isEmissions
    ? [
        {
          label: "Emisi Sektor Listrik (MtCO2e)",
          data: trend.emissionsMt,
          borderColor: COLORS.fossil,
          backgroundColor: COLORS.fossilFill,
          borderWidth: 2.5,
          fill: true,
          tension: 0.18,
          spanGaps: false,
          pointRadius: 2.5,
          pointHoverRadius: 5,
          pointBackgroundColor: COLORS.fossil,
        },
      ]
    : [
        {
          label: "Energi Fosil (TWh)",
          data: trend.fossilTwh,
          borderColor: COLORS.fossil,
          backgroundColor: COLORS.fossilFill,
          borderWidth: 2.5,
          fill: true,
          tension: 0.18,
          spanGaps: false,
          pointRadius: 2.5,
          pointHoverRadius: 5,
          pointStyle: "circle",
          pointBackgroundColor: COLORS.fossil,
        },
        {
          label: "Energi Terbarukan (TWh)",
          data: trend.renewablesTwh,
          borderColor: COLORS.accent,
          backgroundColor: COLORS.accentFill,
          borderWidth: 2.5,
          borderDash: [7, 4],
          fill: true,
          tension: 0.18,
          spanGaps: false,
          pointRadius: 3,
          pointHoverRadius: 5.5,
          pointStyle: "rectRot",
          pointBackgroundColor: COLORS.accent,
        },
      ];

  const unit = isEmissions ? "MtCO2e" : "TWh";

  if (charts.trend) {
    charts.trend.destroy();
  }

  charts.trend = new window.Chart(els.trendCanvas, {
    type: "line",
    data: {
      labels: trend.years,
      datasets,
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: getAnimationConfig(),
      layout: {
        padding: { top: 4 },
      },
      interaction: {
        mode: "index",
        intersect: false,
      },
      plugins: {
        legend: {
          position: "top",
          align: "start",
          labels: {
            color: COLORS.ink,
            usePointStyle: true,
            boxWidth: 10,
            padding: 20,
            font: { weight: "600", size: 12 },
          },
        },
        tooltip: {
          backgroundColor: COLORS.ink,
          titleColor: COLORS.surface,
          bodyColor: "#F3F4F6",
          padding: 12,
          cornerRadius: 6,
          callbacks: {
            title: (items) => `Tahun ${items[0].label}`,
            label: (ctx) => {
              const val = ctx.parsed.y;
              if (!isValidNumber(val)) {
                return `${ctx.dataset.label}: Data tidak tersedia`;
              }
              return `${ctx.dataset.label}: ${formatNumberId(val, 2)} ${unit}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: COLORS.inkMuted,
            maxRotation: 0,
            autoSkipPadding: 14,
          },
        },
        y: {
          beginAtZero: true,
          grid: { color: COLORS.grid },
          border: { display: false },
          title: {
            display: true,
            text: unit,
            color: COLORS.ink,
            font: { weight: "600", size: 12 },
          },
          ticks: {
            color: COLORS.inkMuted,
            callback: (val) => formatNumberId(Number(val), 0),
          },
        },
      },
    },
  });

  renderTrendInsight(countryName, trend.summary, isEmissions);
}

function renderTrendInsight(countryName, summary, isEmissions) {
  const { startYear, endYear } = summary;
  const list = document.createElement("ul");
  list.className = "stat-fact-list";

  if (isEmissions) {
    const startVal = summary.emissionsStart;
    const endVal = summary.emissionsEnd;
    const delta = isValidNumber(startVal) && isValidNumber(endVal) ? endVal - startVal : null;
    const growthPct =
      isValidNumber(delta) && isValidNumber(startVal) && startVal > 0
        ? (delta / startVal) * 100
        : null;

    list.innerHTML = `
      <li class="stat-fact-item">
        <span class="stat-fact-label">Emisi pada ${startYear}</span>
        <span class="stat-fact-value">${formatNumberId(startVal, 2)} MtCO2e</span>
      </li>
      <li class="stat-fact-item">
        <span class="stat-fact-label">Emisi pada ${endYear}</span>
        <span class="stat-fact-value">${formatNumberId(endVal, 2)} MtCO2e</span>
      </li>
      <li class="stat-fact-item">
        <span class="stat-fact-label">Perubahan (${startYear}-${endYear})</span>
        <span class="stat-fact-value">${formatSignedDelta(delta, 2, "MtCO2e")}</span>
        <span class="stat-fact-meta">${
          isValidNumber(growthPct)
            ? `Setara perubahan ${formatSignedDelta(growthPct, 1, "%")} di ${countryName}`
            : `Persentase perubahan tidak dapat dihitung dari nilai awal 0`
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

    list.innerHTML = `
      <li class="stat-fact-item">
        <span class="stat-fact-label">Energi Fosil (${startYear} ke ${endYear})</span>
        <span class="stat-fact-value">${formatNumberId(summary.fossilEnd, 2)} TWh</span>
        <span class="stat-fact-meta">Dari ${formatNumberId(summary.fossilStart, 2)} TWh (${formatSignedDelta(fossilDelta, 2, "TWh")})</span>
      </li>
      <li class="stat-fact-item">
        <span class="stat-fact-label">Energi Terbarukan (${startYear} ke ${endYear})</span>
        <span class="stat-fact-value">${formatNumberId(summary.renewablesEnd, 2)} TWh</span>
        <span class="stat-fact-meta">Dari ${formatNumberId(summary.renewablesStart, 2)} TWh (${formatSignedDelta(renDelta, 2, "TWh")})</span>
      </li>
      <li class="stat-fact-item">
        <span class="stat-fact-label">Selisih Fosil vs Terbarukan (${endYear})</span>
        <span class="stat-fact-value">${
          isValidNumber(summary.fossilEnd) && isValidNumber(summary.renewablesEnd)
            ? `${formatNumberId(Math.abs(summary.fossilEnd - summary.renewablesEnd), 2)} TWh`
            : "Data tidak tersedia"
        }</span>
        <span class="stat-fact-meta">${
          isValidNumber(summary.fossilEnd) && isValidNumber(summary.renewablesEnd)
            ? summary.fossilEnd >= summary.renewablesEnd
              ? `Pembangkitan ${countryName} masih didominasi sumber fosil.`
              : `Pembangkitan ${countryName} dipimpin sumber terbarukan.`
            : "Perbandingan tidak tersedia."
        }</span>
      </li>
    `;
  }

  els.trendInsight.innerHTML = "";
  els.trendInsight.appendChild(list);
}

function renderComparisonSection() {
  const metric = BAR_METRICS[state.barMetric];
  const ranking = buildAseanRanking(
    dataset.records,
    state.year,
    state.barMetric,
    state.country
  );
  const countryName = getCountryLabel(state.country);

  els.barTitle.textContent = `Bagaimana posisi ${countryName} pada ${metric.label.toLowerCase()} di ASEAN (${state.year})?`;
  els.barSubtitle.textContent = metric.subtitle;

  const stage = els.barCanvas.parentElement;

  if (!ranking.hasData) {
    stage.hidden = true;
    els.barEmpty.hidden = false;
    els.rankingSummary.innerHTML = `<p>Tidak ada negara ASEAN yang memiliki data ${metric.label.toLowerCase()} pada ${state.year}.</p>`;
    if (charts.bar) {
      charts.bar.destroy();
      charts.bar = null;
    }
    return;
  }

  stage.hidden = false;
  els.barEmpty.hidden = true;

  const labels = ranking.items.map((item) => item.label);
  const values = ranking.items.map((item) => item.value);
  const bgColors = ranking.items.map((item) =>
    item.isFocus ? metric.focusColor : COLORS.peerBar
  );
  const hoverColors = ranking.items.map((item) =>
    item.isFocus ? metric.focusColor : COLORS.peerBarHover
  );

  if (charts.bar) {
    charts.bar.destroy();
  }

  charts.bar = new window.Chart(els.barCanvas, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: `${metric.label} (${metric.unit})`,
          data: values,
          backgroundColor: bgColors,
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
      animation: getAnimationConfig(),
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: COLORS.ink,
          titleColor: COLORS.surface,
          bodyColor: "#F3F4F6",
          padding: 12,
          cornerRadius: 6,
          callbacks: {
            label: (ctx) => {
              const item = ranking.items[ctx.dataIndex];
              return `${formatNumberId(item.value, metric.decimals)} ${metric.unit} (Peringkat #${item.rank} dari ${ranking.totalRanked} negara)`;
            },
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: { color: COLORS.grid },
          border: { display: false },
          title: {
            display: true,
            text: metric.unit,
            color: COLORS.ink,
            font: { weight: "600", size: 12 },
          },
          ticks: {
            color: COLORS.inkMuted,
            callback: (val) => formatNumberId(Number(val), 0),
          },
        },
        y: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: (ctx) =>
              ranking.items[ctx.index]?.isFocus ? COLORS.ink : COLORS.inkMuted,
            font: (ctx) => ({
              weight: ranking.items[ctx.index]?.isFocus ? "700" : "500",
              size: 12,
            }),
          },
        },
      },
    },
  });

  if (ranking.missingCountries.length > 0) {
    const missingNames = ranking.missingCountries.map(getCountryLabel).join(", ");
    els.barFootnote.textContent = `Data tidak tersedia pada ${state.year} untuk: ${missingNames}.`;
  } else {
    els.barFootnote.textContent = `Seluruh ${ranking.totalRanked} negara ASEAN memiliki catatan lengkap pada ${state.year}. Batang berwarna menyorot ${countryName}.`;
  }

  const list = document.createElement("ul");
  list.className = "stat-fact-list";

  const focusRankText = ranking.focusRank
    ? `#${ranking.focusRank} dari ${ranking.totalRanked} negara`
    : "Data tidak tersedia";
  const focusValueText = isValidNumber(ranking.focusValue)
    ? `${formatNumberId(ranking.focusValue, metric.decimals)} ${metric.unit}`
    : "Tidak tercatat pada tahun ini";

  list.innerHTML = `
    <li class="stat-fact-item">
      <span class="stat-fact-label">Posisi ${countryName} (${state.year})</span>
      <span class="stat-fact-value">${focusRankText}</span>
      <span class="stat-fact-meta">${focusValueText}</span>
    </li>
    <li class="stat-fact-item">
      <span class="stat-fact-label">Tertinggi di ASEAN</span>
      <span class="stat-fact-value">${ranking.highest.label}</span>
      <span class="stat-fact-meta">${formatNumberId(ranking.highest.value, metric.decimals)} ${metric.unit}</span>
    </li>
    <li class="stat-fact-item">
      <span class="stat-fact-label">Terendah di ASEAN</span>
      <span class="stat-fact-value">${ranking.lowest.label}</span>
      <span class="stat-fact-meta">${formatNumberId(ranking.lowest.value, metric.decimals)} ${metric.unit}</span>
    </li>
  `;

  els.rankingSummary.innerHTML = "";
  els.rankingSummary.appendChild(list);
}

function renderMixSection() {
  const mix = buildElectricityMix(dataset.records, state.country, state.year);
  const countryName = getCountryLabel(state.country);

  els.pieTitle.textContent = `Dari sumber apa saja listrik ${countryName} dibangkitkan pada ${state.year}?`;
  els.mixTableCaption.textContent = `Rincian sumber pembangkitan listrik ${countryName} pada ${state.year} (Total: ${
    isValidNumber(mix.totalTwh) ? `${formatNumberId(mix.totalTwh, 2)} TWh` : "Data tidak tersedia"
  })`;

  const stage = els.pieCanvas.parentElement;

  if (!mix.hasChartData) {
    stage.hidden = true;
    els.pieEmpty.hidden = false;
    els.mixTableBody.innerHTML = `<tr><td colspan="5">Tidak ada rincian sumber pembangkit listrik untuk ${countryName} pada ${state.year}.</td></tr>`;
    els.mixFootnote.textContent = "";
    if (charts.pie) {
      charts.pie.destroy();
      charts.pie = null;
    }
    return;
  }

  stage.hidden = false;
  els.pieEmpty.hidden = true;

  if (charts.pie) {
    charts.pie.destroy();
  }

  charts.pie = new window.Chart(els.pieCanvas, {
    type: "pie",
    data: {
      labels: mix.chartItems.map((item) => item.label),
      datasets: [
        {
          data: mix.chartItems.map((item) => item.twh),
          backgroundColor: mix.chartItems.map((item) => item.color),
          borderColor: COLORS.surface,
          borderWidth: 2,
          hoverOffset: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      rotation: 0,
      animation: getAnimationConfig(),
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: COLORS.ink,
            usePointStyle: true,
            pointStyle: "rect",
            boxWidth: 10,
            padding: 12,
            font: { size: 12, weight: "500" },
          },
        },
        tooltip: {
          backgroundColor: COLORS.ink,
          titleColor: COLORS.surface,
          bodyColor: "#F3F4F6",
          padding: 12,
          cornerRadius: 6,
          callbacks: {
            label: (ctx) => {
              const item = mix.chartItems[ctx.dataIndex];
              return `${item.label}: ${formatNumberId(item.twh, 2)} TWh (${formatNumberId(item.sharePct, 2)}%)`;
            },
          },
        },
      },
    },
  });

  els.mixTableBody.innerHTML = "";
  for (const item of mix.items) {
    const tr = document.createElement("tr");
    const isRenewable = item.category === "Terbarukan";
    const twhText = isValidNumber(item.twh) ? formatNumberId(item.twh, 2) : "Tidak tercatat";
    const shareText = isValidNumber(item.sharePct)
      ? `${formatNumberId(item.sharePct, 2)}%`
      : "Tidak tercatat";
    const deltaText = isValidNumber(item.deltaTwh)
      ? formatSignedDelta(item.deltaTwh, 2, "TWh")
      : state.year === dataset.metadata.yearRange[0]
        ? "Tahun awal"
        : "Tidak tercatat";

    tr.innerHTML = `
      <td>
        <span class="source-cell">
          <span class="source-swatch" style="background-color: ${item.color};" aria-hidden="true"></span>
          <span>${item.label}</span>
        </span>
      </td>
      <td>
        <span class="type-tag ${isRenewable ? "type-tag-renewable" : "type-tag-fossil"}">
          ${item.category}
        </span>
      </td>
      <td class="num-col">${twhText}</td>
      <td class="num-col">${shareText}</td>
      <td class="num-col">${deltaText}</td>
    `;
    els.mixTableBody.appendChild(tr);
  }

  if (Math.abs(mix.residualTwh) > 0.05) {
    els.mixFootnote.textContent = `Catatan: terdapat selisih pembulatan/sumber lain sebesar ${formatNumberId(mix.residualTwh, 2)} TWh terhadap total pembangkitan.`;
  } else {
    els.mixFootnote.textContent = `Perubahan YoY membandingkan produksi tahun ${state.year} dengan tahun ${state.year - 1} dari dataset resmi OWID.`;
  }
}

function renderAll() {
  if (!dataset) return;
  syncControlsFromState();
  renderKpiSummary();
  renderTrendSection();
  renderComparisonSection();
  renderMixSection();
}

function resetToDefault() {
  state = { ...DEFAULT_STATE };
  renderAll();
}

function setupMobileMenu() {
  const closeMenu = (restoreFocus = false) => {
    els.siteNav.classList.remove("is-open");
    els.menuToggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) {
      els.menuToggle.focus();
    }
  };

  els.menuToggle.addEventListener("click", () => {
    const isOpen = els.siteNav.classList.toggle("is-open");
    els.menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  els.siteNav.addEventListener("click", (event) => {
    if (event.target.closest("a.nav-link")) {
      closeMenu(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && els.siteNav.classList.contains("is-open")) {
      closeMenu(true);
    }
  });
}

function bindEvents() {
  setupMobileMenu();

  els.countrySelect.addEventListener("change", (event) => {
    state.country = event.target.value;
    renderAll();
  });

  els.yearSelect.addEventListener("change", (event) => {
    state.year = Number(event.target.value);
    renderAll();
  });

  els.rangeControls.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-start-year]");
    if (!btn) return;
    state.trendStartYear = Number(btn.dataset.startYear);
    renderAll();
  });

  els.trendMetricTabs.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-trend-metric]");
    if (!btn) return;
    state.trendMetric = btn.dataset.trendMetric;
    renderAll();
  });

  els.barMetricTabs.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-bar-metric]");
    if (!btn) return;
    state.barMetric = btn.dataset.barMetric;
    renderAll();
  });

  els.resetBtn.addEventListener("click", resetToDefault);

  document.addEventListener("click", (event) => {
    if (event.target.closest(".js-reset-default")) {
      resetToDefault();
    }
  });

  els.retryBtn.addEventListener("click", loadDataset);
}

async function loadDataset() {
  setLoadingState(true);
  try {
    const response = await fetch(DATA_URL, { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} saat memuat ${DATA_URL}`);
    }
    const json = await response.json();
    if (!json || !Array.isArray(json.records) || !json.metadata) {
      throw new Error("Struktur file dataset JSON tidak sesuai format.");
    }
    if (!window.Chart) {
      throw new Error("Library Chart.js gagal dimuat dari CDN.");
    }

    dataset = json;
    configureChartDefaults();
    populateFilterOptions(dataset.metadata);
    setLoadingState(false);
    renderAll();
  } catch (err) {
    setErrorState(
      `Gagal memuat data visualisasi (${err.message}). Pastikan server aktif dan klik Muat Ulang Dataset.`
    );
  }
}

document.addEventListener("DOMContentLoaded", () => {
  bindEvents();
  loadDataset();
});
