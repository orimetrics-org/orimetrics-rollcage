import { isRouteErrorResponse } from "react-router";

export const routeErrorContent = (error: unknown) => {
  if (isRouteErrorResponse(error) && error.status === 404) {
    return {
      title: "Page not found",
      description: "This page may have moved or is no longer available.",
    };
  }

  return {
    title: "We couldn't load this page",
    description: "Please try again in a moment. You can also return to the home page.",
  };
};
