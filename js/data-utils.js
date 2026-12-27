export const COUNTRY_LABELS_ID = {
  Brunei: "Brunei Darussalam",
  Cambodia: "Kamboja",
  Indonesia: "Indonesia",
  Laos: "Laos",
  Malaysia: "Malaysia",
  Myanmar: "Myanmar",
  Philippines: "Filipina",
  Singapore: "Singapura",
  Thailand: "Thailand",
  Vietnam: "Vietnam",
};

export const MIX_SOURCE_DEFINITIONS = [
  {
    key: "coal",
    label: "Batu Bara",
    category: "Fosil",
    color: "#1F2937",
    fields: ["coalElectricity"],
  },
  {
    key: "gas",
    label: "Gas Alam",
    category: "Fosil",
    color: "#B45309",
    fields: ["gasElectricity"],
  },
  {
    key: "hydro",
    label: "Hidro (Air)",
    category: "Terbarukan",
    color: "#0369A1",
    fields: ["hydroElectricity"],
  },
  {
    key: "bioGeo",
    label: "Bioenergi & Panas Bumi",
    category: "Terbarukan",
    color: "#4D7C0F",
    fields: ["biofuelElectricity", "otherRenewableElectricity"],
  },
  {
    key: "solarWind",
    label: "Surya & Angin",
    category: "Terbarukan",
    color: "#0F766E",
    fields: ["solarElectricity", "windElectricity"],
  },
  {
    key: "oil",
    label: "Minyak",
    category: "Fosil",
    color: "#B43B15",
    fields: ["oilElectricity"],
  },
];

export function getCountryLabel(country) {
  return COUNTRY_LABELS_ID[country] || country;
}

export function isValidNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

