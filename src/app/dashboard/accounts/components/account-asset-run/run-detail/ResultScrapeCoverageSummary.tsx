import type { ResultScrapeCoverage } from "@/lib/account-asset-run/resultScrapeCoverage";

function CoverageStat({
  label,
  value,
}: {
  label: string;
  value: number;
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
}: {
  coverage: ResultScrapeCoverage | null;
}) {
  if (!coverage) return null;

  const showDiscovery =
    coverage.readinessResultsCount != null || coverage.selectedCount != null;
  const showTerminal =
    coverage.scrapedCount != null ||
    coverage.nonScrapedSelectedCount != null ||
    coverage.gapFixtureIds != null;

  if (!showDiscovery && !showTerminal) return null;

  return (
    <div className="space-y-2 rounded border border-brandInfo-200 bg-brandInfo-50 p-2 text-xs text-brandPrimary-800">
      {showDiscovery && (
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

      {showTerminal && (
        <div className="space-y-1.5">
          <div className="flex flex-wrap gap-4">
            {coverage.scrapedCount != null && (
              <CoverageStat label="Scraped" value={coverage.scrapedCount} />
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
