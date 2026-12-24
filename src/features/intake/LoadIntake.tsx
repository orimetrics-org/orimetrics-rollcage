import React from "react";

export interface LoadIntakeProps {
  organization: string;
  origin: string;
  slug: string;
  kind: "inquiry" | "appraisal";
  onLockChange?: (locked: boolean) => void;
}

const IntakePanel = React.lazy(() =>
  import("@features/intake/IntakePanel").catch(() => ({
    default: () => (
      <p role="alert">
        The form couldn’t load. Refresh the page or contact the dealership directly.
      </p>
    ),
  })),
);

const LoadIntake: React.FC<LoadIntakeProps> = (props) => {
  const { kind } = props;
  return (
    <React.Suspense fallback={<output>Opening {kind} form…</output>}>
      <IntakePanel {...props} />
    </React.Suspense>
  );
};
export default LoadIntake;
