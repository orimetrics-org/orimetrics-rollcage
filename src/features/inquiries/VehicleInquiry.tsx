import React from "react";

import { useHydrated } from "@shared/hooks/useHydrated";

import Button from "@shared/ui/Button/Button";

export interface VehicleInquiryProps {
  organization: string;
  listing: string;
  origin: string;
}

const InquiryPanel = React.lazy(() =>
  import("@features/inquiries/InquiryPanel").catch(() => ({
    default: () => (
      <p role="alert">
        The form couldn’t load. Refresh the page or contact the dealership directly.
      </p>
    ),
  })),
);

const VehicleInquiry: React.FC<VehicleInquiryProps> = ({ organization, listing, origin }) => {
  const hydrated = useHydrated();
  const [open, setOpen] = React.useState(false);
  if (!hydrated || window.location.origin !== origin) {
    return null;
  }
  if (!open) {
    return <Button onClick={() => setOpen(true)}>Ask about this vehicle</Button>;
  }
  return (
    <React.Suspense fallback={<output>Opening inquiry form…</output>}>
      <InquiryPanel organization={organization} listing={listing} origin={origin} />
    </React.Suspense>
  );
};

export default VehicleInquiry;
