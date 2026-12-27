import React from "react";

import type { Route } from "./+types/sell";

import { readLocations } from "@app/config/dealerships.server";
import { routeHeaders } from "@app/routing/headers";
import { pageMetadata } from "@app/routing/metadata";
import { AppraisalLocations } from "@features/intake/index.intake";

import { SITE } from "@app/config/site";
import { AppraisalBrand } from "@app/layout/AppraisalBrand";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import RetryLink from "@shared/ui/Button/RetryLink";
import Icon from "@shared/ui/Icon/Icon";
import styles from "@app/routes/sell.module.css";

export const loader = (args: Route.LoaderArgs) => readLocations(args);
export const headers = routeHeaders;
export const meta: Route.MetaFunction = ({ loaderData }) =>
  loaderData?.state === "ready"
    ? pageMetadata(
        "Sell your car",
        `Contact ${loaderData.page.name} about a vehicle appraisal.`,
        loaderData.page,
        { src: SITE.sell.image, alt: SITE.sell.title },
      )
    : pageMetadata("Sell your car", "Choose a dealership to review your vehicle.");

const SellRoute: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const onSelectionChange = React.useContext(AppraisalBrand);
  const { sell } = SITE;
  const ready = loaderData.state === "ready";
  let description = sell.description;
  if (loaderData.state === "setup") {
    description = "Online appraisal requests are coming soon.";
  } else if (!ready) {
    description = "We couldn’t load the dealerships.";
  }
  return (
    <>
      <div className={styles.banner} data-unavailable={!ready}>
        <img alt="" src={sell.image} fetchPriority="high" />
        <div className={styles.intro}>
          <h1>{sell.title}</h1>
          <p>{description}</p>
          {!ready && (
            <div className={styles.actions}>
              {loaderData.state === "failed" && (
                <RetryLink retryAfterSeconds={loaderData.retryAfterSeconds} />
              )}
              <ButtonLink to="/">
                Return home <Icon name="arrow" size={18} />
              </ButtonLink>
            </div>
          )}
        </div>
      </div>
      {ready && (
        <AppraisalLocations
          key={JSON.stringify([loaderData.company.slug, loaderData.origin, loaderData.offset])}
          company={loaderData.company}
          onSelectionChange={onSelectionChange}
          contact={loaderData.contact}
          locations={loaderData.locations}
          origin={loaderData.origin}
          previous={loaderData.previous}
          next={loaderData.next}
          offset={loaderData.offset}
          total={loaderData.total}
        />
      )}
    </>
  );
};
export default SellRoute;
