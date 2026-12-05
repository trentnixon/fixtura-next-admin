export type ResultScrapeCoverage = {
  readinessResultsCount: number | null;
  selectedCount: number | null;
  scrapedCount: number | null;
  gapFixtureIds: number[] | null;
  nonScrapedSelectedCount: number | null;
};

function readNonNegativeInt(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    return Math.trunc(value);
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed) && parsed >= 0) return Math.trunc(parsed);
  }
  return null;
}

function readPositiveFixtureIds(value: unknown): number[] | null {
  if (!Array.isArray(value)) return null;
  const ids: number[] = [];
  for (const entry of value) {
    const parsed = Number(entry);
    if (Number.isInteger(parsed) && parsed > 0) {
      ids.push(parsed);
    }
  }
  return ids;
}

/**
 * Extract observational result-scrape coverage from an item resultSummary.
 * Returns null when none of the coverage fields are present (legacy / non-v2.2).
 */
export function parseResultScrapeCoverage(
  summary: Record<string, unknown> | null | undefined,
): ResultScrapeCoverage | null {
  if (!summary || typeof summary !== "object") return null;

  const hasReadiness = "readinessResultsCount" in summary;
  const hasSelected = "selectedCount" in summary;
  const hasScraped = "scrapedCount" in summary;
  const hasGaps = "gapFixtureIds" in summary;

  if (!hasReadiness && !hasSelected && !hasScraped && !hasGaps) {
    return null;
  }

  const gapFixtureIds = hasGaps
    ? readPositiveFixtureIds(summary.gapFixtureIds)
    : null;

  const coverage: ResultScrapeCoverage = {
    readinessResultsCount: hasReadiness
      ? readNonNegativeInt(summary.readinessResultsCount)
      : null,
    selectedCount: hasSelected
      ? readNonNegativeInt(summary.selectedCount)
      : null,
    scrapedCount: hasScraped ? readNonNegativeInt(summary.scrapedCount) : null,
    gapFixtureIds,
    nonScrapedSelectedCount:
      gapFixtureIds != null ? gapFixtureIds.length : null,
  };

  if (
    coverage.readinessResultsCount == null &&
    coverage.selectedCount == null &&
    coverage.scrapedCount == null &&
    coverage.gapFixtureIds == null
  ) {
    return null;
  }

  return coverage;
}
