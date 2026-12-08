import { test, expect } from "@playwright/test";

const menu = [
  {
    id: "qa-pizza",
    name: "Margherita Pizza",
    category: "Pizza",
    price: 299,
    stock: 12,
    status: "active",
    image: "🍕",
    imageUrl: "/menu-images/pizza/margherita-pizza.png",
  },
  {
    id: "qa-burger",
    name: "Classic Burger",
    category: "Burgers",
    price: 199,
    stock: 10,
    status: "active",
    image: "🍔",
    imageUrl: "/menu-images/burgers/classic-burger.png",
  },
  {
    id: "qa-fries",
    name: "Loaded Fries",
    category: "Sides",
    price: 129,
    stock: 8,
    status: "active",
    image: "🍟",
    imageUrl: "/menu-images/sides/loaded-fries.png",
  },
];

test.beforeEach(async ({ page }) => {
  await page.route("**/api/menu?active=true", (route) =>
    route.fulfill({ json: { success: true, data: menu } }),
  );
});

async function ready(page) {
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Good things");
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() =>
      page
        .locator(".pizza-base")
        .evaluate((img) => img.complete && img.naturalWidth > 0),
    )
    .toBe(true);
}

test("hero artwork, readable controls, and live menu content", async ({
  page,
}, info) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning")
      errors.push(message.text());
  });
  await ready(page);
  await expect(page.getByRole("button", { name: "01 Pizza" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const controls = await page.locator(".carousel-controls").boundingBox();
  expect(controls.y + controls.height).toBeLessThanOrEqual(
    page.viewportSize().height + 1,
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(page.locator(".featured-menu-item").first()).toContainText(
    "₱299",
  );
  await page.screenshot({ path: info.outputPath("hero.png") });
  expect(errors).toEqual([]);
});

test("native wheel separates slice, transitions to burger, and reverses", async ({
  page,
}, info) => {
  await ready(page);
  const original = await page.locator(".pizza-slice").getAttribute("style");
  await page.mouse.wheel(0, 650);
  await expect
    .poll(() => page.locator(".pizza-slice").getAttribute("style"))
    .not.toBe(original);
  await expect
    .poll(() =>
      page
        .locator(".pizza-note")
        .evaluate((el) => Number(getComputedStyle(el).opacity)),
    )
    .toBeGreaterThan(0.8);
  await page.screenshot({ path: info.outputPath("pizza-slice.png") });
  await page.mouse.wheel(0, 1100);
  await expect(page.getByRole("button", { name: "02 Burger" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect
    .poll(() =>
      page
        .locator(".burger-slide")
        .evaluate((el) => Number(getComputedStyle(el).opacity)),
    )
    .toBeGreaterThan(0.95);
  await page.screenshot({ path: info.outputPath("burger.png") });
  await page.mouse.wheel(0, -1700);
  await expect(page.getByRole("button", { name: "01 Pizza" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator("h1")).toContainText("slices");
});

test("direct selection, arrows, and keyboard select the same products", async ({
  page,
}) => {
  await ready(page);
  const burger = page.getByRole("button", { name: "02 Burger" });
  await burger.click();
  await expect(burger).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Previous food" }).click();
  await expect(page.getByRole("button", { name: "01 Pizza" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "Next food" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(burger).toHaveAttribute("aria-pressed", "true");
});

test("skip showcase and return from menu resets scroll", async ({ page }) => {
  await ready(page);
  await page
    .getByRole("link", { name: "Explore the menu", exact: true })
    .click();
  await expect
    .poll(async () => (await page.locator("#the-menu").boundingBox()).y)
    .toBeLessThan(150);
  await page
    .locator(".section-heading-aside")
    .getByRole("link", { name: "The full menu" })
    .click();
  await expect(page).toHaveURL("/menu");
  await page
    .getByRole("banner")
    .getByRole("link", { name: "CrustCraft home" })
    .click();
  await expect(page.locator("h1")).toContainText("Good things");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test("reduced motion has no pinned scroll and still switches food", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".food-story")).toHaveClass(/food-story--reduced/);
  await page
    .getByRole("button", { name: "02 Burger" })
    .scrollIntoViewIfNeeded();
  const originalY = await page.evaluate(() => scrollY);
  await page.getByRole("button", { name: "02 Burger" }).click();
  await expect(page.locator("h1")).toContainText("Stacked");
  expect(await page.evaluate(() => scrollY)).toBe(originalY);
  expect(
    await page
      .locator(".food-stage")
      .evaluate((el) => getComputedStyle(el).position),
  ).toBe("relative");
  await page.getByRole("button", { name: "01 Pizza" }).click();
  await expect(page.locator("h1")).toContainText("slices");
});

test("API failure explains missing prices without inventing inventory", async ({
  page,
}) => {
  await page.route("**/api/menu?active=true", (route) =>
    route.fulfill({ status: 503, json: { error: "QA unavailable" } }),
  );
  await ready(page);
  await expect(page.locator(".menu-availability")).toContainText(
    "live menu is currently unavailable",
  );
  await expect(page.locator(".featured-menu-item")).toHaveCount(0);
  await expect(page.locator(".collection")).toHaveCount(3);
});

test("menu add-to-cart workflow and refresh persistence", async ({ page }) => {
  await page.goto("/menu");
  await expect(
    page.getByRole("heading", { name: "Margherita Pizza", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Add Margherita Pizza to cart" })
    .click();
  await expect(
    page.getByRole("link", { name: "Shopping bag, 1 items" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Shopping bag, 1 items" }).click();
  await expect(page).toHaveURL("/cart");
  await expect(
    page.getByText("Margherita Pizza", { exact: true }).first(),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("Margherita Pizza", { exact: true }).first(),
  ).toBeVisible();
});

test("customer routes render without browser exceptions", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const path of [
    "/about",
    "/login",
    "/signup",
    "/track",
    "/order",
    "/favorites",
    "/profile",
    "/history",
    "/missing-page",
  ]) {
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator("main h1, main h2").first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("mobile menu dismisses with Escape and product swipe works", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "Touch-specific interaction");
  await ready(page);
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toBeFocused();
  const art = page.locator(".food-art");
  const box = await art.boundingBox();
  const touch = await page.context().newCDPSession(page);
  const y = box.y + box.height / 2;
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box.x + box.width * 0.8, y }],
  });
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: box.x + box.width * 0.2, y: y + 2 }],
  });
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(page.getByRole("button", { name: "02 Burger" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("short phone and tablet layouts stay within the viewport width", async ({
  page,
}) => {
  for (const viewport of [
    { width: 360, height: 667 },
    { width: 768, height: 1024 },
    { width: 1366, height: 768 },
  ]) {
    await page.setViewportSize(viewport);
    await ready(page);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const controls = await page.locator(".carousel-controls").boundingBox();
    expect(controls.y + controls.height).toBeLessThanOrEqual(
      viewport.height + 1,
    );
    await page.getByRole("button", { name: "02 Burger" }).click();
    await expect(
      page.getByRole("button", { name: "02 Burger" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

test("motion preference changes while mounted switch to a static scene", async ({
  page,
}) => {
  await ready(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".food-story")).toHaveClass(/food-story--reduced/);
  await page.getByRole("button", { name: "02 Burger" }).click();
  await expect(page.locator("h1")).toContainText("Stacked");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator(".food-story")).not.toHaveClass(
    /food-story--reduced/,
  );
});

test("short tablet, phone and landscape scenes use reachable static controls", async ({
  page,
}) => {
  for (const viewport of [
    { width: 844, height: 650 },
    { width: 768, height: 700 },
    { width: 360, height: 621 },
    { width: 844, height: 390 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await expect(page.locator(".food-story")).toHaveClass(
      /food-story--reduced/,
    );
    expect(
      await page
        .locator(".food-stage")
        .evaluate((el) => getComputedStyle(el).position),
    ).toBe("relative");
    await page.getByRole("button", { name: "02 Burger" }).click();
    await expect(
      page.getByRole("button", { name: "02 Burger" }),
    ).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "01 Pizza" }).click();
    await expect(page.locator("h1")).toContainText("slices");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});
