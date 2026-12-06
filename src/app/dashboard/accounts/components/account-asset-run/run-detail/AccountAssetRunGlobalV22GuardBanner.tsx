"use client";

import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { formatGlobalV22GuardReason } from "@/lib/account-asset-run/globalV22Guard";
import {
  getAccountAssetRunDetailHref,
  type AccountAssetRunAccountOrgType,
} from "@/lib/account-asset-run/accountRoutes";
import { assetRunWarningNoticeClass } from "@/app/dashboard/accounts/components/account-asset-run/run-detail/assetRunPageStyles";
import type { GlobalV22GuardBlocked } from "@/types/accountAssetRun";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AccountAssetRunGlobalV22GuardBannerProps {
  guard: GlobalV22GuardBlocked;
  accountId: number;
  accountType?: AccountAssetRunAccountOrgType | null;
  className?: string;
}

export function AccountAssetRunGlobalV22GuardBanner({
  guard,
  accountId,
  accountType,
  className,
}: AccountAssetRunGlobalV22GuardBannerProps) {
  const blockingHref = getAccountAssetRunDetailHref(
    guard.blockingRunId,
    accountId,
    accountType ?? undefined,
  );
  const reasonLabel = formatGlobalV22GuardReason(guard.reason);

  return (
    <div className={cn("mb-6", assetRunWarningNoticeClass, className)}>
      <p>
        <span className="font-medium text-brandWarning-900">
          Guard-blocked run — result scrape did not start on this run.
        </span>{" "}
        {reasonLabel}. The Global v2.2 result scrape slot is held by another
        account asset run
        {guard.blockingRunStatus ? (
          <>
            {" "}
            <span className="text-brandWarning-800">
              ({guard.blockingRunStatus.replace(/_/g, " ")})
            </span>
          </>
        ) : null}
        .
      </p>
      <div className="mt-3">
        <Button
          asChild
          size="sm"
          className="bg-brandWarning-800 text-white hover:bg-brandWarning-900"
        >
          <Link href={blockingHref}>
            Open slot holder #{guard.blockingRunId}
            <ArrowRightIcon className="ml-1.5 h-4 w-4" aria-hidden />
          </Link>
        </Button>
      </div>
      <p className="mt-3 text-brandWarning-900">
        Remove-fixtures on this run may complete with{" "}
        <strong className="font-medium">0 jobs queued</strong> when targets were
        already enqueued on the slot holder — that is expected, not a failed
        scrape.
      </p>
    </div>
  );
}
