import React from "react";

import type { EnabledInquiryForm, InquiriesApi } from "@orimetrics/sdk";
import type { Attempt, Draft, Errors, Outcome } from "@features/inquiries/submission";
import { emptyDraft, failure, prepare } from "@features/inquiries/submission";
import { useCooldown } from "@features/inquiries/useCooldown";

import Turnstile from "@features/inquiries/Turnstile";
import Button from "@shared/ui/Button/Button";
import InquiryFields from "@features/inquiries/InquiryFields";
import SubmissionFeedback from "@shared/ui/RequestBoundary/SubmissionFeedback";
import styles from "@features/inquiries/Inquiry.module.css";

interface InquiryFormProps {
  api: InquiriesApi;
  form: EnabledInquiryForm;
  listing: string;
  draft: Draft;
  setDraft: (value: Draft) => void;
  onRefresh: () => void;
}

const InquiryForm: React.FC<InquiryFormProps> = ({
  api,
  form,
  listing,
  draft,
  setDraft,
  onRefresh,
}) => {
  const [errors, setErrors] = React.useState<Errors>({});
  const [token, setToken] = React.useState("");
  const [result, setResult] = React.useState<Outcome>({ status: "idle" });
  const [waiting, wait] = useCooldown();
  const sending = React.useRef(false);
  const formRef = React.useRef<HTMLFormElement>(null);
  const feedback = React.useRef<HTMLDivElement>(null);
  const pending = result.status === "pending";
  const recovering = result.status === "unknown";
  const editable =
    result.status === "idle" || (result.status === "error" && result.action === "edit");
  const canVerify = editable || (recovering && !result.blocked);

  React.useEffect(() => {
    formRef.current?.querySelector("h3")?.focus();
  }, []);

  React.useEffect(() => {
    if (Object.keys(errors).length) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [errors]);
  React.useEffect(() => {
    if (result.status !== "idle") {
      feedback.current?.focus();
    }
  }, [result]);

  const update = <K extends keyof Draft>(field: K, value: Draft[K]) => {
    setDraft({ ...draft, [field]: value });
    setErrors({});
    if (field === "consent") {
      setToken("");
    }
  };

  const send = async (attempt: Attempt) => {
    if (sending.current || waiting || !token) {
      return;
    }
    sending.current = true;
    setResult({ status: "pending" });
    setToken("");
    try {
      await api.submit(
        listing,
        { ...attempt.payload, turnstileToken: token },
        { idempotencyKey: attempt.key },
      );
      setDraft(emptyDraft);
      setResult({
        status: "accepted",
        message: "The dealership received your inquiry. This does not reserve the vehicle.",
      });
    } catch (error) {
      wait(error);
      setResult(failure(error, attempt, recovering));
    } finally {
      sending.current = false;
    }
  };

  const submit: React.FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    if (!editable || waiting || (draft.consent && !token)) {
      return;
    }
    const prepared = prepare(draft, form, token);
    if ("errors" in prepared) {
      setErrors(prepared.errors);
      return;
    }
    void send(prepared.attempt);
  };

  const verification = canVerify && draft.consent && !waiting && (
    <>
      {!token && <output className={styles.hint}>Complete verification to continue.</output>}
      <Turnstile config={form.turnstile} onToken={setToken} />
    </>
  );

  return (
    <form
      ref={formRef}
      method="post"
      aria-label="Vehicle inquiry"
      className={styles.form}
      onSubmit={submit}
    >
      <h3 tabIndex={-1}>Ask about this vehicle</h3>
      {(editable || pending) && (
        <InquiryFields
          pending={pending}
          draft={draft}
          form={form}
          errors={errors}
          update={update}
        />
      )}
      <div ref={feedback} tabIndex={-1}>
        <SubmissionFeedback
          state={result}
          recoveryPrompt={verification}
          {...(recovering && !result.blocked && token && !waiting
            ? { onRecover: () => void send(result.attempt) }
            : {})}
        />
      </div>
      {waiting && <output>Please wait before trying again.</output>}
      {!recovering && verification}
      {editable && (
        <Button type="submit" disabled={waiting || (draft.consent && !token)}>
          Send inquiry
        </Button>
      )}
      {result.status === "error" && result.action === "refresh" && (
        <Button disabled={waiting} onClick={onRefresh}>
          Review updated form
        </Button>
      )}
    </form>
  );
};

export default InquiryForm;
