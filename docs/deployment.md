# Deploy your copy

Choose a host that runs a Node 24 web service. A static file host alone cannot run the inventory loaders. Use an isolated preview first. No SDK build or separate account key is required.

**Current readiness** — Preview and customize your catalog. Leave forms and indexing off until Orimetrics confirms the [hosted checks](implementation.md#fresh-template-rehearsal). Protect private previews with host access controls. Search settings do not restrict access.

## Prepare Orimetrics

1. As an administrator, select the right organization. Under **Settings → Public presence**, check **Company defaults** and any dealership overrides your plan supports. Publish only business details. A cleared override inherits the company value. Check the actual listing and location on the website.
2. Publish an approved listing. Open **Settings → Business → Public website → Copy slug**. For `/o/example-motors/`, use only `example-motors`. This is all you need for read-only inventory.
3. Before taking requests, open **Settings → Customer requests**. Under **Vehicle inquiries** and **Appraisal submissions**, supply each chosen form’s approved public HTTPS privacy notice and version. Change its version whenever the link or text changes. Turn on **Accept public appraisals** only if eligible and ready. Keep the notice and version when switching it off. Save and recheck both sections. One can succeed while the other fails. These settings affect the whole company.

## Create your website repository

1. Open [Orimetrics Rollcage](https://github.com/orimetrics-org/orimetrics-rollcage).
2. Choose **Use this template**, then **Create a new repository**. Name the copy for your business.
3. Clone your copy or open it in your coding assistant. Follow the [README](../README.md) to preview it.
4. Change your name, home copy, and theme using the [customization guide](customization.md).
5. Run the project checks and save the change in a Git commit.

Keep the [MIT notice](../LICENSE) and asset licenses in your copy.

## Import into Vercel

1. Sign in to Vercel and choose **Add New → Project**. Connect GitHub and select your copied repository.
2. Use the repository root as the root directory. Use the **React Router** framework preset.
3. Keep the install and build commands from `vercel.json`. Leave the output-directory override off.
4. Use Node.js **24.x**, matching `package.json`, `.node-version`, and local verification.
5. Set only `ORIMETRICS_ORGANIZATION_SLUG` for inventory, or leave it unset for a design preview. Choose **Deploy**.
6. Open the deployment URL and run the checks below. Connect your HTTPS domain for verification before opting in to launch features.

The included preset builds the server-rendered application for Vercel when `VERCEL` is set by the
platform. Keep system environment variables available to the build. See
[Vercel's React Router guide](https://vercel.com/docs/frameworks/frontend/react-router).

`vercel.json` explicitly runs Bun 1.4.4 for installation and build commands, since lockfile detection
alone uses the platform's Bun release. `HUSKY=0` skips Git-hook installation in the deployment container;
run the full local checks before pushing. See [Bun version selection](https://vercel.com/docs/package-managers).

The Node engine is limited to 24.x because an open-ended version range can select a newer platform
default. See [Vercel's Node version rules](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).

## Application settings

Set these under your project's environment variables. For local work, copy `.env.example` to `.env`.
Restart local development or redeploy after changing settings.

| Setting                         | Current behavior                                                                                                                                                                    |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL`                      | Optional HTTPS origin, such as `https://cars.example.com`. No path, query, credentials, or custom port. Required for search indexing and visitor forms.                             |
| `ORIMETRICS_INDEXING_ENABLED`   | Only `true` requests search visibility on the verified production host.                                                                                                             |
| `ORIMETRICS_HTTPS_PROXY`        | Keep off unless the private Node service meets the [proxy requirements](#other-node-hosts).                                                                                         |
| `ORIMETRICS_ORGANIZATION_SLUG`  | Required for live inventory. Enter the public organization slug alone. Enables matching `/o/:organizationSlug/vehicles/:listingSlug` links to redirect to `/vehicles/:listingSlug`. |
| `ORIMETRICS_INQUIRIES_ENABLED`  | Leave unset or `false` on previews. Only the exact value `true` opts in to inquiries.                                                                                               |
| `ORIMETRICS_APPRAISALS_ENABLED` | Only `true` enables appraisal requests. Each dealership form controls photo availability. Keep this off on previews. It is independent of inquiries.                                |

These settings cannot register a domain. Keep [preview environments](https://vercel.com/docs/deployments/environments)
separate and keep ERP passwords and API keys out of the website.

## Operator checklist

- **Owner and host** supply the canonical slug, exact HTTPS address, proof of domain control, valid certificate and a published listing link. Confirm the intended dealership, plan and approved notices. Never share account credentials.
- **Orimetrics** verifies ownership and registers that exact origin for the company. Check the public profile reports `registered`, generate a fresh QR code if supported and scan it on a phone. Confirm the right listing and a 404 for another organization. Stop printing if a fallback address or wrong vehicle appears.
- **Orimetrics** verifies [public API access](sdk-integration.md#before-enabling-visitor-submissions) without cookies. Deny private routes and other organizations. Keep the domain off the staff app allowlist. Match the Turnstile hostname and each form action in the widget and API. For photos, check signed uploads to private R2 and confirm the image worker processes them.
- **Before release**, rehearse on an approved, access-controlled HTTPS site with isolated services and synthetic data. Verify one inquiry and one appraisal at the intended location in Orimetrics, including retry after a lost receipt. Also check no-photo delivery, partial upload recovery, QR links, search and rollback on phone and desktop. Keep test pages inaccessible to crawlers.
- **To retire access**, the owner pauses all three switches and takes the deployment offline. Orimetrics clears the registered origin against the current revision, verifies fallback links and loss of browser access, and removes that site’s Turnstile and R2 permissions. Allow for in-flight requests and unexpired signed links. Recheck printed codes.

## Launch in search

1. **Preview the inventory and locations.** Set only `ORIMETRICS_ORGANIZATION_SLUG`. Check the published vehicles, public business name, images and QR destination. Visit `/dealerships` and open each location to verify contacts, directions, social links and inventory. Replace the starter copy and photography. Keep previews behind your host’s access controls if they must be private.
2. **Confirm your address.** Connect your domain over HTTPS. Ask Orimetrics to verify ownership and register the exact address for this organization. The domain with and without `www` are different addresses. A fallback address does not qualify.
3. **Choose production.** In your host’s production settings, enter these two values using your own address. Keep the organization slug. Redeploy. No source edits are needed.

   ```dotenv
   SITE_URL=https://cars.example.com
   ORIMETRICS_INDEXING_ENABLED=true
   ```

4. **Check the result.** On the exact address, open `/robots.txt`. Look for `Allow: /` and a link to your own `/sitemap.xml`. Open the sitemap and a listed vehicle. Check the initial page source for the correct business, description, one canonical URL and `index, follow`. Check the home, inventory and sell pages too. A preview hostname must still show `Disallow: /` and have no sitemap.
5. **If it stays in preview**, confirm the slug, HTTPS host, registration and exact lower-case `true`. Check that the host runs the production build, passes the right request address, and can reach Orimetrics. If the registration check fails, working inventory can still display while search and forms stay off. A temporary failure fetching the sitemap can return 503. Retry after the API recovers.

Available and reserved public vehicles are eligible. Sold pages stay readable for existing links, with no inquiry button or indexing. Withdrawn vehicles leave the sitemap on the next successful scan. Filters, extra pages of results, QR redirects, errors and unpublished vehicles are excluded. The sitemap includes the dealership directory and links to active dealerships and public vehicles from every page.

**Return to preview** by setting `ORIMETRICS_INDEXING_ENABLED=false` and redeploying. Expect `noindex, nofollow` on pages, a blocked robots file and 404 for the sitemap. This cannot immediately remove old search results. Crawlers blocked by robots.txt can miss a changed directive. Follow [Google’s removal guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing) for previously indexed pages.

**Pause intake separately.** Set either or both form switches to `false` and redeploy. Changing search visibility alone leaves forms unchanged. To retire a domain, pause all three switches, ask Orimetrics to revoke its registration and provider permissions, and arrange redirects for printed links. Reverify the new address, update `SITE_URL` and repeat the checks before opting back in.

## Vehicle inquiries

Inventory, phone and email links work without the form. Keep inquiries off until Orimetrics confirms the public API and verification setup for your domain.

1. In Orimetrics, check the dealership’s public contact details and configure its inquiry privacy notice with a public HTTPS link and current version. Confirm your plan supports inquiries.
2. Have Orimetrics verify and register the exact HTTPS website address. Ask the operator to confirm public-only API access and the Turnstile hostname and action. A default website address or a QR redirect alone is insufficient. Never put a Turnstile secret or ERP credentials in your website.
3. On an approved deployment, set `SITE_URL` to that origin and `ORIMETRICS_INQUIRIES_ENABLED` to `true`. Redeploy. Keep preview hosts separate. If your host enforces a content security policy, allow the [Turnstile widget](https://developers.cloudflare.com/turnstile/reference/content-security-policy/) and the public API connection.
4. Open an eligible available or reserved vehicle and choose **Ask about this vehicle**. Check the notice, verification and dealership contact links. Verify delivery with synthetic data in an isolated environment before accepting customer inquiries. A sold vehicle must never offer intake.
5. To pause the website form, set the flag to `false` and redeploy. This hides intake on fresh page loads. Ask the operator to revoke API access separately when retiring a domain.

If no button appears, confirm the exact site address, opt-in and listing eligibility. For an unavailable form check registration, the public API origin and the current privacy notice. If a visitor cannot confirm delivery, they should retry the same request on the open page or contact the dealership before starting over.

## Appraisal requests

With the public organization slug configured, open `/sell` to review the locations and contact links. These work without the form or JavaScript.

1. Confirm your plan allows appraisal requests. In Orimetrics, check each location’s availability, public contact details and current appraisal privacy notice. The notice needs a public HTTPS link and a version.
2. Ask Orimetrics to verify and register your exact HTTPS origin and confirm public API access from that origin and Turnstile support for the appraisal action. Keep the form off until hosted verification is complete.
3. Set `SITE_URL` to the approved origin and `ORIMETRICS_APPRAISALS_ENABLED=true` on that deployment. Redeploy. Visitors must choose a dealership even when there is only one. Changing locations clears the form.
4. In an isolated test environment, use synthetic details to check the receiving dealership, notice, verification and receipt. Try sending without photos first. The reference confirms receipt for follow-up with that dealership. It carries no valuation or offer.
5. To pause requests on new page loads, set the flag to `false` and redeploy. Ask Orimetrics to revoke API access separately when retiring the domain.

If delivery is uncertain, keep the page open and retry the same request there. Leaving the page ends recovery. If you cannot confirm receipt, contact the selected dealership before sending another request.

### Optional vehicle photos

The form shows a photo picker only when the selected dealership accepts uploads. The displayed limits come from Orimetrics. Visitors can remove photos before sending or continue without them. Avoid documents and unrelated personal details.

Before launch, have Orimetrics verify private photo storage, browser permissions and image processing for the registered site. Ask your host to allow local `blob:` image previews and connections to the approved storage origin if a content security policy is in use. Test with a synthetic image in an isolated environment. Never put storage credentials on your site.

After the request is received, keep the page open and save the reference. Each photo has its own status. When you see **Queued for processing**, the dealership still needs to confirm that the photo is usable. If a transfer is interrupted, use the retry or confirmation button for that photo. **Check photo instructions** can recover a temporarily unavailable upload within its original window. Closing or reloading the page ends recovery. If the window closes, contact the dealership with the reference instead of sending another appraisal.

## Check a deployment

- Open the home page, then navigate with the keyboard and a narrow screen.
- Open `/vehicles` directly and refresh. Confirm the right vehicles or an accurate empty list. For a coming-soon message, check the slug environment variable and restart. For a load failure check the slug, plan status and access to https://eng.orimetrics.com. Never add a private key to fix an error.
- Open an unknown address. It should show the site shell, a helpful message, and HTTP 404.
- Confirm `/dev/showroom`, `/dev/components`, `/dev/states`, and `/dev/error` return 404.
- On preview, confirm `/robots.txt` disallows crawling and page responses retain `X-Robots-Tag: noindex, nofollow`. On launch, check [search visibility](#launch-in-search).
- If the organization slug is configured, check a matching ERP vehicle link. It should redirect
  within this site; a different organization must return 404.

Verify the Node app and browser suite with `bun run check:ci`, then run `VERCEL=1 bun run build` locally. Those checks
do not prove a live Vercel deployment, custom domain, CORS, Turnstile, or SDK flow works. Verify those
against the chosen environment before customer release. No live deployment was created in this run.

## Other Node hosts

The ordinary build runs on a Node server:

```sh
bun install --frozen-lockfile
bun run build
bun run start
```

Use Node 24, retain the built server/client files and production dependencies, and let the host set
`PORT`. This is a server-rendered application; uploading only `build/client` to static hosting is
insufficient. The Vercel output is separate and platform-specific. Other managed-host adapters have
not been verified. See [React Router deployment options](https://reactrouter.com/start/framework/deploying).

Run with `NODE_ENV=production`. Leave `ORIMETRICS_HTTPS_PROXY` off for adapters that supply HTTPS request URLs directly. The included Node server listens over HTTP. If a proxy terminates TLS, enable `ORIMETRICS_HTTPS_PROXY=true` only when the Node port is private, the trusted proxy validates and preserves the external `Host` and overwrites `X-Forwarded-Proto` with the actual scheme. Never trust a forwarded hostname or expose this proxy mode to direct client requests. If unsure, keep this off and ask your host to confirm the setup. Keep page and crawler responses uncached.

## Fix or roll back

- **Wrong contacts or missing form** — Check the company defaults, dealership overrides, plan, privacy notice and exact registered address. Verify the appropriate switch and redeploy. For appraisals, check company acceptance and select a location.
- **Turnstile fails** — Allow JavaScript and the verification widget. Ask the operator to check the hostname and form action. Never bypass the challenge.
- **Photo interrupted** — Keep the receipt and [recover the affected photo](#optional-vehicle-photos) without resubmitting the appraisal.
- **QR or search mismatch** — Compare the slug and address against the [registration](#operator-checklist). Recheck [robots and sitemap](#launch-in-search) after redeploying.

Read the first failing build or local check message. Restore the locked dependency installation and required
Node/Bun versions before changing application code. Keep checks enabled. For a published regression,
revert the relevant commit, rerun the checks, and push the revert. Confirm the replacement deployment
serves the corrected commit.
