import { expect, test, type Page, type Route } from "@playwright/test";

const USER = {
  id: "00000000-0000-4000-8000-000000000001",
  email: "bidder@example.test",
  username: "TestBidder",
  role: "BIDDER",
  locale: "uk",
};

const NOTIFICATION_ID = "00000000-0000-4000-8000-000000000002";
const NOTIFICATION_DATE = "2026-12-14T12:00:00.000Z";

async function mockNotificationApi(page: Page) {
  const calls: string[] = [];
  const notification = {
    id: NOTIFICATION_ID,
    type: "OUTBID",
    lotId: 7,
    payload: {
      lotId: 7,
      lotTitle: "Test guitar",
      amount: 1100,
      byUsername: "Rival",
    },
    readAt: null as string | null,
    createdAt: NOTIFICATION_DATE,
  };
  let unreadCount = 1;

  const fulfillJson = (route: Route, body: unknown) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: {
        "access-control-allow-origin": "http://localhost:3000",
        "access-control-allow-credentials": "true",
        "access-control-allow-headers": "authorization,content-type",
        "access-control-allow-methods": "GET,POST,PATCH,OPTIONS",
      },
      body: JSON.stringify(body),
    });

  await page.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.port !== "4000") {
      await route.continue();
      return;
    }

    const { pathname } = url;
    calls.push(`${request.method()} ${pathname}`);
    if (request.method() === "OPTIONS") {
      await route.fulfill({
        status: 204,
        headers: {
          "access-control-allow-origin": "http://localhost:3000",
          "access-control-allow-credentials": "true",
          "access-control-allow-headers": "authorization,content-type",
          "access-control-allow-methods": "GET,POST,PATCH,OPTIONS",
        },
      });
      return;
    }

    if (pathname === "/auth/refresh") {
      await fulfillJson(route, { accessToken: "test-token", user: USER });
    } else if (pathname === "/wallet") {
      await fulfillJson(route, { balance: 100_000, frozen: 0, available: 100_000 });
    } else if (pathname === "/notifications/unread-count") {
      await fulfillJson(route, { count: unreadCount });
    } else if (pathname === "/notifications" && request.method() === "GET") {
      const unreadOnly = url.searchParams.get("unreadOnly") === "true";
      await fulfillJson(route, {
        items: unreadOnly && notification.readAt ? [] : [notification],
        nextCursor: null,
      });
    } else if (
      pathname === `/notifications/${NOTIFICATION_ID}/read` &&
      request.method() === "PATCH"
    ) {
      notification.readAt = new Date().toISOString();
      unreadCount = 0;
      await fulfillJson(route, notification);
    } else if (
      pathname === "/notifications/read-all" &&
      request.method() === "POST"
    ) {
      notification.readAt = new Date().toISOString();
      unreadCount = 0;
      await fulfillJson(route, { updated: 1 });
    } else if (pathname === "/lots/7") {
      await fulfillJson(route, {
        id: 7,
        title: "Test guitar",
        status: "LIVE",
        startPrice: 1000,
        currentPrice: 1100,
        bidCount: 2,
        startsAt: null,
        endsAt: "2026-12-14T16:00:00.000Z",
        category: null,
        description: "Test lot",
        minStep: 100,
        extensionCount: 0,
        rejectReason: null,
        createdAt: NOTIFICATION_DATE,
        updatedAt: NOTIFICATION_DATE,
        seller: { id: "seller", username: "Seller" },
      });
    } else {
      await fulfillJson(route, { code: "MOCK_NOT_FOUND", message: "Not mocked" });
    }
  });

  return calls;
}

test("marks an unread notification as read before opening its lot", async ({ page }) => {
  const calls = await mockNotificationApi(page);

  await page.goto("/uk/notifications");
  await expect(page.getByRole("heading", { name: "Сповіщення" })).toBeVisible();
  await expect(page.getByText(/Test guitar/)).toBeVisible();

  await page.getByRole("link", { name: /Відкрити лот/ }).click();
  await expect(page).toHaveURL(/\/uk\/lots\/7$/);

  expect(calls.indexOf(`PATCH /notifications/${NOTIFICATION_ID}/read`)).toBeGreaterThanOrEqual(0);
  expect(calls.indexOf(`PATCH /notifications/${NOTIFICATION_ID}/read`)).toBeLessThan(
    calls.indexOf("GET /lots/7"),
  );
});

test("marks all notifications as read", async ({ page }) => {
  const calls = await mockNotificationApi(page);

  await page.goto("/uk/notifications");
  await expect(page.getByRole("heading", { name: "Сповіщення" })).toBeVisible();
  await page.getByRole("button", { name: "Позначити всі прочитаними" }).click();

  await expect(page.getByText("Прочитано")).toBeVisible();
  await expect(page.getByRole("button", { name: "Позначити всі прочитаними" })).toBeDisabled();
  expect(calls).toContain("POST /notifications/read-all");
});
