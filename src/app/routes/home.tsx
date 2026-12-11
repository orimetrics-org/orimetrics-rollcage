import React from "react";

import type { MetaFunction } from "react-router";

import { Link } from "react-router";

import { SITE } from "@app/config/site";
import { pageMetadata } from "@app/routing/metadata";

export const meta: MetaFunction = () => pageMetadata(SITE.name, SITE.description);

const HomeRoute = (): React.JSX.Element => (
  <section aria-labelledby="home-title">
    <h1 id="home-title">{SITE.home.title}</h1>
    <p>{SITE.home.description}</p>
    <Link to="/vehicles">Explore vehicles</Link>
  </section>
);

export default HomeRoute;