export function formatNumberId(value, decimals = 2) {
  if (!isValidNumber(value)) {
    return "Data tidak tersedia";
  }
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatSignedDelta(value, decimals = 2, suffix = "") {
  if (!isValidNumber(value)) {
    return "Pembanding tahun sebelumnya tidak tersedia";
  }
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  const formatted = formatNumberId(Math.abs(value), decimals);
  return `${sign}${formatted}${suffix ? " " + suffix : ""}`;
}

function findRecord(records, country, year) {
  return records.find((r) => r.country === country && r.year === year) || null;
}

function diffOrNull(current, previous) {
  if (!isValidNumber(current) || !isValidNumber(previous)) {
    return null;
  }
  return Number((current - previous).toFixed(3));
}

export function buildCountrySummary(records, country, year) {
  const current = findRecord(records, country, year);
  if (!current) {
    return {
      country,
      year,
      hasData: false,
      totalTwh: null,
      totalDeltaTwh: null,
      renewablesSharePct: null,
      renewablesDeltaPct: null,
      carbonIntensity: null,
      carbonDelta: null,
      emissionsMt: null,
      emissionsDeltaMt: null,
    };
  }

  const previous = findRecord(records, country, year - 1);
  return {
    country,
    year,
    hasData: true,
    totalTwh: isValidNumber(current.electricityGeneration) ? current.electricityGeneration : null,
    totalDeltaTwh: diffOrNull(current.electricityGeneration, previous?.electricityGeneration),
    renewablesSharePct: isValidNumber(current.renewablesShareElec)
      ? current.renewablesShareElec
      : null,
    renewablesDeltaPct: diffOrNull(current.renewablesShareElec, previous?.renewablesShareElec),
    carbonIntensity: isValidNumber(current.carbonIntensityElec)
      ? current.carbonIntensityElec
      : null,
    carbonDelta: diffOrNull(current.carbonIntensityElec, previous?.carbonIntensityElec),
    emissionsMt: isValidNumber(current.greenhouseGasEmissions)
      ? current.greenhouseGasEmissions
      : null,
    emissionsDeltaMt: diffOrNull(
      current.greenhouseGasEmissions,
      previous?.greenhouseGasEmissions
    ),
  };
}

export function buildTrendSeries(records, country, startYear, endYear) {
  const filtered = records
    .filter((r) => r.country === country && r.year >= startYear && r.year <= endYear)
    .sort((a, b) => a.year - b.year);

  const years = filtered.map((r) => r.year);
  const fossilTwh = filtered.map((r) =>
    isValidNumber(r.fossilElectricity) ? r.fossilElectricity : null
  );
  const renewablesTwh = filtered.map((r) =>
    isValidNumber(r.renewablesElectricity) ? r.renewablesElectricity : null
  );
  const emissionsMt = filtered.map((r) =>
    isValidNumber(r.greenhouseGasEmissions) ? r.greenhouseGasEmissions : null
  );

  const hasGenerationData =
    fossilTwh.some((v) => v !== null) || renewablesTwh.some((v) => v !== null);
  const hasEmissionsData = emissionsMt.some((v) => v !== null);

  const firstRecord = filtered[0] || null;
  const lastRecord = filtered[filtered.length - 1] || null;

  return {
    years,
    fossilTwh,
    renewablesTwh,
    emissionsMt,
    hasData: filtered.length > 0 && (hasGenerationData || hasEmissionsData),
    hasGenerationData,
    hasEmissionsData,
    summary: {
      startYear: firstRecord?.year ?? startYear,
      endYear: lastRecord?.year ?? endYear,
      fossilStart: firstRecord?.fossilElectricity ?? null,
      fossilEnd: lastRecord?.fossilElectricity ?? null,
      renewablesStart: firstRecord?.renewablesElectricity ?? null,
      renewablesEnd: lastRecord?.renewablesElectricity ?? null,
      emissionsStart: firstRecord?.greenhouseGasEmissions ?? null,
      emissionsEnd: lastRecord?.greenhouseGasEmissions ?? null,
    },
  };
}

export function buildAseanRanking(records, year, metricKey, focusCountry) {
  const yearRows = records.filter((r) => r.year === year);
  const validItems = [];
  const missingCountries = [];

  for (const row of yearRows) {
    const value = row[metricKey];
    if (isValidNumber(value)) {
      validItems.push({
        country: row.country,
        label: getCountryLabel(row.country),
        value,
        isFocus: row.country === focusCountry,
      });
    } else {
      missingCountries.push(row.country);
    }
  }

  validItems.sort((a, b) => b.value - a.value || a.label.localeCompare(b.label, "id"));

  const rankedItems = validItems.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  const focusEntry = rankedItems.find((item) => item.country === focusCountry) || null;

  return {
    items: rankedItems,
    missingCountries: missingCountries.sort((a, b) => a.localeCompare(b)),
    focusRank: focusEntry ? focusEntry.rank : null,
    focusValue: focusEntry ? focusEntry.value : null,
    totalRanked: rankedItems.length,
    highest: rankedItems[0] || null,
    lowest: rankedItems[rankedItems.length - 1] || null,
    hasData: rankedItems.length > 0,
  };
}

// Keep null only when every component in a paired source is absent so partial data is preserved.
function sumNullableFields(record, fields) {
  if (!record) return null;
  let hasAny = false;
  let sum = 0;
  for (const field of fields) {
    if (isValidNumber(record[field])) {
      hasAny = true;
      sum += record[field];
    }
  }
  return hasAny ? Number(sum.toFixed(3)) : null;
}

export function buildElectricityMix(records, country, year) {
  const current = findRecord(records, country, year);
  const previous = findRecord(records, country, year - 1);
  const totalTwh = isValidNumber(current?.electricityGeneration)
    ? current.electricityGeneration
    : null;

  if (!current || !isValidNumber(totalTwh) || totalTwh <= 0) {
    return {
      totalTwh,
      items: [],
      chartItems: [],
      residualTwh: 0,
      hasChartData: false,
    };
  }

  let reportedSum = 0;
  const items = MIX_SOURCE_DEFINITIONS.map((def) => {
    const twh = sumNullableFields(current, def.fields);
    const prevTwh = sumNullableFields(previous, def.fields);
    if (isValidNumber(twh)) {
      reportedSum += twh;
    }
    const sharePct = isValidNumber(twh) ? Number(((twh / totalTwh) * 100).toFixed(2)) : null;
    const deltaTwh = diffOrNull(twh, prevTwh);

    return {
      key: def.key,
      label: def.label,
      category: def.category,
      color: def.color,
      twh,
      sharePct,
      deltaTwh,
    };
  });

  items.sort((a, b) => {
    const aVal = isValidNumber(a.twh) ? a.twh : -1;
    const bVal = isValidNumber(b.twh) ? b.twh : -1;
    return bVal - aVal;
  });

  const chartItems = items.filter((item) => isValidNumber(item.twh) && item.twh > 0);
  const residualTwh = Number((totalTwh - reportedSum).toFixed(3));

  return {
    totalTwh,
    items,
    chartItems,
    residualTwh,
    hasChartData: chartItems.length > 0,
  };
}
