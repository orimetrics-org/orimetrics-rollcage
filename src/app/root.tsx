import React from "react";

import type { HeadersFunction, MetaFunction } from "react-router";
import type { Route } from "./+types/root";

import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useMatches,
  useRouteError,
} from "react-router";

import { SITE } from "@app/config/site";
import { routeErrorContent } from "@app/routing/errors";
import { DOCUMENT_HEADERS } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";

import SiteLayout from "@app/layout/SiteLayout/SiteLayout";
import { AppraisalBrand } from "@app/layout/AppraisalBrand";
import { brandStyles, type SiteBrand } from "@theme/branding";
import Button from "@shared/ui/Button/Button";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import Page from "@shared/ui/Page/Page";
import errorStyles from "@app/routing/error.module.css";

import "@theme/global.css";

interface LayoutProps {
  children: React.ReactNode;
}

interface BrandSource {
  brand?: SiteBrand | null;
  locations?: { slug: string; brand: SiteBrand }[];
}

export const headers: HeadersFunction = () => DOCUMENT_HEADERS;

export const meta: MetaFunction = ({ error }) => {
  if (error) {
    const content = routeErrorContent(error);

    return pageMetadata(content.title, content.description);
  }

  return pageMetadata(SITE.name, SITE.description);
};

export const Layout: React.FC<LayoutProps> = (props) => {
  const { children } = props;
  const route = useMatches().at(-1);
  const error = useRouteError();
  const source = (isRouteErrorResponse(error) ? error.data : route?.loaderData) as
    | BrandSource
    | undefined;
  const [appraisal, setAppraisal] = React.useState<string | null>(null);
  const selected =
    route?.id === "routes/sell" && appraisal
      ? source?.locations?.find((location) => location.slug === appraisal)?.brand
      : undefined;
  const brand = selected ?? source?.brand ?? null;
  const colors = SITE.usePublicColors ? brandStyles(brand) : undefined;

  return (
    <html
      lang="en"
      data-branded={colors ? true : undefined}
      style={colors as React.CSSProperties | undefined}
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link
          rel="icon"
          href={SITE.faviconSrc ?? SITE.logoSrc ?? brand?.logo ?? "/favicon.svg"}
          referrerPolicy="no-referrer"
        />
        {colors && <meta name="theme-color" content={colors["--color-inverse"]} />}
        <Meta />
        <Links />
      </head>
      <body>
        <AppraisalBrand value={setAppraisal}>
          <SiteLayout brand={brand}>{children}</SiteLayout>
        </AppraisalBrand>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
};

const App = (): React.JSX.Element => <Outlet />;

export const ErrorBoundary: React.FC<Route.ErrorBoundaryProps> = (props) => {
  const { error } = props;
  const content = routeErrorContent(error);

  return (
    <Page title={content.title} description={content.description}>
      <div className={errorStyles.actions}>
        {content.canRetry && <Button onClick={() => window.location.reload()}>Try again</Button>}
        <ButtonLink to="/" variant="secondary">
          Return home
        </ButtonLink>
      </div>
    </Page>
  );
};

export default App;
