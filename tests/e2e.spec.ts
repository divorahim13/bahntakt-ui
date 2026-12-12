import { expect, test } from "@playwright/test";

test.describe("BahnTakt UI Transportation Design System & Shipment Map E2E", () => {
  test("desktop verifies DACH-NL Animated Map, Fullscreen Inspector (Hi-Fi & Wireframe), Chart Scrub, Flow & Tokens", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await expect(page.getByText("BahnTakt", { exact: true })).toBeVisible();
    await expect(page.getByTestId("shipment-map-panel")).toBeVisible();
    await expect(page.getByTestId("tours-table")).toBeVisible();

    // Test smooth continuous chart scrubbing left <-> right
    const chartBox = await page.getByTestId("volume-chart-scrub").boundingBox();
    expect(chartBox).not.toBeNull();
    if (chartBox) {
      await page.mouse.move(chartBox.x + chartBox.width * 0.15, chartBox.y + 60);
      await expect(page.getByTestId("volume-chart-tooltip")).toContainText("21");
      await page.mouse.move(chartBox.x + chartBox.width * 0.85, chartBox.y + 60);
      await expect(page.getByTestId("volume-chart-tooltip")).toContainText("5120");
    }

    // Approve selected tour via live POST /api/tours
    await page.getByTestId("approve-tour-btn").click();
    await page.waitForTimeout(250);

    // Verify Orders header controls (Period, Quick Filter chips, More Menu)
    await page.getByTestId("orders-period-btn").click();
    await expect(page.getByTestId("orders-period-btn")).toContainText("Quartal");
    await page.getByTestId("orders-period-btn").click();
    await page.getByTestId("orders-filter-toggle-btn").click();
    await page.getByTestId("orders-more-btn").click();
    await expect(page.getByTestId("orders-more-menu")).toBeVisible();
    await page.getByTestId("orders-more-btn").click();
    await page.getByTestId("orders-filter-toggle-btn").click();

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(180);

    // Capture full Dark Control-Center Hi-Fi screenshot
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/bahntakt_desktop_hifi.png",
    });

    // Test TRUE Map Fullscreen Overlay in Hi-Fi + Wireframe
    await page.getByTestId("map-fullscreen-btn").click();
    await expect(page.getByTestId("map-fullscreen-inspector")).toBeVisible();
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/bahntakt_map_fullscreen_hifi.png",
    });
    await page.keyboard.press("w");
    await page.waitForTimeout(220);
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/bahntakt_map_fullscreen_wireframe.png",
    });
    await page.keyboard.press("w");
    await page.keyboard.press("Escape");

    // Toggle Wireframe Mode + 8px Grid Overlay on full dashboard
    await page.getByTestId("mode-wireframe-btn").click();
    await page.getByTestId("toggle-grid-btn").click();
    await page.waitForTimeout(220);
    await expect(page.getByTestId("grid-overlay-active")).toBeVisible();
    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/bahntakt_desktop_wireframe.png",
    });
    await page.getByTestId("mode-hifi-btn").click();
    await page.getByTestId("toggle-grid-btn").click();

    // Test Conditional Multi-Step Dispatch Flow + API
    await page.getByTestId("nav-flow").click();
    await page.getByTestId("cargo-GEFAHRGUT").click();
    await page.getByTestId("flow-step-3").click();
    await page.getByTestId("submit-dispatch-btn").click();
    await expect(page.getByTestId("dispatch-verdict-box")).toContainText("DISPO_STOPP");

    // Test Design System Variants & Audit modules
    await page.getByTestId("nav-tokens").click();
    await page.getByTestId("variant-state-error").click();
    await expect(page.getByTestId("variant-preview-stage")).toContainText("DISPO_STOPP");

    await page.getByTestId("nav-audit").click();
    await expect(page.getByText("AUDIT SCORE:")).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test("mobile 390x844 has zero horizontal overflow", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.waitForTimeout(250);

    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/bahntakt_mobile_verified.png",
    });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });
});
