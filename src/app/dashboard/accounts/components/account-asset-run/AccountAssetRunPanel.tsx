"use client";

import Link from "next/link";
import SectionContainer from "@/components/scaffolding/containers/SectionContainer";
import LoadingState from "@/components/ui-library/states/LoadingState";
import ErrorState from "@/components/ui-library/states/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  siteNavigationGroupDividerClass,
  siteNavigationGroupItemClass,
  siteNavigationGroupShellClass,
} from "@/lib/actions/siteNavigationButtonStyles";
import { useAccountAssetRunLatest } from "@/hooks/account-asset-run/useAccountAssetRunLatest";
import { useLiveRunClock } from "@/hooks/account-asset-run/useLiveRunClock";
import {
  assetRunBlockingItemHeadline,
  assetRunStatusLabel,
  deriveBlockingItem,
  isAssetRunActive,
  sortAssetRunItems,
} from "@/lib/account-asset-run/displayRules";
import {
  buildGlobalV22SlotVisibility,
  getGlobalV22GuardBlockedWithoutResultItem,
  readGlobalV22SlotHolderAccountId,
  readGlobalV22SlotHolderRunId,
} from "@/lib/account-asset-run/globalV22Guard";
import type { AccountAssetRunDetail } from "@/types/accountAssetRun";
import {
  getAccountAssetRunDetailHref,
  type AccountAssetRunAccountOrgType,
} from "@/lib/account-asset-run/accountRoutes";
import { assetRunPageStatusBadgeClass } from "@/app/dashboard/accounts/components/account-asset-run/run-detail/assetRunPageStyles";
import { cn } from "@/lib/utils";
import { AccountAssetRunTimeline } from "@/app/dashboard/accounts/components/account-asset-run/run-detail/AccountAssetRunTimeline";
import { AccountAssetRunGlobalV22GuardBanner } from "@/app/dashboard/accounts/components/account-asset-run/run-detail/AccountAssetRunGlobalV22GuardBanner";
import { AccountAssetRunStepsTable } from "@/app/dashboard/accounts/components/account-asset-run/run-detail/AccountAssetRunStepsTable";
import { ArrowRightIcon, ExternalLinkIcon } from "lucide-react";

interface AccountAssetRunPanelProps {
  accountId: number;
  accountType: AccountAssetRunAccountOrgType;
}

