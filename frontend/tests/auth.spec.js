import { test, expect } from "@playwright/test";

const user = {
  id: "qa-customer",
  name: "QA Customer",
  email: "qa@example.com",
  role: "customer",
};
test.beforeEach(async ({ page }) => {
  await page.route("**/socket.io/**", (route) => route.abort());
  await page.route("**/api/menu?active=true", (route) =>
    route.fulfill({ json: { success: true, data: [] } }),
  );
  await page.route("**/api/users/*/favorites", (route) =>
    route.fulfill({ json: { success: true, data: [] } }),
  );
  await page.route("**/api/orders/email/**", (route) =>
    route.fulfill({ json: { success: true, data: [] } }),
  );
});

test("sign in preserves API payload, account navigation and sign out", async ({
  page,
}, info) => {
  await page.route("**/api/auth/login", async (route) => {
    expect(route.request().postDataJSON()).toEqual({
      email: user.email,
      password: "qa-password",
    });
    await route.fulfill({ json: { success: true, user } });
  });
  await page.goto("/login");
  await page.getByLabel("Email address").fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill("qa-password");
  await page
    .getByRole("button", { name: "Show password", exact: true })
    .click();
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
    "type",
    "text",
  );
  await page.screenshot({ path: info.outputPath("login.png"), fullPage: true });
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL("/");
  await page.getByRole("button", { name: "Notifications, 0 unread" }).click();
  await expect(
    page.getByRole("dialog", { name: "Your notifications" }),
  ).toBeVisible();
  // The panel slides in from the right; measure after it enters the viewport.
  await expect.poll(async () => {
    const bounds = await page
      .getByRole("dialog", { name: "Your notifications" })
      .boundingBox();
    return bounds !== null && bounds.x >= 0 &&
      bounds.x + bounds.width <= page.viewportSize().width;
  }).toBe(true);
  await page.getByRole("button", { name: "Close notifications" }).click();
  await page.getByRole("button", { name: "Your account" }).click();
  await expect(page.locator(".account-name")).toHaveText(user.name);
  await page
    .locator(".account-dropdown")
    .getByRole("button", { name: "Sign out" })
    .click();
  await expect(page.getByRole("button", { name: "Your account" })).toHaveCount(
    0,
  );
});

test("signup validates matching passwords and preserves optional fields", async ({
  page,
}, info) => {
  await page.route("**/api/auth/signup", async (route) => {
    expect(route.request().postDataJSON()).toEqual({
      name: user.name,
      email: user.email,
      phone: "09123456789",
      address: "QA address",
      password: "qa-password",
    });
    await route.fulfill({ status: 201, json: { success: true, user } });
  });
  await page.goto("/signup");
  await page.getByLabel("Full name").fill(user.name);
  await page.getByLabel("Email address").fill(user.email);
  await page.getByLabel("Phone (optional)").fill("09123456789");
  await page.getByLabel("Address (optional)").fill("QA address");
  await page.getByLabel("Password", { exact: true }).fill("qa-password");
  await page
    .getByLabel("Confirm password", { exact: true })
    .fill("wrong-password");
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .click();
  await expect(page.getByRole("alert")).toHaveText("Passwords do not match.");
  await page
    .getByLabel("Confirm password", { exact: true })
    .fill("qa-password");
  await page.screenshot({
    path: info.outputPath("signup.png"),
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .click();
  await expect(page).toHaveURL("/");
  await expect(
    page.getByRole("button", { name: "Your account" }),
  ).toBeVisible();
});
