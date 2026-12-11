import React from "react";

import type { HeadersFunction, MetaFunction } from "react-router";
import type { Route } from "./+types/root";

import { Link, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";

import { SITE } from "@app/config/site";
import { getEnvironment } from "@app/config/environment.server";
import { routeErrorContent } from "@app/routing/errors";
import { DOCUMENT_HEADERS } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";

import SiteLayout from "@app/layout/SiteLayout/SiteLayout";

import "@theme/global.css";

interface LayoutProps {
  children: React.ReactNode;
}

export const loader = () => {
  getEnvironment();

  return null;
};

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

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex, nofollow" />
        <Meta />
        <Links />
      </head>
      <body>
        <SiteLayout>{children}</SiteLayout>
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
    <section aria-labelledby="route-error-title">
      <h1 id="route-error-title">{content.title}</h1>
      <p>{content.description}</p>
      <Link to="/">Return home</Link>
    </section>
  );
};

export default App;
