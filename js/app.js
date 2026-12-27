import { createStore } from "./state.js";
import { configureChartDefaults } from "./charts/chart-helpers.js";
import { mountHeader } from "./components/header.js";
import { mountHeroSummary } from "./components/hero-summary.js";
import { mountTrendSection } from "./components/trend-section.js";
import { mountComparisonSection } from "./components/comparison-section.js";
import { mountMixSection } from "./components/mix-section.js";
import { mountFooter } from "./components/footer.js";

const DATA_URL = "./data/asean-energy-2000-2024.json";

const store = createStore();
let dataset = null;

const els = {
  headerRoot: document.getElementById("header-root"),
  heroRoot: document.getElementById("hero-root"),
  trendRoot: document.getElementById("tren"),
  comparisonRoot: document.getElementById("perbandingan"),
  mixRoot: document.getElementById("bauran"),
  footerRoot: document.getElementById("metodologi"),
  appStatus: document.getElementById("app-status"),
  errorPanel: document.getElementById("error-panel"),
  errorMessage: document.getElementById("error-message"),
  retryBtn: document.getElementById("retry-load-btn"),
  dashboardContent: document.getElementById("dashboard-content"),
};

let heroComponent = null;
let trendComponent = null;
let comparisonComponent = null;
let mixComponent = null;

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

function renderAll(state, prevState = null) {
  if (!dataset) return;
  heroComponent.update(dataset, state, prevState);
  trendComponent.update(dataset, state, prevState);
  comparisonComponent.update(dataset, state, prevState);
  mixComponent.update(dataset, state, prevState);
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
      throw new Error("Format dataset JSON tidak valid.");
    }
    if (!window.Chart) {
      throw new Error("Library Chart.js gagal dimuat.");
    }

    dataset = json;
    configureChartDefaults();
    heroComponent.populateOptions(dataset.metadata);
    setLoadingState(false);
    renderAll(store.getState(), null);
  } catch (err) {
    setErrorState(`Gagal memuat data (${err.message}). Klik Muat Ulang Dataset untuk mencoba lagi.`);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  mountHeader(els.headerRoot);
  heroComponent = mountHeroSummary(els.heroRoot, store);
  trendComponent = mountTrendSection(els.trendRoot, store);
  comparisonComponent = mountComparisonSection(els.comparisonRoot, store);
  mixComponent = mountMixSection(els.mixRoot, store);
  mountFooter(els.footerRoot);

  store.subscribe((nextState, prevState) => {
    renderAll(nextState, prevState);
  });

  document.addEventListener("click", (event) => {
    if (event.target.closest(".js-reset-default")) {
      store.reset();
    }
  });

  els.retryBtn.addEventListener("click", loadDataset);
  loadDataset();
});
