import { test, expect } from "../fixtures/test-fixtures";
import { apiConfig } from "../../config/api/api-config";

test.describe("API Performance", () => {
  test("TC-PERF-API-001: Measure products API response time", async ({
    request,
  }) => {
    const responseTimes: number[] = [];

    for (let i = 1; i <= 5; i++) {
      const startTime = Date.now();
      let responseTime: number | undefined;

      try {
        const response = await request.get(
          `${apiConfig.baseURL}/products`,
        );

        responseTime = Date.now() - startTime;

        expect(response.status()).toBe(200);

        const responseBody: unknown = await response.json();

        expect(responseBody).toEqual(
          expect.objectContaining({
            current_page: expect.any(Number),
            data: expect.any(Array),
            last_page: expect.any(Number),
            per_page: expect.any(Number),
            total: expect.any(Number),
          }),
        );
      } finally {
        const measuredTime =
          responseTime ?? Date.now() - startTime;

        responseTimes.push(measuredTime);

        console.log(
          `Request ${i} Response Time: ${measuredTime} ms`,
        );
      }
    }

    expect(responseTimes).toHaveLength(5);

    const minimum = Math.min(...responseTimes);
    const maximum = Math.max(...responseTimes);
    const average =
      responseTimes.reduce((total, time) => total + time, 0) /
      responseTimes.length;

    console.log("----- API PERFORMANCE SUMMARY -----");
    console.log(`Total Requests: ${responseTimes.length}`);
    console.log(`Minimum: ${minimum} ms`);
    console.log(`Maximum: ${maximum} ms`);
    console.log(`Average: ${average.toFixed(2)} ms`);
  });
});
