import {
  getCountryLabel,
  isValidNumber,
  formatNumberId,
  formatSignedDelta,
  buildElectricityMix,
} from "../data-utils.js";
import {
  CHART_COLORS,
  getPieRevealAnimation,
  getPieHoverTransitions,
  getUpdateAnimation,
  observeOnce,
} from "../charts/chart-helpers.js";

const DETACHED_SLICE_OFFSET = 22;

export function mountMixSection(container, store) {
  container.innerHTML = `
    <div class="chapter-header">
      <div class="chapter-heading-wrap">
        <span class="chapter-index" aria-hidden="true">03</span>
        <div>
          <h2 id="pie-title" class="chapter-title">Bauran Sumber Listrik Indonesia (2024)</h2>
          <p id="pie-subtitle" class="chapter-subtitle">Proporsi 6 kelompok sumber · Arahkan kursor atau klik untuk pisahkan irisan</p>
        </div>
      </div>
    </div>

    <div class="mix-layout">
      <div class="chart-card">
        <div class="chart-stage chart-stage-pie">
          <canvas id="pie-chart" role="img" aria-label="Grafik lingkaran komposisi sumber pembangkit listrik"></canvas>
        </div>
        <div id="pie-empty" class="empty-state" role="status" hidden>
          <p class="empty-title">Bauran listrik tidak tersedia.</p>
          <p class="empty-detail">Tidak ada catatan produksi listrik lebih dari nol pada tahun ini.</p>
          <button type="button" class="secondary-btn js-reset-default">Kembali ke Indonesia 2024</button>
        </div>
      </div>

      <div class="table-card">
        <div class="table-wrap">
          <table class="data-table">
            <caption id="mix-table-caption" class="table-caption">Rincian Sumber (TWh)</caption>
            <thead>
              <tr>
                <th scope="col">Sumber</th>
                <th scope="col">Jenis</th>
                <th scope="col" class="num-col">TWh</th>
                <th scope="col" class="num-col">Pangsa</th>
                <th scope="col" class="num-col">YoY</th>
              </tr>
            </thead>
            <tbody id="mix-table-body"></tbody>
          </table>
        </div>
        <p id="mix-footnote" class="chart-footnote"></p>
      </div>
    </div>
  `;

  const titleEl = container.querySelector("#pie-title");
  const subtitleEl = container.querySelector("#pie-subtitle");
  const canvasEl = container.querySelector("#pie-chart");
  const stageEl = canvasEl.parentElement;
  const emptyEl = container.querySelector("#pie-empty");
  const captionEl = container.querySelector("#mix-table-caption");
  const tbodyEl = container.querySelector("#mix-table-body");
  const footnoteEl = container.querySelector("#mix-footnote");

  let chart = null;
  let hasEntered = false;
  let pendingRender = null;
  let currentMix = null;
  let hoveredSourceKey = null;

  function getDisplayedHighlightKey() {
    return hoveredSourceKey || store.getState().activeSourceKey;
  }

  function updateRowClasses(highlightKey) {
    for (const row of tbodyEl.querySelectorAll("tr[data-source-key]")) {
      row.classList.toggle("is-active", row.dataset.sourceKey === highlightKey);
    }
  }

  function syncSliceDetachment(highlightKey, triggerTooltip = false) {
    if (!chart || !currentMix) return;
    const offsets = currentMix.chartItems.map((item) =>
      item.key === highlightKey ? DETACHED_SLICE_OFFSET : 0
    );
    chart.data.datasets[0].offset = offsets;

    if (triggerTooltip) {
      const activeIdx = currentMix.chartItems.findIndex((item) => item.key === highlightKey);
      if (activeIdx >= 0) {
        chart.setActiveElements([{ datasetIndex: 0, index: activeIdx }]);
        chart.tooltip.setActiveElements([{ datasetIndex: 0, index: activeIdx }], { x: 0, y: 0 });
      } else {
        chart.setActiveElements([]);
        chart.tooltip.setActiveElements([], { x: 0, y: 0 });
      }
    }

    chart.options.animation = getUpdateAnimation();
    chart.update();
  }

  tbodyEl.addEventListener("click", (event) => {
    const row = event.target.closest("tr[data-source-key]");
    if (!row) return;
    const key = row.dataset.sourceKey;
    const current = store.getState().activeSourceKey;
    store.setState({ activeSourceKey: current === key ? null : key });
  });

  tbodyEl.addEventListener("pointerover", (event) => {
    const row = event.target.closest("tr[data-source-key]");
    const nextKey = row ? row.dataset.sourceKey : null;
    if (nextKey === hoveredSourceKey) return;
    hoveredSourceKey = nextKey;
    const activeKey = getDisplayedHighlightKey();
    updateRowClasses(activeKey);
    syncSliceDetachment(activeKey, true);
  });

  tbodyEl.addEventListener("pointerleave", () => {
    if (!hoveredSourceKey) return;
    hoveredSourceKey = null;
    const activeKey = getDisplayedHighlightKey();
    updateRowClasses(activeKey);
    syncSliceDetachment(activeKey, true);
  });

  observeOnce(container, () => {
    hasEntered = true;
    if (pendingRender) {
      renderChart(pendingRender.dataset, pendingRender.state, true);
      pendingRender = null;
    }
  });

  function renderTable(dataset, state, mix) {
    const highlightKey = getDisplayedHighlightKey();
    tbodyEl.innerHTML = "";
    for (const item of mix.items) {
      const tr = document.createElement("tr");
      const isRenewable = item.category === "Terbarukan";
      const isPinned = state.activeSourceKey === item.key;
      const isHighlighted = highlightKey === item.key;
      const hasSlice = isValidNumber(item.twh) && item.twh > 0;

      tr.className = `mix-row${isHighlighted ? " is-active" : ""}`;
      if (hasSlice) {
        tr.dataset.sourceKey = item.key;
      }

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
          <button
            type="button"
            class="mix-row-btn"
            ${hasSlice ? `aria-pressed="${isPinned}"` : "disabled"}
          >
            <span class="source-swatch" style="background-color: ${item.color};" aria-hidden="true"></span>
            <span>${item.label}</span>
          </button>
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
      tbodyEl.appendChild(tr);
    }

    if (Math.abs(mix.residualTwh) > 0.05) {
      footnoteEl.textContent = `Selisih pembulatan: ${formatNumberId(mix.residualTwh, 2)} TWh.`;
    } else {
      footnoteEl.textContent = "";
    }
  }

  function renderChart(dataset, state, isInitialReveal) {
    const mix = buildElectricityMix(dataset.records, state.country, state.year);
    const countryName = getCountryLabel(state.country);
    currentMix = mix;
    hoveredSourceKey = null;

    titleEl.textContent = `Bauran Listrik ${countryName} (${state.year})`;
    subtitleEl.textContent = `Total ${
      isValidNumber(mix.totalTwh) ? `${formatNumberId(mix.totalTwh, 2)} TWh` : "tidak tersedia"
    } · Arahkan kursor atau klik untuk pisahkan irisan`;
    captionEl.textContent = `Rincian Sumber Listrik (${state.year})`;

    if (!mix.hasChartData) {
      stageEl.hidden = true;
      emptyEl.hidden = false;
      tbodyEl.innerHTML = `<tr><td colspan="5">Data bauran tidak tersedia.</td></tr>`;
      footnoteEl.textContent = "";
      if (chart) {
        chart.destroy();
        chart = null;
      }
      return;
    }

    stageEl.hidden = false;
    emptyEl.hidden = true;

    const labels = mix.chartItems.map((item) => item.label);
    const values = mix.chartItems.map((item) => item.twh);
    const colors = mix.chartItems.map((item) => item.color);
    const offsets = mix.chartItems.map((item) =>
      item.key === state.activeSourceKey ? DETACHED_SLICE_OFFSET : 0
    );

    if (chart && !isInitialReveal) {
      chart.data.labels = labels;
      chart.data.datasets[0].data = values;
      chart.data.datasets[0].backgroundColor = colors;
      chart.data.datasets[0].offset = offsets;
      chart.options.animation = getUpdateAnimation();
      chart.update();
    } else {
      if (chart) {
        chart.destroy();
      }
      chart = new window.Chart(canvasEl, {
        type: "pie",
        data: {
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: colors,
              borderColor: CHART_COLORS.surface,
              borderWidth: 2,
              offset: offsets,
              hoverOffset: DETACHED_SLICE_OFFSET,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          rotation: 0,
          layout: {
            padding: { top: 14, right: 14, bottom: 8, left: 14 },
          },
          animation: isInitialReveal ? getPieRevealAnimation() : getUpdateAnimation(),
          transitions: getPieHoverTransitions(),
          onHover: (event, elements) => {
            if (event.native?.target) {
              event.native.target.style.cursor = elements.length ? "pointer" : "default";
            }
            const nextKey = elements.length ? currentMix.chartItems[elements[0].index]?.key : null;
            if (nextKey !== hoveredSourceKey) {
              hoveredSourceKey = nextKey;
              updateRowClasses(getDisplayedHighlightKey());
            }
          },
          onClick: (_event, elements) => {
            if (!elements.length || !currentMix) return;
            const clicked = currentMix.chartItems[elements[0].index];
            if (!clicked) return;
            const current = store.getState().activeSourceKey;
            store.setState({
              activeSourceKey: current === clicked.key ? null : clicked.key,
            });
          },
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                color: CHART_COLORS.ink,
                usePointStyle: true,
                pointStyle: "rect",
                boxWidth: 10,
                padding: 14,
                font: { size: 12, weight: "500" },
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
              cornerRadius: 6,
              callbacks: {
                title: (items) => {
                  const item = currentMix.chartItems[items[0].dataIndex];
                  return `${item.label} (${item.category})`;
                },
                label: (ctx) => {
                  const item = currentMix.chartItems[ctx.dataIndex];
                  return `Produksi: ${formatNumberId(item.twh, 2)} TWh`;
                },
                afterLabel: (ctx) => {
                  const item = currentMix.chartItems[ctx.dataIndex];
                  const lines = [`Pangsa: ${formatNumberId(item.sharePct, 2)}% dari total`];
                  if (isValidNumber(item.deltaTwh)) {
                    lines.push(`Perubahan YoY: ${formatSignedDelta(item.deltaTwh, 2, "TWh")}`);
                  }
                  return lines;
                },
              },
            },
          },
        },
      });
    }

    renderTable(dataset, state, mix);
    if (!isInitialReveal && state.activeSourceKey) {
      syncSliceDetachment(state.activeSourceKey, true);
    }
  }

  return {
    update(dataset, state, prevState) {
      if (!hasEntered) {
        pendingRender = { dataset, state };
        const countryName = getCountryLabel(state.country);
        titleEl.textContent = `Bauran Listrik ${countryName} (${state.year})`;
        return;
      }

      const onlyHighlightChanged =
        prevState &&
        prevState.country === state.country &&
        prevState.year === state.year &&
        prevState.activeSourceKey !== state.activeSourceKey;

      if (onlyHighlightChanged && currentMix) {
        renderTable(dataset, state, currentMix);
        syncSliceDetachment(getDisplayedHighlightKey(), Boolean(state.activeSourceKey));
        return;
      }

      if (
        prevState &&
        prevState.country === state.country &&
        prevState.year === state.year &&
        prevState.activeSourceKey === state.activeSourceKey
      ) {
        return;
      }

      renderChart(dataset, state, false);
    },
  };
}
