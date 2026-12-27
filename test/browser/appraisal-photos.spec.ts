import type { Page, Route } from "@playwright/test";
import type { AppraisalPhoto } from "@orimetrics/sdk";
import { expect, test } from "@playwright/test";
import { installSite, reply } from "./intake";
import { sell, endpoint, form, receipt, choose, change, send, verify, fill } from "./appraisal";
import AxeBuilder from "@axe-core/playwright";

// Use only local fixtures. Even fake signed capabilities should stay out of network traces.
test.use({ trace: "off" });
const north = endpoint("north");
const storage = "https://storage.example/";
const completion = (slug: string) =>
  north + "/" + receipt.reference + "/photos/" + slug + "/complete";
const available = (slug: string, seconds = 300, completionSeconds = 300) =>
  ({
    slug,
    state: "upload_available",
    upload: {
      method: "PUT",
      url: storage + slug,
      headers: {
        "If-None-Match": "*",
        "Content-Type": "image/png",
        "Content-Length": String(png.length),
      },
      expiresAt: new Date(Date.now() + seconds * 1000).toISOString(),
      completePath: new URL(completion(slug)).pathname,
      completionExpiresAt: new Date(Date.now() + completionSeconds * 1000).toISOString(),
      completionToken: "fixture-" + slug,
    },
  }) satisfies AppraisalPhoto;
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);
const photo = (name: string, buffer = png) => ({
  name: name + ".png",
  mimeType: "image/png",
  buffer,
});
const picker = (page: Page) => page.getByLabel("Vehicle photos (optional)");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const progress = (page: Page) => page.getByRole("region", { name: "Photo progress" });
const open = async (page: Page) => {
  await page.goto(sell);
  await choose(page).click();
  await expect(picker(page)).toBeVisible();
};
const submit = async (page: Page, names: string[]) => {
  await open(page);
  await picker(page).setInputFiles(names.map((name) => photo(name)));
  await fill(page);
  await send(page).click();
};
const accepted = (route: Route, photos: AppraisalPhoto[]) =>
  reply(route, { ...receipt, photos }, 202);

const photoForm = {
  ...form("north"),
  photos: {
    enabled: true,
    maxPhotos: 4,
    maxUploadBytes: 1024,
    uploadSeconds: 300,
    contentTypes: ["image/png", "image/jpeg"],
  },
};

test.beforeEach(async ({ page }) => {
  await installSite(page, "fixture-appraisal");
  await page.route(north + "/form", (route) => reply(route, photoForm));
});

test("a readable photo limit still accepts the exact last byte and rejects a larger file", async ({
  page,
}) => {
  const maxUploadBytes = 15 * 1024 * 1024;
  await page.route(north + "/form", (route) =>
    reply(route, { ...photoForm, photos: { ...photoForm.photos, maxUploadBytes } }),
  );
  await open(page);
  await expect(picker(page)).toHaveAccessibleDescription(/Up to 15\.7 MB per photo/);
  const drop = async (size: number) => {
    const transfer = await page.evaluateHandle((bytes) => {
      const files = new DataTransfer();
      files.items.add(new File([new Uint8Array(bytes)], "side.png", { type: "image/png" }));
      return files;
    }, size);
    await picker(page).dispatchEvent("drop", { dataTransfer: transfer });
    await transfer.dispose();
  };
  await drop(maxUploadBytes);
  await expect(page.getByText("1 of 4 photos selected")).toBeVisible();
  await drop(maxUploadBytes + 1);
  await expect(page.getByRole("alert")).toContainText("size limit");
  await expect(page.getByText("1 of 4 photos selected")).toBeVisible();
});

