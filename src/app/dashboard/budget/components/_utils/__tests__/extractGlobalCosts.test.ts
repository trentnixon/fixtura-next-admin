import { describe, expect, it } from "vitest";
import { extractGlobalLambdaAi } from "../extractGlobalCosts";

describe("extractGlobalLambdaAi", () => {
  it("returns nulls when breakdown is missing", () => {
    expect(extractGlobalLambdaAi(undefined)).toEqual({ lambda: null, ai: null });
  });

  it("reads canonical lambda and ai keys", () => {
    expect(
      extractGlobalLambdaAi({
        global: { lambda: 1.2, ai: 3.4 },
      }),
    ).toEqual({ lambda: 1.2, ai: 3.4 });
  });

  it("accepts alternate CMS key names", () => {
    expect(
      extractGlobalLambdaAi({
        global: { totalLambdaCost: 10, totalAiCost: 5 },
      }),
    ).toEqual({ lambda: 10, ai: 5 });
  });
});