import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  COUNTRY_LABELS_ID,
  formatNumberId,
  buildCountrySummary,
  buildTrendSeries,
  buildAseanRanking,
  buildElectricityMix,
} from "../js/data-utils.js";
import { createStore, DEFAULT_STATE } from "../js/state.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const datasetPath = path.resolve(__dirname, "../data/asean-energy-2000-2024.json");
const realDataset = JSON.parse(fs.readFileSync(datasetPath, "utf-8"));

test("formatNumberId formats numbers in Indonesian locale and handles null safely", () => {
  assert.equal(formatNumberId(371.54, 2), "371,54");
  assert.equal(formatNumberId(1310.6, 1), "1.310,6");
  assert.equal(formatNumberId(null, 2), "Data tidak tersedia");
  assert.equal(formatNumberId(undefined, 2), "Data tidak tersedia");
  assert.equal(formatNumberId(Number.NaN, 2), "Data tidak tersedia");
});

test("buildCountrySummary computes YoY deltas for 2024 and null deltas for year 2000", () => {
  const idn2024 = buildCountrySummary(realDataset.records, "Indonesia", 2024);
  assert.equal(idn2024.hasData, true);
  assert.equal(idn2024.totalTwh, 371.54);
  assert.equal(Number(idn2024.totalDeltaTwh.toFixed(2)), 20.94);
  assert.equal(idn2024.renewablesSharePct, 18.09);
  assert.equal(idn2024.carbonIntensity, 680.25);

  const idn2000 = buildCountrySummary(realDataset.records, "Indonesia", 2000);
  assert.equal(idn2000.hasData, true);
  assert.equal(idn2000.totalDeltaTwh, null);
  assert.equal(idn2000.renewablesDeltaPct, null);
  assert.equal(idn2000.carbonDelta, null);
});

test("buildTrendSeries filters year range and preserves null gaps without zero-coercion", () => {
  const sample = [
    {
      country: "Indonesia",
      year: 2019,
      fossilElectricity: 200,
      renewablesElectricity: 40,
      greenhouseGasEmissions: 180,
    },
    {
      country: "Indonesia",
      year: 2020,
      fossilElectricity: 210,
      renewablesElectricity: null,
      greenhouseGasEmissions: null,
    },
    {
      country: "Indonesia",
      year: 2021,
      fossilElectricity: 230,
      renewablesElectricity: 55,
      greenhouseGasEmissions: 195,
    },
  ];

  const trend = buildTrendSeries(sample, "Indonesia", 2020, 2021);
  assert.deepEqual(trend.years, [2020, 2021]);
  assert.deepEqual(trend.fossilTwh, [210, 230]);
  assert.deepEqual(trend.renewablesTwh, [null, 55]);
  assert.deepEqual(trend.emissionsMt, [null, 195]);
  assert.equal(trend.hasData, true);
});

test("buildAseanRanking sorts descending and excludes null countries instead of coercing to zero", () => {
  const sample = [
    { country: "Indonesia", year: 2024, carbonIntensityElec: 680.25 },
    { country: "Laos", year: 2024, carbonIntensityElec: 232.08 },
    { country: "Brunei", year: 2024, carbonIntensityElec: null },
    { country: "Vietnam", year: 2024, carbonIntensityElec: 484.32 },
  ];

  const ranking = buildAseanRanking(sample, 2024, "carbonIntensityElec", "Indonesia");
  assert.deepEqual(
    ranking.items.map((item) => item.country),
    ["Indonesia", "Vietnam", "Laos"]
  );
  assert.deepEqual(ranking.missingCountries, ["Brunei"]);
  assert.equal(ranking.focusRank, 1);
  assert.equal(ranking.totalRanked, 3);
  assert.equal(ranking.highest.country, "Indonesia");
  assert.equal(ranking.lowest.country, "Laos");
});

test("buildElectricityMix combines paired sources cleanly when one side is null and detects empty state", () => {
  const partialRecord = [
    {
      country: "Singapore",
      year: 2024,
      electricityGeneration: 10,
      coalElectricity: 0,
      gasElectricity: 8,
      oilElectricity: 1,
      hydroElectricity: null,
      solarElectricity: 1,
      windElectricity: null,
      biofuelElectricity: null,
      otherRenewableElectricity: null,
    },
  ];

  const mix = buildElectricityMix(partialRecord, "Singapore", 2024);
  assert.equal(mix.hasChartData, true);
  assert.equal(mix.items[0].key, "gas");
  assert.equal(mix.items[0].twh, 8);
  assert.equal(mix.items[0].sharePct, 80);

  const solarWind = mix.items.find((item) => item.key === "solarWind");
  assert.equal(solarWind.twh, 1);
  assert.equal(solarWind.sharePct, 10);

  const bioGeo = mix.items.find((item) => item.key === "bioGeo");
  assert.equal(bioGeo.twh, null);
  assert.equal(bioGeo.sharePct, null);

  const emptyMix = buildElectricityMix(
    [{ country: "Test", year: 2024, electricityGeneration: 0 }],
    "Test",
    2024
  );
  assert.equal(emptyMix.hasChartData, false);
});

test("buildElectricityMix reconciles real Indonesia 2024 OWID dataset accurately", () => {
  const mix = buildElectricityMix(realDataset.records, "Indonesia", 2024);
  assert.equal(mix.hasChartData, true);
  assert.equal(mix.totalTwh, 371.54);
  assert.equal(mix.items[0].key, "coal");
  assert.equal(mix.items[0].twh, 228.43);
  assert.ok(Math.abs(mix.items[0].sharePct - 61.48) < 0.05);
  assert.ok(Math.abs(mix.residualTwh) < 0.05);
  assert.equal(COUNTRY_LABELS_ID.Singapore, "Singapura");
});

test("createStore notifies subscribers only on actual changes and resets cleanly", () => {
  const store = createStore();
  const events = [];
  const unsubscribe = store.subscribe((next, prev) => {
    events.push({ next, prev });
  });

  store.setState({ country: "Indonesia" });
  assert.equal(events.length, 0);

  store.setState({ country: "Vietnam", year: 2020 });
  assert.equal(events.length, 1);
  assert.equal(store.getState().country, "Vietnam");
  assert.equal(store.getState().year, 2020);

  store.reset();
  assert.deepEqual(store.getState(), DEFAULT_STATE);
  assert.equal(events.length, 2);

  unsubscribe();
  store.setState({ country: "Laos" });
  assert.equal(events.length, 2);
});
