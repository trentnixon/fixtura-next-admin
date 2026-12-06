import {
  useMutation,
  useQueryClient,
  type UseMutationResult,
} from "@tanstack/react-query";
import { recoverResultScrape } from "@/lib/services/account-asset-run/recoverResultScrape";
import type { AccountAssetRunRecoverResultScrapeResponse } from "@/types/accountAssetRun";
import { toast } from "sonner";

export type RecoverResultScrapeVars = {
  runId: number;
  accountId: number;
};

/**
 * Recover result scrape on the Global v2.2 slot holder and refresh run queries.
 */
export function useRecoverResultScrape(): UseMutationResult<
  AccountAssetRunRecoverResultScrapeResponse,
  Error,
  RecoverResultScrapeVars
> {
  const queryClient = useQueryClient();

  return useMutation<
    AccountAssetRunRecoverResultScrapeResponse,
    Error,
    RecoverResultScrapeVars
  >({
    mutationFn: async ({ runId }) => recoverResultScrape(runId),
    onSuccess: (_data, { runId, accountId }) => {
      toast.success(`Recover completed for asset run #${runId}`);
      queryClient.invalidateQueries({
        queryKey: ["accountAssetRun", "run", runId],
      });
      queryClient.invalidateQueries({
        queryKey: ["accountAssetRun", "account", accountId],
      });
      queryClient.invalidateQueries({
        queryKey: ["accountAssetRun", "global"],
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to recover result scrape");
    },
  });
}
