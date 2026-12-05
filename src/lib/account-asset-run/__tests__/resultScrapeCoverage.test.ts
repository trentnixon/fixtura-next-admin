import { describe, expect, it } from "vitest";
import { parseResultScrapeCoverage } from "@/lib/account-asset-run/resultScrapeCoverage";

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
