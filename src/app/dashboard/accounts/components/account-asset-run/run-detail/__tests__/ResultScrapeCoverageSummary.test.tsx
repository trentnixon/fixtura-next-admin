import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ResultScrapeCoverageSummary } from "../ResultScrapeCoverageSummary";
import type { ResultScrapeCoverage } from "@/lib/account-asset-run/resultScrapeCoverage";

const discoveryOnly: ResultScrapeCoverage = {
  readinessResultsCount: 51,
  selectedCount: 2,
  scrapedCount: null,
  gapFixtureIds: null,
  nonScrapedSelectedCount: null,
};

const terminalWithGaps: ResultScrapeCoverage = {
  readinessResultsCount: 51,
  selectedCount: 2,
  scrapedCount: 1,
  gapFixtureIds: [102],
  nonScrapedSelectedCount: 1,
};

const terminalAllScraped: ResultScrapeCoverage = {
  readinessResultsCount: 2,
  selectedCount: 2,
  scrapedCount: 2,
  gapFixtureIds: [],
  nonScrapedSelectedCount: 0,
};

describe("ResultScrapeCoverageSummary", () => {
  it("renders nothing when coverage is null", () => {
    const { container } = render(
      <ResultScrapeCoverageSummary coverage={null} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("labels readiness and selected counts when discovery fields exist", () => {
    render(<ResultScrapeCoverageSummary coverage={discoveryOnly} />);

    expect(screen.getByText("Readiness results")).toBeInTheDocument();
    expect(screen.getByText("51")).toBeInTheDocument();
    expect(screen.getByText("Selected")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.queryByText("Scraped")).not.toBeInTheDocument();
    expect(screen.queryByText("Selected not scraped")).not.toBeInTheDocument();
  });

  it("labels scraped, non-scraped count, and gap IDs when terminal fields exist", () => {
    render(<ResultScrapeCoverageSummary coverage={terminalWithGaps} />);

    expect(screen.getByText("Scraped")).toBeInTheDocument();
    expect(screen.getByText("Selected not scraped")).toBeInTheDocument();
    expect(screen.getAllByText("1")).toHaveLength(2);
    expect(screen.getByText("Gap fixture IDs")).toBeInTheDocument();
    expect(screen.getByText("102")).toBeInTheDocument();
  });

  it("shows a clear empty state when gap IDs are empty", () => {
    render(<ResultScrapeCoverageSummary coverage={terminalAllScraped} />);

    expect(screen.getByText("Selected not scraped")).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.getByText("Gap fixture IDs")).toBeInTheDocument();
    expect(screen.getByText("None")).toBeInTheDocument();
  });

  it("shows scraped percent vs selected when both counts exist", () => {
    render(<ResultScrapeCoverageSummary coverage={terminalWithGaps} />);

    expect(screen.getByText("Scraped of selected")).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.getByText("Readiness results")).toBeInTheDocument();
    expect(screen.queryByText(/readiness.*%/i)).not.toBeInTheDocument();
  });

  it("omits scraped percent for discovery-only coverage", () => {
    render(<ResultScrapeCoverageSummary coverage={discoveryOnly} />);

    expect(screen.queryByText("Scraped of selected")).not.toBeInTheDocument();
    expect(screen.queryByText(/^\d+%$/)).not.toBeInTheDocument();
  });

  it("shows incomplete-step warning when flagged for missing terminal coverage", () => {
    render(
      <ResultScrapeCoverageSummary
        coverage={discoveryOnly}
        incompleteStep
      />,
    );

    expect(
      screen.getByText(/result scrape step is incomplete/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/does not mean workers are still actively scraping/i),
    ).toBeInTheDocument();
    expect(screen.getByText("Readiness results")).toBeInTheDocument();
    expect(screen.queryByText("Scraped of selected")).not.toBeInTheDocument();
  });

  it("hides incomplete-step warning when not flagged", () => {
    render(
      <ResultScrapeCoverageSummary
        coverage={terminalAllScraped}
        incompleteStep={false}
      />,
    );

    expect(
      screen.queryByText(/result scrape step is incomplete/i),
    ).not.toBeInTheDocument();
  });
});