test("dropped photos retain optional descriptions through a compatible notice change", async ({
  page,
}) => {
  let posts = 0;
  await page.route(north, (route) => {
    const body = route.request().postDataJSON();
    const metadata = { byteSize: png.length, contentType: "image/png" };
    expect(body.photos).toEqual([
      { ...metadata, filename: "front.png", altText: "Front bumper" },
      { ...metadata, filename: "rear.png" },
    ]);
    posts++;
    if (posts === 1) {
      return reply(route, {}, 409);
    }
    expect(body.privacyVersion).toBe("updated");
    return accepted(route, [
      { slug: "front", state: "completion_accepted", upload: null },
      { slug: "rear", state: "completion_accepted", upload: null },
    ]);
  });
  await open(page);
  const drop = async (type: string) => {
    const dataTransfer = await page.evaluateHandle(
      ({ bytes, type }) => {
        const transfer = new DataTransfer();
        transfer.items.add(new File([new Uint8Array(bytes)], "front.png", { type }));
        return transfer;
      },
      { bytes: Array.from(png), type },
    );
    await picker(page).dispatchEvent("dragover", { dataTransfer });
    await picker(page).dispatchEvent("drop", { dataTransfer });
    await dataTransfer.dispose();
  };
  await drop("text/plain");
  await expect(page.getByRole("alert")).toContainText("supported image");
  await drop("image/png");
  await picker(page).setInputFiles(photo("rear"));
  await expect(page.getByText("2 of 4 photos selected")).toBeVisible();
  const first = page.getByLabel("Photo 1 description");
  await expect(first).toHaveAttribute("maxlength", "500");
  await first.fill("  Front bumper  ");
  await page.getByLabel("Photo 2 description").fill("   ");
  await fill(page);
  await send(page).click();
  await page.route(north + "/form", (route) =>
    reply(route, {
      ...photoForm,
      privacyNotice: { url: sell + "/notice", version: "updated" },
    }),
  );
  await button(page, "Review updated form").click();
  await expect(first).toHaveValue("  Front bumper  ");
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await page.getByRole("checkbox").check();
  await verify(page);
  await send(page).click();
  await expect(progress(page).getByRole("progressbar")).toHaveAttribute("value", "2");
  expect(posts).toBe(2);
});

test("refreshing photo limits preserves the draft and lets the seller choose which photos to keep", async ({
  page,
}, testInfo) => {
  const requests: { key: string | undefined; body: unknown }[] = [];
  await page.route(north, (route) => {
    const request = route.request();
    requests.push({ key: request.headers()["idempotency-key"], body: request.postDataJSON() });
    if (requests.length === 1) {
      return reply(route, {}, 422);
    }
    return accepted(route, [{ slug: "rear", state: "completion_accepted", upload: null }]);
  });
  await open(page);
  await picker(page).setInputFiles([
    photo("large", Buffer.alloc(512)),
    photo("front"),
    { ...photo("cabin"), mimeType: "image/jpeg" },
    photo("rear"),
  ]);
  await page.getByLabel("Photo 4 description").fill("Rear bumper");
  await fill(page);
  await send(page).click();
  await expect(page.getByRole("alert")).toContainText("verify again");
  await expect(send(page)).toBeDisabled();
  await page.route(north + "/form", (route) =>
    reply(route, {
      ...photoForm,
      photos: {
        ...photoForm.photos,
        maxPhotos: 1,
        maxUploadBytes: 256,
        contentTypes: ["image/png"],
      },
    }),
  );
  await button(page, "Refresh photo limits").press("Enter");
  await expect(page.getByText(/2 photos were removed/)).toBeFocused();
  await expect(page.getByRole("alert")).toContainText("Remove 1 photo");
  await expect(picker(page)).toHaveCount(0);
  const count = page.getByText("2 photos selected · Limit 1");
  await expect(count).toBeVisible();
  await expect(page.getByLabel("Photo 2 description")).toHaveValue("Rear bumper");
  await expect(page.getByLabel("Make (required)")).toHaveValue("Example");
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue("visitor@example.com");
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await expect(button(page, "Verify")).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("updated-photo-limits.png") });
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
  await page.getByRole("checkbox").check();
  await verify(page);
  await send(page).click();
  await expect(count).toBeFocused();
  expect(requests).toHaveLength(1);
  await button(page, "Remove photo 1, front.png").click();
  await expect(page.getByText("1 of 1 photo selected")).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await send(page).click();
  await expect(progress(page)).toBeVisible();
  expect(requests).toHaveLength(2);
  expect(requests[1]?.key).not.toBe(requests[0]?.key);
  expect(requests[1]?.body).toMatchObject({
    photos: [{ filename: "rear.png", altText: "Rear bumper" }],
  });
});

