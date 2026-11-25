import { beforeEach, describe, expect, it, vi } from "vitest";
import axiosInstance from "@/lib/axios";
import { AxiosError } from "axios";

vi.mock("@/lib/axios", () => ({
  default: {
    get: vi.fn(),
  },
}));

describe("fetchRenderRollupById", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects invalid render ids before calling the API", async () => {
    const { fetchRenderRollupById } = await import("../fetchRenderRollupById");

    await expect(fetchRenderRollupById(0)).rejects.toThrow(
      "renderId is required",
    );
    expect(axiosInstance.get).not.toHaveBeenCalled();
  });

  it("returns render rollup payload from CMS", async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({
      data: {
        data: {
          renderId: 99,
          schedulerId: 1,
          totalCost: 12.5,
          costBreakdown: { global: { lambda: 7, ai: 5.5 } },
        },
      },
    });

    const { fetchRenderRollupById } = await import("../fetchRenderRollupById");
    const result = await fetchRenderRollupById(99);

    expect(axiosInstance.get).toHaveBeenCalledWith("/rollups/render/99");
    expect(result.data.renderId).toBe(99);
    expect(result.data.totalCost).toBe(12.5);
  });

  it("surfaces axios error messages", async () => {
    const axiosErr = new AxiosError("Not found");
    axiosErr.response = {
      status: 404,
      data: { error: { message: "Render rollup missing" } },
      statusText: "Not Found",
      headers: {},
      config: {} as never,
    };
    vi.mocked(axiosInstance.get).mockRejectedValue(axiosErr);

    const { fetchRenderRollupById } = await import("../fetchRenderRollupById");

    await expect(fetchRenderRollupById(404)).rejects.toThrow(
      "Render rollup missing",
    );
  });
});