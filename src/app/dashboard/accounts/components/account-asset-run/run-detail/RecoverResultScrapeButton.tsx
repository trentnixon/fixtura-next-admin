"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRecoverResultScrape } from "@/hooks/account-asset-run/useRecoverResultScrape";
import { assetRunActionButtonClass } from "@/app/dashboard/accounts/components/account-asset-run/run-detail/assetRunPageStyles";
import { cn } from "@/lib/utils";

interface RecoverResultScrapeButtonProps {
  runId: number;
  accountId: number;
  className?: string;
}

export function RecoverResultScrapeButton({
  runId,
  accountId,
  className,
}: RecoverResultScrapeButtonProps) {
  const recover = useRecoverResultScrape();

  const handleClick = async () => {
    try {
      await recover.mutateAsync({ runId, accountId });
    } catch {
      // Toasts handled in hook
    }
  };

  const isPending = recover.isPending;
  const disabled =
    isPending || !Number.isFinite(runId) || runId <= 0 || accountId <= 0;

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={cn(
        assetRunActionButtonClass,
        "border-brandInfo-300 text-brandInfo-900 hover:border-brandInfo-700 hover:bg-brandInfo-700 hover:text-white",
        className,
      )}
      onClick={handleClick}
      disabled={disabled}
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : (
        <RefreshCw className="h-4 w-4" aria-hidden />
      )}
      Try recover
    </Button>
  );
}