test("a confirmed validation rejection also allows verification without refreshing photo limits", async ({
  page,
}) => {
  await page.route(north, (route) =>
    accepted(route, [{ slug: "front", state: "completion_accepted", upload: null }]),
  );
  await page.route(north, (route) => reply(route, {}, 422), { times: 1 });
  await submit(page, ["front"]);
  await expect(button(page, "Refresh photo limits")).toBeVisible();
  await verify(page);
  await send(page).click();
  await expect(progress(page)).toBeVisible();
});

test("a validation rejection during uncertain delivery cannot refresh the original draft", async ({
  page,
}) => {
  await page.route(north, (route) => reply(route, {}, 422));
  await page.route(north, (route) => reply(route, {}, 503), { times: 1 });
  await submit(page, ["front"]);
  await expect(page.getByText("We couldn't confirm the result")).toBeVisible();
  await verify(page);
  await button(page, "Retry same request").click();
  await expect(page.getByText("We couldn't confirm the result")).toBeVisible();
  await expect(button(page, "Refresh photo limits")).toHaveCount(0);
  await expect(picker(page)).toHaveCount(0);
  await expect(send(page)).toHaveCount(0);
});

test("invalid batches block submission, keyboard removal releases previews and photos stay optional", async ({
  page,
}, testInfo) => {
  let posts = 0;
  await page.route(north, (route) => {
    posts++;
    expect(route.request().postDataJSON().photos).toBeUndefined();
    return accepted(route, []);
  });
  await open(page);
  await expect(picker(page)).toHaveAttribute("accept", "image/png,image/jpeg");
  await expect(picker(page)).toHaveAccessibleName(/Choose photos/u);
  await expect(page.getByText(/PNG, JPEG.*1,024 bytes/)).toBeVisible();
  await fill(page);
  for (const [files, error] of [
    [[{ ...photo("bad"), mimeType: "text/plain" }], /supported image/],
    [[photo("empty", Buffer.alloc(0))], /size limit/],
    [[photo("big", Buffer.alloc(1025))], /size limit/],
    [Array.from({ length: 5 }, () => photo("many")), /up to 4/],
  ] as const) {
    await picker(page).setInputFiles([...files]);
    await expect(page.getByRole("alert")).toContainText(error);
    await send(page).click();
    await expect(picker(page)).toBeFocused();
  }
  expect(posts).toBe(0);
  await picker(page).setInputFiles(photo("front"));
  await expect(picker(page)).toHaveAccessibleName(/Add more photos/u);
  await expect(page.getByText("1 of 4 photos selected")).toBeVisible();
  const preview = page.locator('img[src^="blob:"]');
  const url = await preview.evaluate((node: HTMLImageElement) => node.src);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath("picker.png"), fullPage: true });
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(axe.violations).toEqual([]);
  await button(page, "Remove photo 1, front.png").press("Enter");
  await expect(picker(page)).toBeFocused();
  await expect(preview).toHaveCount(0);
  expect(
    await page.evaluate(
      async (src) =>
        fetch(src).then(
          () => true,
          () => false,
        ),
      url,
    ),
  ).toBe(false);
  await send(page).click();
  await expect(page.getByText(/Keep reference/)).toBeVisible();
  expect(posts).toBe(1);
});

