"use client";

import { Badge } from "@/components/ui/badge";
import SectionContainer from "@/components/scaffolding/containers/SectionContainer";
import { DownloadAttentionBadge } from "@/app/dashboard/renders/components/DownloadAttentionBadge";
import {
  classifyDownloadAttention,
  extractErrorHandlerTypes,
  resolveDownloadAttentionErrorDisplay,
} from "@/lib/downloads/downloadAttention";
import type { Download } from "@/types/download";

export function DownloadAttentionSection({ download }: { download: Download }) {
  const { hasError, hasBeenProcessed, errorHandler, UserErrorMessage } =
    download.attributes;

  const bucket = classifyDownloadAttention({
    hasError,
    hasBeenProcessed,
    errorHandler,
  });
  const {
    memberSummary,
    genericMemberSummary,
    technicalDetails,
    primaryLine,
  } = resolveDownloadAttentionErrorDisplay(UserErrorMessage, errorHandler);
  const errorTypes = extractErrorHandlerTypes(errorHandler);
  const showTechnical = technicalDetails.length > 0;

  return (
    <SectionContainer
      title="Download attention"
      description="Output quality from Creator flags and errorHandler (same rules as render Downloads and fleet QC)."
      variant="compact"
    >
      <div className="space-y-3">
        <DownloadAttentionBadge bucket={bucket} />
        {genericMemberSummary ? (
          <p className="text-xs text-muted-foreground">
            End-user message: {genericMemberSummary}
          </p>
        ) : null}
        {memberSummary ? (
          <p className="text-sm text-red-900 whitespace-pre-wrap">
            {memberSummary}
          </p>
        ) : null}
        {showTechnical ? (
          <div className="space-y-3 rounded-md border border-red-200 bg-red-50/50 p-3">
            <p className="text-xs font-medium text-red-950">
              Render / Lambda detail (from errorHandler)
            </p>
            {technicalDetails.map((detail, index) => (
              <div key={`${detail.type ?? "error"}-${index}`} className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {detail.type ? (
                    <Badge variant="outline" className="text-xs">
                      {detail.type}
                    </Badge>
                  ) : null}
                  {detail.chunk != null ? (
                    <span className="text-xs text-muted-foreground">
                      chunk {detail.chunk}
                    </span>
                  ) : null}
                  {detail.frame != null ? (
                    <span className="text-xs text-muted-foreground">
                      frame {detail.frame}
                    </span>
                  ) : null}
                </div>
                {detail.explanation ? (
                  <p className="text-xs text-red-900">{detail.explanation}</p>
                ) : null}
                <p className="text-sm text-red-900 whitespace-pre-wrap break-words">
                  {detail.message}
                </p>
              </div>
            ))}
          </div>
        ) : primaryLine ? (
          <p className="text-sm text-red-900 whitespace-pre-wrap">{primaryLine}</p>
        ) : bucket !== "ok" ? (
          <p className="text-sm text-muted-foreground">No error message on this row.</p>
        ) : null}
        {errorTypes.length > 0 && !showTechnical ? (
          <div className="flex flex-wrap gap-1">
            {errorTypes.map((type) => (
              <Badge key={type} variant="outline" className="text-xs">
                {type}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>
    </SectionContainer>
  );
}
