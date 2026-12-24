import React from "react";

import { useHydrated } from "@shared/hooks/useHydrated";

import LoadIntake from "@features/intake/LoadIntake";
import Button from "@shared/ui/Button/Button";

interface VehicleInquiryProps {
  organization: string;
  listing: string;
  origin: string;
}

const VehicleInquiry: React.FC<VehicleInquiryProps> = ({ organization, listing, origin }) => {
  const hydrated = useHydrated();
  const [open, setOpen] = React.useState(false);
  if (!hydrated || window.location.origin !== origin) {
    return null;
  }
  if (!open) {
    return <Button onClick={() => setOpen(true)}>Ask about this vehicle</Button>;
  }
  return <LoadIntake kind="inquiry" organization={organization} slug={listing} origin={origin} />;
};

export default VehicleInquiry;