test("a mixed receipt keeps one appraisal and reconciles refreshed slots by slug", async ({
  page,
}, testInfo) => {
  const requests: { key: string | undefined; body: Record<string, unknown> }[] = [];
  const calls: string[] = [];
  const fileNames = ["front", "rear", "side", "inside"];
  const rear = Buffer.concat([png, Buffer.from("rear")]);
  await page.route(north, (route) => {
    const request = route.request();
    requests.push({ key: request.headers()["idempotency-key"], body: request.postDataJSON() });
    if (requests.length === 1) {
      return accepted(route, [
        available("a"),
        { slug: "b", state: "temporarily_unavailable", upload: null },
        { slug: "c", state: "upload_closed", upload: null },
        { slug: "d", state: "completion_accepted", upload: null },
      ]);
    }
    const refreshed = available("b");
    refreshed.upload.headers["Content-Length"] = String(rear.length);
    return accepted(route, [available("d"), refreshed, available("a"), available("c")]);
  });
  await page.route(storage + "*", async (route) => {
    const req = route.request();
    const slug = new URL(req.url()).pathname.slice(1);
    calls.push("put-" + slug);
    expect(req.method()).toBe("PUT");
    expect(req.headers()["if-none-match"]).toBe("*");
    expect(req.headers()["content-type"]).toBe("image/png");
    expect(req.headers().authorization).toBeUndefined();
    expect(req.headers().cookie).toBeUndefined();
    expect(req.postDataBuffer()).toEqual(slug === "a" ? png : rear);
    await reply(route, {});
  });
  await page.route(completion("*"), (route) => {
    const req = route.request();
    const slug = req.url().split("/").at(-2);
    calls.push("confirm-" + slug);
    expect(req.method()).toBe("POST");
    expect(req.headers().authorization === "Bearer fixture-" + slug).toBe(true);
    return reply(route, { accepted: true }, 202);
  });
  await open(page);
  await picker(page).setInputFiles(fileNames.map((n) => photo(n, n === "rear" ? rear : png)));
  await fill(page);
  await send(page).click();
  await expect(progress(page)).toContainText("2 of 4 queued");
  await expect(progress(page)).toContainText("Temporarily unavailable");
  await expect(progress(page)).toContainText("window is closed");
  await expect(change(page)).toHaveCount(0);
  expect(calls).toEqual(["put-a", "confirm-a"]);
  expect(requests[0]?.body.photos).toEqual(
    fileNames.map((name) => ({
      filename: name + ".png",
      contentType: "image/png",
      byteSize: name === "rear" ? rear.length : png.length,
    })),
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath("progress.png"), fullPage: true });
  await verify(page);
  await button(page, "Check photo instructions").click();
  await expect(progress(page)).toContainText("3 of 4 queued");
  expect(calls).toEqual(["put-a", "confirm-a", "put-b", "confirm-b"]);
  expect(requests).toHaveLength(2);
  expect(requests[1]).toEqual({
    key: requests[0]?.key,
    body: { ...requests[0]?.body, turnstileToken: "fixture-2" },
  });
  await expect(page.getByText(/Keep reference/)).toContainText(receipt.reference);
  const saved = await page.evaluate(() =>
    JSON.stringify([document.body.innerText, localStorage, sessionStorage, location.href]),
  );
  expect(saved).not.toMatch(/fixture-|storage.example|visitor@example/);
});

test("lost PUT, write-once conflict and lost completion recover without another appraisal", async ({
  page,
}) => {
  const counts = { requests: 0, puts: 0, confirmations: 0 };
  await page.route(north, (route) => {
    counts.requests++;
    return accepted(route, [available("front")]);
  });
  await page.route(storage + "front", (route) => {
    counts.puts++;
    return counts.puts === 1 ? route.abort("connectionreset") : reply(route, {}, 412);
  });
  await page.route(completion("front"), (route) => {
    counts.confirmations++;
    return counts.confirmations === 1
      ? route.abort("connectionreset")
      : reply(route, { accepted: true }, 202);
  });
  await submit(page, ["front"]);
  await expect(progress(page)).toContainText("may have arrived");
  await button(page, "Retry upload").click();
  await expect(button(page, "Check upload")).toBeVisible();
  expect(counts.confirmations).toBe(0);
  await button(page, "Check upload").click();
  await expect(progress(page)).toContainText("Retry confirmation without uploading again");
  await button(page, "Retry confirmation").evaluate((node) => {
    (node as HTMLButtonElement).click();
    (node as HTMLButtonElement).click();
  });
  await expect(progress(page)).toContainText("1 of 1 queued");
  expect(counts).toEqual({ requests: 1, puts: 2, confirmations: 2 });
  await expect(progress(page).getByRole("button")).toHaveCount(0);
  await expect(page.getByText(/Keep reference/)).toContainText(receipt.reference);
});

