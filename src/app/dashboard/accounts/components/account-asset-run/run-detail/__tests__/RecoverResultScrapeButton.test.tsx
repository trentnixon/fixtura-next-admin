import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RecoverResultScrapeButton } from "../RecoverResultScrapeButton";

const mutateAsync = vi.fn();

vi.mock("@/hooks/account-asset-run/useRecoverResultScrape", () => ({
  useRecoverResultScrape: () => ({
    mutateAsync,
    isPending: false,
  }),
}));

describe("RecoverResultScrapeButton", () => {
  it("fires recover for the slot holder run", async () => {
    mutateAsync.mockResolvedValue({
      data: {
        status: "recovered",
        runId: 599,
        orchestrator: { status: "queued" },
        reconcile: { status: "waiting" },
      },
    });
    const user = userEvent.setup();

    render(<RecoverResultScrapeButton runId={599} accountId={705} />);

    await user.click(screen.getByRole("button", { name: /try recover/i }));

    expect(mutateAsync).toHaveBeenCalledTimes(1);
    expect(mutateAsync).toHaveBeenCalledWith({ runId: 599, accountId: 705 });
  });
});
