import { beforeEach, describe, expect, it, vi } from "vitest";
import axiosInstance from "@/lib/axios";

vi.mock("@/lib/axios", () => ({
  default: {
    get: vi.fn(),
  },
}));

describe("fetchGlobalCostSummary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requests the summary for the selected period", async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({
      data: {
        data: {
          period: "last-month",
          periodStart: "2026-10-01T00:00:00.000Z",
          periodEnd: "2026-10-31T00:00:00.000Z",
          totalCost: 100,
          totalLambdaCost: 60,
          totalAiCost: 40,
          totalRenders: 5,
          totalAccounts: 2,
          totalSchedulers: 1,
          averageCostPerRender: 20,
          averageCostPerAccount: 50,
          averageCostPerDay: 3,
          costTrend: "stable",
          percentageChange: 0,
          topAccounts: [],
        },
      },
    });

    const { fetchGlobalCostSummary } = await import("../fetchGlobalCostSummary");
    const result = await fetchGlobalCostSummary("last-month");

    expect(axiosInstance.get).toHaveBeenCalledWith(
      "/rollups/global/summary?period=last-month",
    );
    expect(result.data.totalCost).toBe(100);
    expect(result.data.totalLambdaCost).toBe(60);
  });

  it("returns zeroed summary when the API responds with 404", async () => {
    vi.mocked(axiosInstance.get).mockRejectedValue({
      response: { status: 404 },
    });

    const { fetchGlobalCostSummary } = await import("../fetchGlobalCostSummary");
    const result = await fetchGlobalCostSummary("current-month");

    expect(result.data.totalCost).toBe(0);
    expect(result.data.totalRenders).toBe(0);
    expect(result.data.period).toBe("current-month");
  });

  it("throws a readable error for other failures", async () => {
    vi.mocked(axiosInstance.get).mockRejectedValue({
      response: { status: 500, data: { message: "rollup unavailable" } },
      message: "Server Error",
    });

    const { fetchGlobalCostSummary } = await import("../fetchGlobalCostSummary");

    await expect(fetchGlobalCostSummary()).rejects.toThrow(
      /Failed to fetch global cost summary/,
    );
  });
});