import { describe, expect, it } from "vitest";
import { PRESETS } from "../data/presets";
import { SITE_BY_ID } from "../data/sites";
import type { AppConfig } from "../types";
import {
  applyBaselineStyle,
  applyPreset,
  createDefaultConfig,
  normalizeConfig,
  resolveSiteColor,
  setSiteColor,
} from "./config";
import { decodeConfig, encodeConfig } from "./share";

describe("figure configuration", () => {
  it("starts with a blank Hammer globe and enabled automatic baselines", () => {
    const config = createDefaultConfig();
    expect(config.projection.name).toBe("hammer");
    expect(config.selectedSites).toEqual({});
    expect(config.baselines.enabled).toBe(true);
    expect(config.baselines.geometry).toBe("auto");
    expect(config.map.backgroundStyle).toBe("satellite");
    expect(config.labelOverrides).toEqual({});
    expect(Object.values(config.groups).map((group) => group.name)).toEqual([
      "Group 1",
      "Group 2",
      "Group 3",
    ]);
  });

  it("loads the requested ngEHT Phase 2 preset", () => {
    const preset = PRESETS.find((candidate) => candidate.id === "ngeht-phase-2")!;
    const config = applyPreset(createDefaultConfig(), preset);
    expect(Object.keys(config.selectedSites)).toHaveLength(24);
    expect(config.selectedSites.ALMA).toBe("eht");
    expect(config.selectedSites.BAJA).toBe("ngeht");
    expect(config.selectedSites.HESS).toBe("other");
  });

  it("lists array presets alphabetically", () => {
    const names = PRESETS.filter((preset) => preset.id !== "blank").map(
      (preset) => preset.name,
    );
    expect(names).toEqual([...names].sort((first, second) => first.localeCompare(second)));
  });

  it("preserves the requested preset memberships", () => {
    const expected: Record<string, string[]> = {
      EAVN: [
        "HIT",
        "IRK",
        "ISG",
        "KNM",
        "KVNPC",
        "KVNTN",
        "KVNUS",
        "KVNYS",
        "MIZ",
        "NAN",
        "NOR",
        "OGA",
        "SHE",
        "TAK",
        "TNMA",
        "UDSC",
        "YAM",
      ],
      "EHT (2017)": ["ALMA", "APEX", "IRAM", "JCMT", "LMT", "SMA", "SMT", "SPT"],
      "EHT (2018)": [
        "ALMA",
        "APEX",
        "GLT",
        "IRAM",
        "JCMT",
        "LMT",
        "SMA",
        "SMT",
        "SPT",
      ],
      "EHT (2021)": [
        "ALMA",
        "APEX",
        "GLT",
        "IRAM",
        "JCMT",
        "KP",
        "NOEMA",
        "SMA",
        "SMT",
        "SPT",
      ],
      "EHT (2022)": [
        "ALMA",
        "APEX",
        "GLT",
        "IRAM",
        "JCMT",
        "KP",
        "LMT",
        "NOEMA",
        "SMA",
        "SMT",
        "SPT",
      ],
      "EHT (2023)": [
        "ALMA",
        "APEX",
        "GLT",
        "JCMT",
        "KP",
        "LMT",
        "NOEMA",
        "SMA",
        "SMT",
        "SPT",
      ],
      "EHT (2024)": [
        "ALMA",
        "APEX",
        "GLT",
        "IRAM",
        "JCMT",
        "KP",
        "KVNYS",
        "LMT",
        "NOEMA",
        "SMA",
        "SMT",
        "SPT",
      ],
      EVN: [
        "CAM",
        "EFF",
        "HART",
        "IRB",
        "JOD",
        "KNM",
        "KVNTN",
        "KVNUS",
        "KVNYS",
        "MED",
        "MET",
        "NAN",
        "NOTO",
        "ONS",
        "SHE",
        "SRT",
        "TNMA",
        "TOR",
        "WETTZ",
        "WSRT",
        "YEB",
      ],
      GMVA: [
        "ALMA",
        "APEX",
        "EFF",
        "GBT",
        "IRAM",
        "KVNPC",
        "KVNTN",
        "KVNUS",
        "KVNYS",
        "MET",
        "NOEMA",
        "ONS",
        "VLBBR",
        "VLBFD",
        "VLBKP",
        "VLBLA",
        "VLBMK",
        "VLBNL",
        "VLBOV",
        "VLBPT",
        "YEB",
      ],
      "ngEHT (Phase 1)": [
        "ALMA",
        "APEX",
        "BAJA",
        "CNI",
        "GLT",
        "HAY",
        "IRAM",
        "JCMT",
        "JELM",
        "KP",
        "KVNPC",
        "KVNYS",
        "LAS",
        "LMT",
        "NOEMA",
        "OVRO",
        "SMA",
        "SMT",
        "SPT",
      ],
      "ngEHT (Phase 2)": [
        "ALMA",
        "APEX",
        "BAJA",
        "BOL",
        "CNI",
        "GLT",
        "HAY",
        "HESS",
        "IRAM",
        "JCMT",
        "JELM",
        "KILI",
        "KP",
        "KVNPC",
        "KVNYS",
        "LAS",
        "LMT",
        "NOEMA",
        "OVRO",
        "SGO",
        "SMA",
        "SMT",
        "SPT",
        "SPX",
      ],
      VGOS: [
        "AGGO",
        "BDRY",
        "EFF",
        "GARS",
        "GGAO",
        "HART",
        "HOB",
        "ISH",
        "JARE",
        "KATH",
        "KOKEE",
        "MACGO",
        "MAT",
        "MED",
        "MET",
        "MIZ",
        "NAN",
        "NOTO",
        "NYALE",
        "ONSNE",
        "ONSSW",
        "PRKS",
        "ROEN",
        "SEJ",
        "SHE",
        "SVET",
        "TNMA",
        "WARK",
        "WEST",
        "WETTZ",
        "YAR",
        "YEB",
        "ZELE",
      ],
      VLBA: [
        "VLBBR",
        "VLBFD",
        "VLBHN",
        "VLBKP",
        "VLBLA",
        "VLBMK",
        "VLBNL",
        "VLBOV",
        "VLBPT",
        "VLBSC",
      ],
    };

    for (const [name, siteIds] of Object.entries(expected)) {
      const preset = PRESETS.find((candidate) => candidate.name === name);
      expect(Object.keys(preset?.siteGroups ?? {}).sort()).toEqual([...siteIds].sort());
    }
  });

  it("only references stations present in the catalog", () => {
    for (const preset of PRESETS) {
      for (const siteId of Object.keys(preset.siteGroups)) {
        expect(SITE_BY_ID.has(siteId), `${preset.name}: ${siteId}`).toBe(true);
      }
    }
  });

  it("bounds imported canvas dimensions", () => {
    const value = {
      ...createDefaultConfig(),
      figure: {
        ...createDefaultConfig().figure,
        width: 100_000,
        height: 1,
      },
    };
    const normalized = normalizeConfig(value);
    expect(normalized.figure.width).toBe(6000);
    expect(normalized.figure.height).toBe(300);
  });

  it("accepts secondary projections and rejects unknown projection names", () => {
    const secondary = createDefaultConfig();
    secondary.projection.name = "strebe";
    expect(normalizeConfig(secondary).projection.name).toBe("strebe");

    const unknown = createDefaultConfig() as unknown as {
      projection: { name: string };
    };
    unknown.projection.name = "mercator";
    expect(normalizeConfig(unknown).projection.name).toBe("hammer");
  });

  it("migrates projects saved before selectable globe backgrounds", () => {
    const legacy = createDefaultConfig() as AppConfig & {
      map: AppConfig["map"] & { showRaster?: boolean };
    };
    delete (legacy.map as Partial<AppConfig["map"]>).backgroundStyle;
    legacy.map.showRaster = false;

    expect(normalizeConfig(legacy).map.backgroundStyle).toBe("three-color");
  });

  it("applies and resets marker and label overrides independently of their defaults", () => {
    const config = createDefaultConfig();
    config.selectedSites = { ALMA: "eht", APEX: "eht" };
    const markerEdited = setSiteColor(config, "ALMA", "markerFill", "#123456");
    const bothEdited = setSiteColor(markerEdited, "ALMA", "labelColor", "#abcdef");

    expect(resolveSiteColor(bothEdited, "ALMA", "markerFill")).toBe("#123456");
    expect(resolveSiteColor(bothEdited, "ALMA", "labelColor")).toBe("#abcdef");
    expect(resolveSiteColor(bothEdited, "APEX", "markerFill")).toBe(config.groups.eht.markerFill);
    expect(resolveSiteColor(bothEdited, "APEX", "labelColor")).toBe(config.groups.eht.labelColor);

    bothEdited.labels.useGroupColors = false;
    expect(resolveSiteColor(bothEdited, "ALMA", "labelColor")).toBe("#abcdef");
    const labelReset = setSiteColor(bothEdited, "ALMA", "labelColor", null);
    expect(resolveSiteColor(labelReset, "ALMA", "labelColor")).toBe(config.labels.color);
    expect(resolveSiteColor(labelReset, "ALMA", "markerFill")).toBe("#123456");
    expect(setSiteColor(labelReset, "ALMA", "markerFill", null).siteColorOverrides).toEqual({});
  });

  it("persists site colors in projects and share links and accepts projects without them", () => {
    const config = setSiteColor(createDefaultConfig(), "ALMA", "markerFill", "#123456");
    const { siteColorOverrides, ...legacy } = config;

    expect(normalizeConfig(legacy).siteColorOverrides).toEqual({});
    expect(normalizeConfig(JSON.parse(JSON.stringify(config))).siteColorOverrides).toEqual(
      siteColorOverrides,
    );
    expect(decodeConfig(encodeConfig(config)).siteColorOverrides).toEqual(siteColorOverrides);
    const preset = PRESETS.find((candidate) => candidate.id === "eht-2017")!;
    expect(applyPreset(config, preset).siteColorOverrides).toEqual(siteColorOverrides);
  });

  it("filters malformed site colors from imported projects", () => {
    const config = normalizeConfig({
      schemaVersion: 1,
      siteColorOverrides: {
        ALMA: { markerFill: "#ABCDEF", labelColor: false },
        APEX: "#123456",
        unknown: { markerFill: "#123456" },
      },
    });

    expect(config.siteColorOverrides).toEqual({ ALMA: { markerFill: "#abcdef" } });
  });

  it("edits All and group-specific baseline styles independently", () => {
    const initial = createDefaultConfig();
    const withAllStyle = applyBaselineStyle(initial, "all", {
      color: "#123456",
      width: 2,
      opacity: 0.6,
    });
    const withGroupStyle = applyBaselineStyle(withAllStyle, "ngeht", {
      color: "#abcdef",
      width: 3,
      opacity: 0.8,
    });

    expect(withGroupStyle.baselines).toMatchObject({
      color: "#123456",
      width: 2,
      opacity: 0.6,
    });
    expect(withGroupStyle.groups.ngeht).toMatchObject({
      baselineColor: "#abcdef",
      baselineWidth: 3,
      baselineOpacity: 0.8,
    });
    expect(withGroupStyle.groups.eht.baselineColor).toBe(
      initial.groups.eht.baselineColor,
    );
  });
});
