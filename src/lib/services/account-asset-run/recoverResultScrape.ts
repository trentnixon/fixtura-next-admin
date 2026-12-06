"use server";

import axiosInstance from "@/lib/axios";
import type { AccountAssetRunRecoverResultScrapeResponse } from "@/types/accountAssetRun";
import { extractAccountAssetRunErrorMessage } from "./extractAccountAssetRunError";

/**
 * POST /api/account-asset-runs/:id/recover-result-scrape
 * Wake orchestrator + reconcile result scrape on the Global v2.2 slot holder.
 *
 * @see home/work/feature-global-v22-slot-unlock/handoffs/02-recover-result-scrape.md
 */
export async function recoverResultScrape(
  runId: number,
): Promise<AccountAssetRunRecoverResultScrapeResponse> {
  if (!Number.isFinite(runId) || runId <= 0) {
    throw new Error("Invalid run ID.");
  }

  try {
    const response =
      await axiosInstance.post<AccountAssetRunRecoverResultScrapeResponse>(
        `/account-asset-runs/${runId}/recover-result-scrape`,
      );

    if (response.data?.data?.status !== "recovered") {
      throw new Error("Unexpected response from recover result scrape endpoint");
    }

    return response.data;
  } catch (error: unknown) {
    throw new Error(extractAccountAssetRunErrorMessage(error));
  }
}
