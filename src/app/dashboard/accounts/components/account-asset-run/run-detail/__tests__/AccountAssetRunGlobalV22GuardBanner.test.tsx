import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { AccountAssetRunGlobalV22GuardBanner } from "../AccountAssetRunGlobalV22GuardBanner";

describe("AccountAssetRunGlobalV22GuardBanner", () => {
  it("shows a prominent CTA to the slot holder", () => {
    render(
      <AccountAssetRunGlobalV22GuardBanner
        accountId={705}
        accountType="club"
        guard={{
          at: "2026-12-06T00:00:00.000Z",
          reason: "global_v22_result_run_active",
          blockingRunId: 599,
          blockingRunStatus: "scraping_results",
        }}
      />,
    );

    expect(
      screen.getByText(/guard-blocked run — result scrape did not start/i),
    ).toBeInTheDocument();
    const cta = screen.getByRole("link", {
      name: /open slot holder #599/i,
    });
    expect(cta).toHaveAttribute(
      "href",
      expect.stringContaining("/dashboard/accounts/asset-runs/599"),
    );
    expect(
      screen.queryByRole("button", { name: /try recover/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /force-release/i }),
    ).not.toBeInTheDocument();
  });
});
