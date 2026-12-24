import React from "react";

import type { EnabledInquiryForm, InquiriesApi } from "@orimetrics/sdk";
import { createHostedClient, OrimetricsError } from "@orimetrics/sdk";
import type { VehicleInquiryProps } from "@features/inquiries/VehicleInquiry";
import { emptyDraft } from "@features/inquiries/submission";
import { useCooldown } from "@features/inquiries/useCooldown";

import InquiryForm from "@features/inquiries/InquiryForm";
import RequestBoundary from "@shared/ui/RequestBoundary/RequestBoundary";

type Intake =
  | { status: "loading" | "empty" }
  | { status: "error"; message: string }
  | { status: "ready"; form: EnabledInquiryForm; api: InquiriesApi };

const loadIntake = async (
  { organization, listing, origin }: VehicleInquiryProps,
  signal: AbortSignal,
): Promise<Intake> => {
  const client = createHostedClient(organization);
  const { company, website } = await client.organization.getProfile({ limit: 1, signal });
  if (
    company.slug !== organization ||
    website.source !== "registered" ||
    website.origin !== origin
  ) {
    return { status: "empty" };
  }
  const form = await client.inquiries.getForm(listing, { signal });
  if (!form.enabled || !(form.limits.maxEmails || form.limits.maxPhones)) {
    return { status: "empty" };
  }
  const notice = new URL(form.privacyNotice.url);
  if (notice.protocol !== "https:" || notice.username || notice.password) {
    return { status: "empty" };
  }
  return { status: "ready", form, api: client.inquiries };
};

const InquiryPanel: React.FC<VehicleInquiryProps> = ({ organization, listing, origin }) => {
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
    void loadIntake({ organization, listing, origin }, signal)
      .then((result) => {
        if (signal.aborted) {
          return;
        }
        if (result.status === "ready") {
          const { maxPhones, maxEmails, messageMaxCharacters } = result.form.limits;
          // Keep editable fields across a notice change, never old consent or hidden contacts.
          setDraft((previous) => ({
            ...previous,
            consent: false,
            email: maxEmails ? previous.email : "",
            phone: maxPhones ? previous.phone : "",
            country: maxPhones ? previous.country : "",
            message: messageMaxCharacters ? previous.message : "",
            preferred: "",
          }));
        }
        setIntake(result);
      })
      .catch((error: unknown) => {
        if (signal.aborted) {
          return;
        }
        if (error instanceof OrimetricsError && error.status === 404) {
          setIntake({ status: "empty" });
          return;
        }
        wait(error);
        setIntake({
          status: "error",
          message: "We couldn't open the inquiry form. Please try again later.",
        });
      });
    return () => controller.abort();
  }, [organization, listing, origin, intake.status, wait]);

  return (
    <RequestBoundary
      state={intake.status === "error" ? { ...intake, retryDisabled: waiting } : intake}
      loadingLabel="Opening inquiry form…"
      emptyTitle="Online inquiries are unavailable"
      emptyDescription="Please contact the dealership directly."
      onRetry={refresh}
    >
      {intake.status === "ready" && (
        <InquiryForm
          api={intake.api}
          form={intake.form}
          listing={listing}
          draft={draft}
          setDraft={setDraft}
          onRefresh={refresh}
        />
      )}
    </RequestBoundary>
  );
};

export default InquiryPanel;
