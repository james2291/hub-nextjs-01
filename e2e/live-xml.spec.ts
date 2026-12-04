import { expect, test } from "@playwright/test";

// The Live XML downloader on Match → Feeds: Start asks where to save (File System Access API),
// then each interval overwrites that file. The feed and the save picker are stubbed here.
test("Live XML downloader saves to the chosen file each interval", async ({ page }) => {
  let served = 0;
  await page.route("**/api/v1/matches/*/live-xml*", (route) => {
    served += 1;
    return route.fulfill({
      status: 200,
      contentType: "application/xml",
      body: `<match n="${served}"/>`,
    });
  });
  await page.addInitScript(() => {
    const writes: string[] = [];
    Object.assign(window, {
      __writes: writes,
      showSaveFilePicker: async function (this: unknown, options: { suggestedName: string }) {
        if (this !== window) throw new TypeError("Illegal invocation");
        return {
          name: options.suggestedName,
          createWritable: async () => ({
            write: async (blob: Blob) => void writes.push(await blob.text()),
            close: async () => undefined,
          }),
        };
      },
    });
  });

  await page.goto("/matches/289001/feeds");
  await page.getByLabel("Download every (seconds)").fill("5");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByText("Running · every 5 s")).toBeVisible();
  await expect(page.getByText(/^Overwriting .*_289001_live\.xml$/)).toBeVisible();
  await expect
    .poll(
      () => page.evaluate(() => (window as unknown as { __writes: string[] }).__writes.length),
      {
        timeout: 8_000,
      },
    )
    .toBeGreaterThanOrEqual(2);
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.getByText("Stopped")).toBeVisible();
});

test("Live XML downloader won't go below 5 seconds", async ({ page }) => {
  await page.goto("/matches/289001/feeds");
  await page.getByLabel("Download every (seconds)").fill("2");
  await expect(page.getByRole("button", { name: "Start" })).toBeDisabled();
  await expect(page.getByText("The interval must be at least 5 seconds.")).toBeVisible();
});
