import { expect, test } from "@playwright/test";

// Video tab: search the Event Centre, add clips to a new playlist, then find them in Playlists.
// Playlists are kept in the browser for now.
test("Event Centre clips can be added to a playlist", async ({ page }) => {
  await page.goto("/teams/harlequins/video");
  await page.getByLabel("Event group").selectOption("Lineouts");
  await expect(page).toHaveURL(/group=Lineouts/);
  const boxes = page.getByRole("checkbox", { name: /^Select Lineout/ });
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  await expect(page.getByText(/2 selected/)).toBeVisible();
  await page.getByLabel("New playlist name").fill("Lineout review");
  await page.getByRole("button", { name: "Add to playlist" }).click();
  await expect(page.getByText("Added 2 clips to Lineout review")).toBeVisible();

  await page.getByRole("tab", { name: /Playlists/ }).click();
  await expect(page.getByRole("heading", { name: "Lineout review" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Remove Lineout/ })).toHaveCount(2);

  await page.reload();
  await expect(page.getByRole("heading", { name: "Lineout review" })).toBeVisible();
});
