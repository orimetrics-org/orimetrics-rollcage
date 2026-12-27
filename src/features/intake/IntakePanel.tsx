import React from "react";

import type { LoadIntakeProps } from "@features/intake/LoadIntake";
import type { Destination } from "@features/intake/eligibility";
import { OrimetricsError } from "@orimetrics/sdk";
import { loadIntake } from "@features/intake/eligibility";
import { refreshSelection } from "@features/intake/photos/selection";
import { emptyDraft } from "@features/intake/submission";
import { useCooldown } from "@features/intake/useCooldown";

import IntakeForm from "@features/intake/IntakeForm";
import RequestBoundary from "@shared/ui/RequestBoundary/RequestBoundary";

type Intake =
  | { status: "loading" | "empty" }
  | { status: "error"; message: string }
  | { status: "ready"; destination: Destination };

const IntakePanel: React.FC<LoadIntakeProps> = ({
  organization,
  origin,
  kind,
  slug,
  onLockChange,
}) => {
  const [intake, setIntake] = React.useState<Intake>({ status: "loading" });
  const [draft, setDraft] = React.useState(emptyDraft);
  const refresh = () => setIntake({ status: "loading" });
  const [waiting, wait] = useCooldown();

  React.useEffect(() => {
    if (intake.status !== "loading") {
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    void loadIntake({ organization, kind, slug, origin }, signal)
      .then((result) => {
        if (signal.aborted) {
          return;
        }
        if (!result) {
          setIntake({ status: "empty" });
          return;
        }
        const { maxPhones, maxEmails, messageMaxCharacters } = result.form.limits;
        // Keep editable fields across a notice change, never old consent or hidden contacts.
        setDraft((previous) => ({
          ...previous,
          consent: false,
          photos:
            result.kind === "appraisal"
              ? refreshSelection(previous.photos, result.form.photos)
              : emptyDraft.photos,
          email: maxEmails ? previous.email : "",
          emailLabel: maxEmails ? previous.emailLabel : "",
          phone: maxPhones ? previous.phone : "",
          phoneLabel: maxPhones ? previous.phoneLabel : "",
          country: maxPhones ? previous.country : "",
          message: messageMaxCharacters ? previous.message : "",
          preferred:
            (previous.preferred === "email" && maxEmails) ||
            (["phone", "whatsapp"].includes(previous.preferred) && maxPhones)
              ? previous.preferred
              : "",
        }));
        setIntake({ status: "ready", destination: result });
      })
      .catch((error: unknown) => {
        if (signal.aborted) {
          return;
        }
        if (
          error instanceof OrimetricsError &&
          (error.status === 404 || error.status === 403 || error.status === 402)
        ) {
          setIntake({ status: "empty" });
          return;
        }
        wait(error);
        setIntake({
          status: "error",
          message: `We couldn't open the ${kind} form. Please try again later.`,
        });
      });
    return () => controller.abort();
  }, [organization, kind, slug, origin, intake.status, wait]);

  return (
    <RequestBoundary
      state={intake.status === "error" ? { ...intake, retryDisabled: waiting } : intake}
      loadingLabel={`Opening ${kind} form…`}
      emptyTitle={
        kind === "appraisal"
          ? "Appraisals are unavailable at this location"
          : "Online inquiries are unavailable"
      }
      emptyDescription="Please contact the dealership directly."
      onRetry={refresh}
    >
      {intake.status === "ready" && (
        <IntakeForm
          destination={intake.destination}
          onLockChange={onLockChange}
          draft={draft}
          setDraft={setDraft}
          onRefresh={refresh}
        />
      )}
    </RequestBoundary>
  );
};

export default IntakePanel;
