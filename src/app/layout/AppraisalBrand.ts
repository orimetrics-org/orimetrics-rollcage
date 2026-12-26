import React from "react";

export const AppraisalBrand = React.createContext<((slug: string | null) => void) | null>(null);
