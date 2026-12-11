import React from "react";

export const loader = (): never => {
  throw new Error("Preview-only internal diagnostic: this must not be used as visitor copy.");
};

const ErrorPreview = (): React.JSX.Element | null => null;

export default ErrorPreview;
