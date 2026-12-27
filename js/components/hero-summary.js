import {
  getCountryLabel,
  isValidNumber,
  formatNumberId,
  formatSignedDelta,
  buildCountrySummary,
} from "../data-utils.js";

export function mountHeroSummary(container, store) {
  container.innerHTML = `
    <div class="lead-copy">
      <h1 id="page-title" class="page-title">Transisi Energi Listrik ASEAN</h1>
      <p class="page-subtitle">
        Data pembangkitan listrik dan emisi 10 negara ASEAN (2000-2024), sumber Our World in Data.
      </p>

      <div class="kpi-strip" aria-labelledby="kpi-heading">
        <h2 id="kpi-heading" class="kpi-heading">Indonesia · 2024</h2>
        <dl class="kpi-grid">
          <div class="kpi-item">
            <dt class="kpi-label">Total Listrik</dt>
            <dd id="kpi-total" class="kpi-value">Memuat...</dd>
            <dd id="kpi-total-delta" class="kpi-delta"></dd>
          </div>
          <div class="kpi-item">
            <dt class="kpi-label">Energi Terbarukan</dt>
            <dd id="kpi-renewables" class="kpi-value kpi-value-accent">Memuat...</dd>
            <dd id="kpi-renewables-delta" class="kpi-delta"></dd>
          </div>
          <div class="kpi-item">
            <dt class="kpi-label">Intensitas Karbon</dt>
            <dd id="kpi-carbon" class="kpi-value kpi-value-fossil">Memuat...</dd>
            <dd id="kpi-carbon-delta" class="kpi-delta"></dd>
          </div>
        </dl>
      </div>
    </div>

    <aside class="control-panel" aria-labelledby="filter-heading">
      <div class="control-panel-header">
        <h2 id="filter-heading" class="control-title">Filter</h2>
        <button type="button" id="reset-filters-btn" class="reset-btn">
          Reset
        </button>
      </div>

      <div class="control-grid">
        <div class="field-group">
          <label for="country-select" class="field-label">Negara Fokus</label>
          <select id="country-select" class="field-select" name="country">
            <option value="Indonesia">Indonesia</option>
          </select>
        </div>

        <div class="field-group">
          <label for="year-select" class="field-label">Tahun Snapshot</label>
          <select id="year-select" class="field-select" name="year">
            <option value="2024">2024</option>
          </select>
        </div>
      </div>

      <fieldset class="range-fieldset">
        <legend class="field-label">Rentang Tren</legend>
        <div id="range-controls" class="segmented-group" role="group" aria-label="Pilih rentang tahun tren">
          <button type="button" class="seg-btn" data-start-year="2000" aria-pressed="true">2000-2024</button>
          <button type="button" class="seg-btn" data-start-year="2010" aria-pressed="false">2010-2024</button>
          <button type="button" class="seg-btn" data-start-year="2015" aria-pressed="false">2015-2024</button>
        </div>
      </fieldset>
    </aside>
  `;

  const countrySelect = container.querySelector("#country-select");
  const yearSelect = container.querySelector("#year-select");
  const rangeControls = container.querySelector("#range-controls");
  const resetBtn = container.querySelector("#reset-filters-btn");
  const kpiHeading = container.querySelector("#kpi-heading");
  const kpiTotal = container.querySelector("#kpi-total");
  const kpiTotalDelta = container.querySelector("#kpi-total-delta");
  const kpiRenewables = container.querySelector("#kpi-renewables");
  const kpiRenewablesDelta = container.querySelector("#kpi-renewables-delta");
  const kpiCarbon = container.querySelector("#kpi-carbon");
  const kpiCarbonDelta = container.querySelector("#kpi-carbon-delta");

  countrySelect.addEventListener("change", (event) => {
    store.setState({ country: event.target.value, activeSourceKey: null });
  });

  yearSelect.addEventListener("change", (event) => {
    store.setState({ year: Number(event.target.value), activeSourceKey: null });
  });

  rangeControls.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-start-year]");
    if (!btn) return;
    store.setState({ trendStartYear: Number(btn.dataset.startYear) });
  });

  resetBtn.addEventListener("click", () => store.reset());

  return {
    populateOptions(metadata) {
      const countries = [...metadata.countries].sort((a, b) =>
        getCountryLabel(a).localeCompare(getCountryLabel(b), "id")
      );
      countrySelect.innerHTML = "";
      for (const country of countries) {
        const opt = document.createElement("option");
        opt.value = country;
        opt.textContent = getCountryLabel(country);
        countrySelect.appendChild(opt);
      }

      const [minYear, maxYear] = metadata.yearRange;
      yearSelect.innerHTML = "";
      for (let y = maxYear; y >= minYear; y -= 1) {
        const opt = document.createElement("option");
        opt.value = String(y);
        opt.textContent = String(y);
        yearSelect.appendChild(opt);
      }
    },

    update(dataset, state) {
      countrySelect.value = state.country;
      yearSelect.value = String(state.year);

      for (const btn of rangeControls.querySelectorAll("button[data-start-year]")) {
        const active = Number(btn.dataset.startYear) === state.trendStartYear;
        btn.setAttribute("aria-pressed", String(active));
      }

      const summary = buildCountrySummary(dataset.records, state.country, state.year);
      const countryName = getCountryLabel(state.country);
      kpiHeading.textContent = `${countryName} · ${state.year}`;

      if (!summary.hasData) {
        kpiTotal.textContent = "Data tidak tersedia";
        kpiTotalDelta.textContent = `Tahun ${state.year} kosong`;
        kpiRenewables.textContent = "Data tidak tersedia";
        kpiRenewablesDelta.textContent = `Tahun ${state.year} kosong`;
        kpiCarbon.textContent = "Data tidak tersedia";
        kpiCarbonDelta.textContent = `Tahun ${state.year} kosong`;
        return;
      }

      const prevYear = state.year - 1;

      kpiTotal.innerHTML = isValidNumber(summary.totalTwh)
        ? `${formatNumberId(summary.totalTwh, 2)}<span class="kpi-unit">TWh</span>`
        : "Data tidak tersedia";
      kpiTotalDelta.textContent = isValidNumber(summary.totalDeltaTwh)
        ? `${formatSignedDelta(summary.totalDeltaTwh, 2, "TWh")} vs ${prevYear}`
        : `Tanpa pembanding ${prevYear}`;

      kpiRenewables.innerHTML = isValidNumber(summary.renewablesSharePct)
        ? `${formatNumberId(summary.renewablesSharePct, 1)}<span class="kpi-unit">%</span>`
        : "Data tidak tersedia";
      kpiRenewablesDelta.textContent = isValidNumber(summary.renewablesDeltaPct)
        ? `${formatSignedDelta(summary.renewablesDeltaPct, 1, "poin")} vs ${prevYear}`
        : `Tanpa pembanding ${prevYear}`;

      kpiCarbon.innerHTML = isValidNumber(summary.carbonIntensity)
        ? `${formatNumberId(summary.carbonIntensity, 0)}<span class="kpi-unit">gCO2/kWh</span>`
        : "Data tidak tersedia";
      kpiCarbonDelta.textContent = isValidNumber(summary.carbonDelta)
        ? `${formatSignedDelta(summary.carbonDelta, 0, "g")} vs ${prevYear}`
        : `Tanpa pembanding ${prevYear}`;
    },
  };
}