test("signed metadata, destination and both deadlines must match before storage receives bytes", async ({
  page,
}) => {
  let writes = 0;
  const mismatch = available("front");
  mismatch.upload.headers["Content-Length"] = "123456";
  const other = available("rear");
  other.upload.completePath = other.upload.completePath.replace("/north/", "/elsewhere/");
  await page.route(north, (route) =>
    accepted(route, [mismatch, other, available("expired", -1), available("closed", 60, -1)]),
  );
  await page.route(storage + "*", (route) => {
    writes++;
    return route.abort();
  });
  await submit(page, ["front", "rear", "expired", "closed"]);
  await expect(progress(page).getByText(/verify the upload instructions/)).toHaveCount(2);
  await expect(progress(page).getByText(/window is closed/)).toHaveCount(2);
  await expect(page.getByText(/Keep reference/)).toContainText(receipt.reference);
  expect(writes).toBe(0);
});

test("an interrupted file does not block the next one or trigger concurrent writes", async ({
  page,
}) => {
  const calls: string[] = [];
  const first = new Promise<Route>((resolve) => {
    void page.route(
      storage + "front",
      (route) => {
        calls.push("front");
        resolve(route);
      },
      { times: 1 },
    );
  });
  await page.route(north, (route) => accepted(route, [available("front"), available("rear")]));
  await page.route(storage + "rear", (route) => {
    calls.push("rear");
    return reply(route, {});
  });
  await page.route(completion("*"), (route) => {
    calls.push("confirm-" + route.request().url().split("/").at(-2));
    return reply(route, { accepted: true }, 202);
  });
  await submit(page, ["front", "rear"]);
  const interrupted = await first;
  await expect(progress(page)).toContainText("Waiting to upload");
  expect(calls).toEqual(["front"]);
  await interrupted.abort("internetdisconnected");
  await expect(progress(page)).toContainText("1 of 2 queued");
  expect(calls).toEqual(["front", "rear", "confirm-rear"]);
  await page.route(storage + "front", (route) => {
    calls.push("retry");
    return reply(route, {});
  });
  await button(page, "Retry upload").click();
  await expect(progress(page)).toContainText("2 of 2 queued");
  expect(calls).toEqual(["front", "rear", "confirm-rear", "retry", "confirm-front"]);
});

test("only confirmation remains after the PUT deadline and it expires separately", async ({
  page,
}) => {
  const now = Date.now();
  await page.clock.install({ time: now });
  let puts = 0;
  let confirmations = 0;
  await page.route(north, (route) => accepted(route, [available("front", 30, 90)]));
  await page.route(storage + "front", (route) => {
    puts++;
    return route.abort();
  });
  await page.route(completion("front"), (route) => {
    confirmations++;
    return route.abort();
  });
  await submit(page, ["front"]);
  await expect(button(page, "Retry upload")).toBeVisible();
  await page.clock.fastForward(45000);
  await expect(button(page, "Retry upload")).toHaveCount(0);
  await button(page, "Check upload").click();
  await expect(button(page, "Retry confirmation")).toBeVisible();
  await page.clock.fastForward(60000);
  await expect(progress(page)).toContainText("window is closed");
  await expect(progress(page).getByRole("button")).toHaveCount(0);
  expect([puts, confirmations]).toEqual([1, 1]);
});

test("ambiguous receipt slugs never dispatch an upload, including after replay", async ({
  page,
}) => {
  let writes = 0;
  let submissions = 0;
  const off = { state: "temporarily_unavailable", upload: null } as const;
  await page.route(north, (route) => {
    submissions++;
    if (submissions === 1) {
      return accepted(route, [
        { slug: "a", ...off },
        { slug: "b", ...off },
      ]);
    }
    if (submissions === 2) {
      return reply(
        route,
        { ...receipt, reference: "another", photos: [available("a"), available("b")] },
        202,
      );
    }
    return accepted(route, [available("a"), available("a")]);
  });
  await page.route(storage + "*", (route) => {
    writes++;
    return route.abort();
  });
  await submit(page, ["a", "b"]);
  for (let index = 0; index < 2; index++) {
    await verify(page);
    await button(page, "Check photo instructions").click();
    await expect(progress(page).getByRole("alert")).toContainText("didn’t match");
    await expect(page.getByText(/Keep reference/)).toContainText(receipt.reference);
  }
  await submit(page, ["a", "b"]);
  await expect(page.getByText(/couldn’t match these photos/)).toBeVisible();
  expect(writes).toBe(0);
});

