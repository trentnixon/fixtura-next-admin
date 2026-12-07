import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ForceReleaseV22SlotButton } from "../ForceReleaseV22SlotButton";

const mutateAsync = vi.fn();

vi.mock("@/hooks/account-asset-run/useForceReleaseV22Slot", () => ({
  useForceReleaseV22Slot: () => ({
    mutateAsync,
    isPending: false,
  }),
}));

describe("ForceReleaseV22SlotButton", () => {
  it("requires confirm before force-releasing", async () => {
    mutateAsync.mockResolvedValue({
      data: {
        status: "released",
        runId: 599,
        reason: "operator_force_released_v22_slot",
      },
    });
    const user = userEvent.setup();

    render(<ForceReleaseV22SlotButton runId={599} accountId={705} />);

    await user.click(screen.getByRole("button", { name: /^Force-release$/i }));
    expect(mutateAsync).not.toHaveBeenCalled();

    expect(screen.getByText(/Force-release run #599/i)).toBeInTheDocument();
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: /^Force-release$/i,
      }),
    );

    expect(mutateAsync).toHaveBeenCalledTimes(1);
    expect(mutateAsync).toHaveBeenCalledWith({ runId: 599, accountId: 705 });
  });

  it("does not force-release when cancelled", async () => {
    mutateAsync.mockClear();
    const user = userEvent.setup();

    render(<ForceReleaseV22SlotButton runId={599} accountId={705} />);

    await user.click(screen.getByRole("button", { name: /^Force-release$/i }));
    await user.click(screen.getByRole("button", { name: /^Cancel$/i }));
    expect(mutateAsync).not.toHaveBeenCalled();
  });
});
