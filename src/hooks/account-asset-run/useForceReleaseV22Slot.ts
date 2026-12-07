import {
  useMutation,
  useQueryClient,
  type UseMutationResult,
} from "@tanstack/react-query";
import { forceReleaseV22Slot } from "@/lib/services/account-asset-run/forceReleaseV22Slot";
import type { AccountAssetRunForceReleaseV22SlotResponse } from "@/types/accountAssetRun";
import { toast } from "sonner";

export type ForceReleaseV22SlotVars = {
  runId: number;
  accountId: number;
};

/**
 * Force-release the Global v2.2 slot on the holder and refresh run queries.
 */
export function useForceReleaseV22Slot(): UseMutationResult<
  AccountAssetRunForceReleaseV22SlotResponse,
  Error,
  ForceReleaseV22SlotVars
> {
  const queryClient = useQueryClient();

  return useMutation<
    AccountAssetRunForceReleaseV22SlotResponse,
    Error,
    ForceReleaseV22SlotVars
  >({
    mutationFn: async ({ runId }) => forceReleaseV22Slot(runId),
    onSuccess: (_data, { runId, accountId }) => {
      toast.success(`Force-released Global v2.2 slot for asset run #${runId}`);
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
      toast.error(error.message || "Failed to force-release v2.2 slot");
    },
  });
}