export default function AccountAssetRunPanel({
  accountId,
  accountType,
}: AccountAssetRunPanelProps) {
  const { data, isLoading, error, isError, refetch } =
    useAccountAssetRunLatest(accountId);

  const latest = data?.data ?? null;
  const slotHolderRunId = readGlobalV22SlotHolderRunId(data?.meta);
  const slotHolderAccountId = readGlobalV22SlotHolderAccountId(data?.meta);
  const latestGlobalV22Guard = latest
    ? getGlobalV22GuardBlockedWithoutResultItem(
        latest.items ?? [],
        latest.summary
      )
    : null;
  const slotVisibility = latest
    ? buildGlobalV22SlotVisibility({
        runId: latest.id,
        summary: latest.summary,
        slotHolderRunId,
      })
    : null;
  const liveRun = latest !== null && isAssetRunActive(latest.status);
  const nowMs = useLiveRunClock(liveRun);

  if (isLoading) {
    return (
      <SectionContainer
        title="Asset runs"
        description="Tracked asset workflows and on-demand renders for this account"
        variant="compact"
      >
        <LoadingState variant="default" message="Loading latest asset run…" />
      </SectionContainer>
    );
  }

  if (isError && error) {
    return (
      <SectionContainer
        title="Asset runs"
        description="Tracked asset workflows and on-demand renders for this account"
        variant="compact"
      >
        <ErrorState
          error={error instanceof Error ? error : new Error(String(error))}
          title="Could not load asset run"
          variant="card"
        />
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-2 text-sm text-primary underline"
        >
          Retry
        </button>
      </SectionContainer>
    );
  }

  return (
    <div className="space-y-3">
      {latest != null && (
        <LatestRunHeader
          run={latest}
          accountId={accountId}
          accountType={accountType}
          liveRun={liveRun}
        />
      )}

      <SectionContainer
        title="Asset runs"
        description="Tracked asset workflows and on-demand renders for this account"
        variant="compact"
      >
        {latest == null ? (
          <p className="text-sm text-muted-foreground">
            No asset run recorded yet.
          </p>
        ) : (
          <>
            {slotVisibility && (
              <p
                className={cn(
                  "mb-3 rounded-md border px-3 py-2 text-sm",
                  slotVisibility.kind === "blocked_by"
                    ? "border-brandWarning-200 bg-brandWarning-50 text-brandWarning-950"
                    : "border-brandInfo-200 bg-brandInfo-50 text-brandInfo-950",
                )}
              >
                {slotVisibility.label}
                {slotVisibility.kind === "blocked_by" ? (
                  <>
                    {" "}
                    <Link
                      href={getAccountAssetRunDetailHref(
                        slotVisibility.runId,
                        slotHolderAccountId ?? accountId,
                        accountType,
                      )}
                      className="font-medium underline underline-offset-2"
                    >
                      Open slot holder
                    </Link>
                  </>
                ) : null}
              </p>
            )}

            <PanelBlockingLine run={latest} />

            {latestGlobalV22Guard && (
              <AccountAssetRunGlobalV22GuardBanner
                guard={latestGlobalV22Guard}
                accountId={accountId}
                accountType={accountType}
                className="mb-4"
              />
            )}

            <AccountAssetRunTimeline
              className="mb-6"
              showHeading={false}
              startedAt={latest.startedAt}
              scheduledFor={latest.scheduledFor}
              completedAt={latest.completedAt}
              failedAt={latest.failedAt}
              isLive={liveRun}
              nowMs={nowMs}
            />

            {latest.failureReason && (
              <div className="mb-6 rounded-md border border-brandError-200 bg-brandError-50 px-4 py-3 text-sm text-brandError-900">
                <strong>Failure:</strong> {latest.failureReason}
              </div>
            )}

            {(latest.items?.length ?? 0) > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900">Steps</h3>
                <div className="rounded-md border overflow-x-auto">
                  <AccountAssetRunStepsTable
                    items={sortAssetRunItems(latest.items ?? [])}
                    summary={latest.summary}
                    accountId={accountId}
                    accountType={accountType}
                    variant="compact"
                    run={latest}
                    isLive={liveRun}
                    nowMs={nowMs}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </SectionContainer>
    </div>
  );
}

function LatestRunHeader({
  run,
  accountId,
  accountType,
  liveRun,
}: {
  run: AccountAssetRunDetail;
  accountId: number;
  accountType: AccountAssetRunAccountOrgType;
  liveRun: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Latest run
        </span>
        <Badge
          variant="outline"
          className={assetRunPageStatusBadgeClass(run.status)}
        >
          {assetRunStatusLabel(run.status)}
        </Badge>
        {liveRun && (
          <span
            className={cn(
              "rounded-full border border-brandInfo-200 bg-brandInfo-50 px-2 py-0.5 text-xs text-brandInfo-800",
            )}
          >
            Live · 12s poll
          </span>
        )}
      </div>
      <div className={siteNavigationGroupShellClass}>
        <ButtonLinkToRun
          runId={run.id}
          accountId={accountId}
          accountType={accountType}
          withDivider={
            run.renderId != null && Number.isFinite(run.renderId)
          }
        />
        {run.renderId != null && Number.isFinite(run.renderId) && (
          <ButtonLinkToRender renderId={run.renderId} />
        )}
      </div>
    </div>
  );
}

function PanelBlockingLine({ run }: { run: AccountAssetRunDetail }) {
  if (!run) return null;
  const blocking = deriveBlockingItem(run);
  const line = assetRunBlockingItemHeadline(blocking);
  if (!line) return null;

  return (
    <p className="mb-4 rounded-md border border-brandWarning-200 bg-brandWarning-50 px-3 py-2 text-sm text-brandWarning-950">
      <span className="font-medium text-brandWarning-800">Current step: </span>
      {line}
    </p>
  );
}

function ButtonLinkToRun({
  runId,
  accountId,
  accountType,
  withDivider,
}: {
  runId: number;
  accountId: number;
  accountType: AccountAssetRunAccountOrgType;
  withDivider?: boolean;
}) {
  return (
    <Button
      variant="ghost"
      size="sm"
      asChild
      className={cn(
        siteNavigationGroupItemClass,
        withDivider && siteNavigationGroupDividerClass,
      )}
    >
      <Link href={getAccountAssetRunDetailHref(runId, accountId, accountType)}>
        Run #{runId}
        <ArrowRightIcon className="h-4 w-4" />
      </Link>
    </Button>
  );
}

function ButtonLinkToRender({ renderId }: { renderId: number }) {
  return (
    <Button
      variant="ghost"
      size="sm"
      asChild
      className={siteNavigationGroupItemClass}
    >
      <Link href={`/dashboard/renders/${renderId}`}>
        <ExternalLinkIcon className="h-4 w-4" />
        Render #{renderId}
      </Link>
    </Button>
  );
}
