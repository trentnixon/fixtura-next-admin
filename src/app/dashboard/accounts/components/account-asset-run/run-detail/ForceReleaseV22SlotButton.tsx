"use client";

import { useState } from "react";
import { Loader2, OctagonX } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useForceReleaseV22Slot } from "@/hooks/account-asset-run/useForceReleaseV22Slot";
import { assetRunActionButtonClass } from "@/app/dashboard/accounts/components/account-asset-run/run-detail/assetRunPageStyles";
import { cn } from "@/lib/utils";

interface ForceReleaseV22SlotButtonProps {
  runId: number;
  accountId: number;
  className?: string;
}

export function ForceReleaseV22SlotButton({
  runId,
  accountId,
  className,
}: ForceReleaseV22SlotButtonProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const forceRelease = useForceReleaseV22Slot();

  const handleConfirm = async () => {
    try {
      await forceRelease.mutateAsync({ runId, accountId });
      setIsDialogOpen(false);
    } catch {
      // Toasts handled in hook
    }
  };

  const isPending = forceRelease.isPending;
  const disabled =
    isPending || !Number.isFinite(runId) || runId <= 0 || accountId <= 0;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={cn(
          assetRunActionButtonClass,
          "border-brandError-300 text-brandError-800 hover:border-brandError-700 hover:bg-brandError-700 hover:text-white",
          className,
        )}
        onClick={() => setIsDialogOpen(true)}
        disabled={disabled}
      >
        <OctagonX className="h-4 w-4" aria-hidden />
        Force-release
      </Button>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <OctagonX className="h-5 w-5 text-brandError-600" aria-hidden />
              Force-release run #{runId}?
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>
                  This marks the slot holder run as failed, fails an in-flight
                  result scrape step when needed, and releases the Global v2.2
                  result scrape slot so other full runs can start scraping.
                </p>
                <p>
                  Prefer Try recover first when the scrape may still heal. Bull
                  jobs already in flight may still finish in the background.
                </p>
                <p className="font-medium text-brandError-800">
                  Use this when recover is not enough and other accounts are
                  blocked on the global slot.
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsDialogOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={disabled}
              onClick={handleConfirm}
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" aria-hidden />
                  Releasing…
                </>
              ) : (
                <>
                  <OctagonX className="h-4 w-4 mr-2" aria-hidden />
                  Force-release
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
