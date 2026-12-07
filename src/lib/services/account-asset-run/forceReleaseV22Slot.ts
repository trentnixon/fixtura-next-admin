"use server";

import axiosInstance from "@/lib/axios";
import type { AccountAssetRunForceReleaseV22SlotResponse } from "@/types/accountAssetRun";
import { extractAccountAssetRunErrorMessage } from "./extractAccountAssetRunError";

/**
 * POST /api/account-asset-runs/:id/force-release-v22-slot
 * Fail the holder scrape path as needed and release the Global v2.2 slot.
 *
 * @see home/work/feature-global-v22-slot-unlock/handoffs/03-force-release-v22-slot.md
 */
export async function forceReleaseV22Slot(
  runId: number,
): Promise<AccountAssetRunForceReleaseV22SlotResponse> {
  if (!Number.isFinite(runId) || runId <= 0) {
    throw new Error("Invalid run ID.");
  }

  try {
    const response =
      await axiosInstance.post<AccountAssetRunForceReleaseV22SlotResponse>(
        `/account-asset-runs/${runId}/force-release-v22-slot`,
      );

    if (response.data?.data?.status !== "released") {
      throw new Error("Unexpected response from force-release v2.2 slot endpoint");
    }

    return response.data;
  } catch (error: unknown) {
    throw new Error(extractAccountAssetRunErrorMessage(error));
  }
}
