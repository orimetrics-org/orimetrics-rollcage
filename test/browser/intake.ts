import type { Page, Route } from "@playwright/test";
export const site = "https://dealer.example";
export const api = "https://eng.orimetrics.com/public/o/example-motors";
export const vehiclePhoto = (file: string) => ({
  path: "src/app/development/images/" + file + ".webp",
  contentType: "image/webp",
});
export const widget = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
export const reply = (route: Route, json: unknown, status = 200) =>
  route.fulfill({
    json,
    status,
    headers: {
      "Access-Control-Allow-Origin": site,
      "Access-Control-Expose-Headers": "Retry-After",
      ...(status === 429 ? { "Retry-After": "2" } : {}),
    },
  });

// A synthetic HTTPS dealership serves the real local build. No request reaches a provider.
export const installSite = async (page: Page, action: string) => {
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === "http://127.0.0.1:4174") {
      return route.continue();
    }
    if (url.origin === site) {
      const response = await page.request.get("http://127.0.0.1:4174" + url.pathname + url.search, {
        maxRedirects: 0,
        headers: { host: url.host, "x-forwarded-proto": "https" },
      });
      return route.fulfill({ response });
    }
    if (url.href === widget) {
      return route.fulfill({
        contentType: "application/javascript",
        body: `
        let sequence = 0;
        window.turnstile = {
          render(root, options) {
            if(options.sitekey !== "fixture-key" || options.action !== "${action}") throw Error();
            const id = 'fixture-' + ++sequence;
            for(const [label,callback] of [['Verify', 'callback'],['Expire','expired-callback'],['Fail','error-callback']]){
              const button = document.createElement('button');
              button.type='button';
              button.textContent=label;
              button.onclick=()=>options[callback](id);
              root.append(button);
            }
            return id;
          },
          remove(id){document.body.dataset.removed=id;}
        };
      `,
      });
    }
    return route.abort();
  });
};
