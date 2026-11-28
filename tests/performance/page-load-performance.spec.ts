import { test, expect } from "../fixtures/test-fixtures";

test.describe("Page Load Performance", () => {
  test("TC-PERF-PAGE-001: Measure homepage loading performance", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await page.waitForLoadState("load");
    await homePage.expectHeroHeadingVisible();

    const metrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType(
        "navigation",
      )[0] as PerformanceNavigationTiming;

      const resources = performance.getEntriesByType(
        "resource",
      ) as PerformanceResourceTiming[];

      const resourceBreakdown = resources.reduce(
        (summary, resource) => {
          const type = resource.initiatorType;

          if (!summary[type]) {
            summary[type] = {
              count: 0,
              transferSize: 0,
              duration: 0,
            };
          }

          summary[type].count++;
          summary[type].transferSize += resource.transferSize;
          summary[type].duration += resource.duration;

          return summary;
        },
        {} as Record<
          string,
          {
            count: number;
            transferSize: number;
            duration: number;
          }
        >,
      );

      return {
        navigationEntryAvailable: Boolean(navigation),
        responseStart: navigation?.responseStart ?? 0,
        domInteractive: navigation?.domInteractive ?? 0,
        domContentLoaded: navigation?.domContentLoadedEventEnd ?? 0,
        loadComplete: navigation?.loadEventEnd ?? 0,
        totalResources: resources.length,
        totalResourceDuration: resources.reduce(
          (total, resource) => total + resource.duration,
          0,
        ),
        totalTransferSize: resources.reduce(
          (total, resource) => total + resource.transferSize,
          0,
        ),
        resourceBreakdown,
      };
    });

    expect(metrics.navigationEntryAvailable).toBeTruthy();
    expect(metrics.responseStart).toBeGreaterThan(0);
    expect(metrics.loadComplete).toBeGreaterThan(0);

    console.log("----- HOMEPAGE PERFORMANCE REPORT -----");
    console.log(`Response Start: ${metrics.responseStart.toFixed(2)} ms`);
    console.log(`DOM Interactive: ${metrics.domInteractive.toFixed(2)} ms`);
    console.log(
      `DOM Content Loaded: ${metrics.domContentLoaded.toFixed(2)} ms`,
    );
    console.log(`Load Complete: ${metrics.loadComplete.toFixed(2)} ms`);
    console.log(`Total Resources: ${metrics.totalResources}`);
    console.log(
      `Total Resource Duration: ${metrics.totalResourceDuration.toFixed(2)} ms`,
    );
    console.log(
      `Total Transfer Size: ${metrics.totalTransferSize} bytes`,
    );

    console.log("----- RESOURCE TYPE BREAKDOWN -----");

    for (const [type, details] of Object.entries(
      metrics.resourceBreakdown,
    )) {
      console.log(
        `${type}: ${details.count} resources | ${details.transferSize} bytes | ${details.duration.toFixed(2)} ms`,
      );
    }
  });
});
