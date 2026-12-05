import { describe, expect, it } from "vitest";
import {
  formatScrapedPercent,
  isIncompleteResultScrapeStep,
  parseResultScrapeCoverage,
} from "@/lib/account-asset-run/resultScrapeCoverage";

describe("parseResultScrapeCoverage", () => {
  it("returns null when summary has no coverage fields", () => {
    expect(parseResultScrapeCoverage(null)).toBeNull();
    expect(parseResultScrapeCoverage({})).toBeNull();
    expect(
      parseResultScrapeCoverage({
        startedAt: "2026-12-05T00:00:00.000Z",
        targetsDiscovered: 2,
      }),
    ).toBeNull();
  });

  it("parses discovery fields when only readiness and selected are present", () => {
    expect(
      parseResultScrapeCoverage({
        readinessResultsCount: 51,
        selectedCount: 2,
        targetsDiscovered: 2,
      }),
    ).toEqual({
      readinessResultsCount: 51,
      selectedCount: 2,
      scrapedCount: null,
      gapFixtureIds: null,
      nonScrapedSelectedCount: null,
    });
  });

  it("parses terminal coverage including gap IDs and non-scraped count", () => {
    expect(
      parseResultScrapeCoverage({
        readinessResultsCount: 51,
        selectedCount: 2,
        scrapedCount: 1,
        gapFixtureIds: [102],
      }),
    ).toEqual({
      readinessResultsCount: 51,
      selectedCount: 2,
      scrapedCount: 1,
      gapFixtureIds: [102],
      nonScrapedSelectedCount: 1,
    });
  });

  it("treats empty gapFixtureIds as zero non-scraped selected", () => {
    expect(
      parseResultScrapeCoverage({
        readinessResultsCount: 2,
        selectedCount: 2,
        scrapedCount: 2,
        gapFixtureIds: [],
      }),
    ).toEqual({
      readinessResultsCount: 2,
      selectedCount: 2,
      scrapedCount: 2,
      gapFixtureIds: [],
      nonScrapedSelectedCount: 0,
    });
  });

  it("ignores malformed coverage values without throwing", () => {
    expect(
      parseResultScrapeCoverage({
        readinessResultsCount: "51",
        selectedCount: -1,
        scrapedCount: "nope",
        gapFixtureIds: ["102", 0, 103.5, 104],
      }),
    ).toEqual({
      readinessResultsCount: 51,
      selectedCount: null,
      scrapedCount: null,
      gapFixtureIds: [102, 104],
      nonScrapedSelectedCount: 2,
    });
  });

  it("returns null when coverage keys exist but no usable values parse", () => {
    expect(
      parseResultScrapeCoverage({
        readinessResultsCount: -1,
        selectedCount: "nope",
        scrapedCount: {},
        gapFixtureIds: "not-an-array",
      }),
    ).toBeNull();
  });
});

describe("formatScrapedPercent", () => {
  it("returns scraped/selected percentage when both counts exist", () => {
    expect(formatScrapedPercent(2, 1)).toBe("50%");
    expect(formatScrapedPercent(2, 2)).toBe("100%");
    expect(formatScrapedPercent(4, 1)).toBe("25%");
  });

  it("returns null when either count is missing or selected is zero", () => {
    expect(formatScrapedPercent(null, 1)).toBeNull();
    expect(formatScrapedPercent(2, null)).toBeNull();
    expect(formatScrapedPercent(0, 0)).toBeNull();
    expect(formatScrapedPercent(0, 1)).toBeNull();
  });
});

describe("isIncompleteResultScrapeStep", () => {
  const discoveryCoverage = {
    readinessResultsCount: 51,
    selectedCount: 2,
    scrapedCount: null,
    gapFixtureIds: null,
    nonScrapedSelectedCount: null,
  };

  const terminalCoverage = {
    readinessResultsCount: 51,
    selectedCount: 2,
    scrapedCount: 1,
    gapFixtureIds: [102],
    nonScrapedSelectedCount: 1,
  };

  it("warns when run is past scrape and result item is still non-terminal", () => {
    expect(
      isIncompleteResultScrapeStep({
        runStatus: "completed",
        itemStatus: "running",
        coverage: terminalCoverage,
      }),
    ).toBe(true);
    expect(
      isIncompleteResultScrapeStep({
        runStatus: "creating_assets",
        itemStatus: "queued",
        coverage: discoveryCoverage,
      }),
    ).toBe(true);
  });

  it("warns when run is past scrape and discovery exists without scrapedCount", () => {
    expect(
      isIncompleteResultScrapeStep({
        runStatus: "completed",
        itemStatus: "completed",
        coverage: discoveryCoverage,
      }),
    ).toBe(true);
  });

  it("does not warn while scrape is in progress, when terminal coverage exists, or for legacy null coverage", () => {
    expect(
      isIncompleteResultScrapeStep({
        runStatus: "scraping_results",
        itemStatus: "running",
        coverage: discoveryCoverage,
      }),
    ).toBe(false);
    expect(
      isIncompleteResultScrapeStep({
        runStatus: "completed",
        itemStatus: "completed",
        coverage: terminalCoverage,
      }),
    ).toBe(false);
    expect(
      isIncompleteResultScrapeStep({
        runStatus: "completed",
        itemStatus: "completed",
        coverage: null,
      }),
    ).toBe(false);
  });
});
