import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { AccountAssetRunStepsTable } from "../AccountAssetRunStepsTable";
import type { AccountAssetRunItem } from "@/types/accountAssetRun";

function item(
  partial: Pick<AccountAssetRunItem, "id" | "scope"> &
    Partial<AccountAssetRunItem>,
): AccountAssetRunItem {
  return {
    id: partial.id,
    scope: partial.scope,
    status: partial.status ?? "completed",
    targetType: partial.targetType ?? null,
    targetId: partial.targetId ?? null,
    runId: partial.runId ?? null,
    bullJobId: partial.bullJobId ?? null,
    bullJobIds: partial.bullJobIds ?? null,
    startedAt: partial.startedAt ?? null,
    completedAt: partial.completedAt ?? null,
    failedAt: partial.failedAt ?? null,
    failureReason: partial.failureReason ?? null,
    resultSummary: partial.resultSummary ?? null,
  };
}

describe("AccountAssetRunStepsTable coverage display", () => {
  it("shows labeled coverage for a fixture-shaped result_batch_scrape summary", () => {
    render(
      <AccountAssetRunStepsTable
        variant="full"
        items={[
          item({
            id: 1,
            scope: "result_batch_scrape",
            resultSummary: {
              readinessResultsCount: 51,
              selectedCount: 2,
              scrapedCount: 1,
              gapFixtureIds: [102],
            },
          }),
        ]}
      />,
    );

    expect(screen.getByText("Readiness results")).toBeInTheDocument();
    expect(screen.getByText("Selected")).toBeInTheDocument();
    expect(screen.getByText("Scraped")).toBeInTheDocument();
    expect(screen.getByText("Scraped of selected")).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.getByText("Selected not scraped")).toBeInTheDocument();
    expect(screen.getByText("Gap fixture IDs")).toBeInTheDocument();
    expect(screen.getByText("102")).toBeInTheDocument();
  });

  it("omits coverage labels for legacy summaries without coverage fields", () => {
    render(
      <AccountAssetRunStepsTable
        variant="full"
        items={[
          item({
            id: 2,
            scope: "result_batch_scrape",
            resultSummary: {
              targetsDiscovered: 2,
              startedAt: "2026-12-05T00:00:00.000Z",
            },
          }),
        ]}
      />,
    );

    expect(screen.queryByText("Readiness results")).not.toBeInTheDocument();
    expect(screen.queryByText("Selected")).not.toBeInTheDocument();
    expect(screen.queryByText("Scraped of selected")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /show result summary/i })).toBeInTheDocument();
  });

  it("warns when completed run still has a non-terminal result step", () => {
    render(
      <AccountAssetRunStepsTable
        variant="full"
        run={{
          status: "completed",
          startedAt: null,
          completedAt: "2026-12-05T01:00:00.000Z",
          failedAt: null,
        }}
        items={[
          item({
            id: 3,
            scope: "result_batch_scrape",
            status: "running",
            resultSummary: {
              readinessResultsCount: 51,
              selectedCount: 2,
            },
          }),
        ]}
      />,
    );

    expect(
      screen.getByText(/result scrape step is incomplete/i),
    ).toBeInTheDocument();
  });
});