test("a changed privacy notice can disable photos without silently sending the old selection", async ({
  page,
}) => {
  let posts = 0;
  await page.route(north, (route) => {
    posts++;
    const body = route.request().postDataJSON();
    if (posts === 1) {
      expect(body.photos).toHaveLength(1);
      return reply(route, {}, 409);
    }
    expect(body.privacyVersion).toBe("updated");
    expect(body.photos).toBeUndefined();
    return accepted(route, []);
  });
  await submit(page, ["front"]);
  await page.route(north + "/form", (route) =>
    reply(route, {
      ...form("north"),
      privacyNotice: { url: sell + "/notice", version: "updated" },
    }),
  );
  await button(page, "Review updated form").click();
  await expect(page.getByText(/Your selection was cleared/)).toBeVisible();
  await expect(picker(page)).toHaveCount(0);
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await page.getByRole("checkbox").check();
  await verify(page);
  await send(page).click();
  await expect(page.getByText(/Keep reference/)).toBeVisible();
  expect(posts).toBe(2);
});

test("retrying one file resets the challenge for another and never reuploads a confirmed file", async ({
  page,
}) => {
  let posts = 0;
  let puts = 0;
  await page.route(north, (route) => {
    posts++;
    if (posts === 1) {
      return accepted(route, [
        available("first"),
        { slug: "second", state: "temporarily_unavailable", upload: null },
      ]);
    }
    expect(route.request().postDataJSON().turnstileToken === "fixture-3").toBe(true);
    return accepted(route, [
      available("first"),
      { slug: "second", state: "completion_accepted", upload: null },
    ]);
  });
  await page.route(storage + "first", (route) => {
    puts++;
    return puts === 1 ? route.abort() : reply(route, {});
  });
  await page.route(completion("first"), (route) => reply(route, { accepted: true }, 202));
  await submit(page, ["first", "second"]);
  await verify(page);
  const refresh = button(page, "Check photo instructions");
  await expect(refresh).toBeEnabled();
  await button(page, "Retry upload").click();
  await expect(progress(page)).toContainText("1 of 2 queued");
  await expect(refresh).toBeDisabled();
  await verify(page);
  await refresh.click();
  await expect(progress(page)).toContainText("2 of 2 queued");
  expect(puts).toBe(2);
});

test("a lost appraisal receipt retains its files and original key until explicit recovery", async ({
  page,
}) => {
  const keys: string[] = [];
  let puts = 0;
  await page.route(north, (route) => {
    const req = route.request();
    keys.push(req.headers()["idempotency-key"] ?? "");
    expect(req.postDataJSON().photos).toEqual([
      { filename: "front.png", byteSize: png.length, contentType: "image/png" },
    ]);
    return keys.length === 1 ? route.abort() : accepted(route, [available("front")]);
  });
  await page.route(storage + "front", (route) => {
    puts++;
    expect(route.request().postDataBuffer()).toEqual(png);
    return reply(route, {});
  });
  await page.route(completion("front"), (route) => reply(route, { accepted: true }, 202));
  await submit(page, ["front"]);
  await expect(page.getByText("We couldn't confirm the result")).toBeVisible();
  expect(puts).toBe(0);
  await verify(page);
  await button(page, "Retry same request").click();
  await expect(progress(page)).toContainText("1 of 1 queued");
  expect(keys[0]).toBeTruthy();
  expect(keys).toEqual([keys[0], keys[0]]);
  expect(puts).toBe(1);
});

test("changing dealerships clears the selected files before the next request", async ({ page }) => {
  const central = endpoint("central");
  await page.route(central + "/form", (route) => reply(route, form("central")));
  await page.route(central, (route) => {
    expect(route.request().postDataJSON().photos).toBeUndefined();
    return accepted(route, []);
  });
  await open(page);
  await picker(page).setInputFiles(photo("north-only"));
  await expect(page.getByText("north-only.png")).toBeVisible();
  await change(page).click();
  await choose(page, "Central").click();
  await fill(page);
  await expect(page.getByText("north-only.png")).toHaveCount(0);
  await send(page).click();
  await expect(page.getByText(/Keep reference/)).toContainText("Central");
});
