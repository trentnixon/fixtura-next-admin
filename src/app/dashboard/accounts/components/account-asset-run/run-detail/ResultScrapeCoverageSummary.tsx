import {
  formatScrapedPercent,
  type ResultScrapeCoverage,
} from "@/lib/account-asset-run/resultScrapeCoverage";

function CoverageStat({
  label,
  value,
}: {
  label: string;
  value: number | string;
}) {
  return (
    <div className="min-w-[4.5rem]">
      <div className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900">
        {value}
      </div>
    </div>
  );
}

/**
 * Labeled observational coverage for a v2.2 result-batch scrape summary.
 * Omits fields that are absent; does not treat selected vs readiness skew as failure.
 */
export function ResultScrapeCoverageSummary({
  coverage,
  incompleteStep = false,
}: {
  coverage: ResultScrapeCoverage | null;
  incompleteStep?: boolean;
}) {
  const scrapedPercent = coverage
    ? formatScrapedPercent(coverage.selectedCount, coverage.scrapedCount)
    : null;

  const showDiscovery =
    coverage != null &&
    (coverage.readinessResultsCount != null || coverage.selectedCount != null);
  const showTerminal =
    coverage != null &&
    (coverage.scrapedCount != null ||
      coverage.nonScrapedSelectedCount != null ||
      coverage.gapFixtureIds != null ||
      scrapedPercent != null);

  if (!coverage && !incompleteStep) return null;
  if (coverage && !showDiscovery && !showTerminal && !incompleteStep) {
    return null;
  }

  return (
    <div className="space-y-2 rounded border border-brandInfo-200 bg-brandInfo-50 p-2 text-xs text-brandPrimary-800">
      {incompleteStep && (
        <div
          role="status"
          className="rounded border border-amber-300 bg-amber-50 px-2 py-1.5 text-[11px] text-amber-950"
        >
          <div className="font-semibold">Result scrape step is incomplete</div>
          <p className="mt-0.5 leading-snug">
            The run has moved past scraping, but this step is still non-terminal
            or missing scraped coverage. A <span className="font-medium">running</span>{" "}
            badge here does not mean workers are still actively scraping.
          </p>
        </div>
      )}

      {showDiscovery && coverage && (
        <div className="flex flex-wrap gap-4">
          {coverage.readinessResultsCount != null && (
            <CoverageStat
              label="Readiness results"
              value={coverage.readinessResultsCount}
            />
          )}
          {coverage.selectedCount != null && (
            <CoverageStat label="Selected" value={coverage.selectedCount} />
          )}
        </div>
      )}

      {showTerminal && coverage && (
        <div className="space-y-1.5">
          <div className="flex flex-wrap gap-4">
            {coverage.scrapedCount != null && (
              <CoverageStat label="Scraped" value={coverage.scrapedCount} />
            )}
            {scrapedPercent != null && (
              <CoverageStat label="Scraped of selected" value={scrapedPercent} />
            )}
            {coverage.nonScrapedSelectedCount != null && (
              <CoverageStat
                label="Selected not scraped"
                value={coverage.nonScrapedSelectedCount}
              />
            )}
          </div>
          {coverage.gapFixtureIds != null && (
            <div>
              <div className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                Gap fixture IDs
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-900">
                {coverage.gapFixtureIds.length === 0
                  ? "None"
                  : coverage.gapFixtureIds.join(", ")}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
