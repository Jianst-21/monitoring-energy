import csv
import datetime as dt
import io
import json
import pathlib
import urllib.request

OWID_CSV_URL = "https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-data.csv"
ASEAN_COUNTRIES = [
    "Brunei",
    "Cambodia",
    "Indonesia",
    "Laos",
    "Malaysia",
    "Myanmar",
    "Philippines",
    "Singapore",
    "Thailand",
    "Vietnam",
]
START_YEAR = 2000
END_YEAR = 2024
OUTPUT_PATH = pathlib.Path(__file__).resolve().parent.parent / "data" / "asean-energy-2000-2024.json"


def parse_float(raw: str | None) -> float | None:
    if raw is None or raw.strip() == "":
        return None
    return round(float(raw), 3)


def parse_int(raw: str | None) -> int | None:
    if raw is None or raw.strip() == "":
        return None
    return int(round(float(raw)))


def main() -> None:
    request = urllib.request.Request(OWID_CSV_URL, headers={"User-Agent": "asean-energy-dashboard/1.0"})
    with urllib.request.urlopen(request, timeout=60) as response:
        text = response.read().decode("utf-8")

    reader = csv.DictReader(io.StringIO(text))
    asean_set = set(ASEAN_COUNTRIES)
    records = []

    for row in reader:
        country = row.get("country", "")
        if country not in asean_set:
            continue

        year_raw = row.get("year", "")
        if not year_raw.isdigit():
            continue

        year = int(year_raw)
        if year < START_YEAR or year > END_YEAR:
            continue

        records.append(
            {
                "country": country,
                "isoCode": row.get("iso_code") or None,
                "year": year,
                "population": parse_int(row.get("population")),
                "electricityGeneration": parse_float(row.get("electricity_generation")),
                "fossilElectricity": parse_float(row.get("fossil_electricity")),
                "renewablesElectricity": parse_float(row.get("renewables_electricity")),
                "coalElectricity": parse_float(row.get("coal_electricity")),
                "gasElectricity": parse_float(row.get("gas_electricity")),
                "oilElectricity": parse_float(row.get("oil_electricity")),
                "hydroElectricity": parse_float(row.get("hydro_electricity")),
                "solarElectricity": parse_float(row.get("solar_electricity")),
                "windElectricity": parse_float(row.get("wind_electricity")),
                "biofuelElectricity": parse_float(row.get("biofuel_electricity")),
                "otherRenewableElectricity": parse_float(
                    row.get("other_renewable_exc_biofuel_electricity")
                ),
                "renewablesShareElec": parse_float(row.get("renewables_share_elec")),
                "fossilShareElec": parse_float(row.get("fossil_share_elec")),
                "greenhouseGasEmissions": parse_float(row.get("greenhouse_gas_emissions")),
                "carbonIntensityElec": parse_float(row.get("carbon_intensity_elec")),
                "perCapitaElectricity": parse_float(row.get("per_capita_electricity")),
            }
        )

    records.sort(key=lambda item: (item["country"], item["year"]))

    payload = {
        "metadata": {
            "source": "Our World in Data Energy Dataset (Ember & Energy Institute)",
            "sourceUrl": "https://github.com/owid/energy-data",
            "extractedAt": dt.date.today().isoformat(),
            "yearRange": [START_YEAR, END_YEAR],
            "countries": ASEAN_COUNTRIES,
            "recordCount": len(records),
        },
        "records": records,
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(records)} ASEAN records to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
