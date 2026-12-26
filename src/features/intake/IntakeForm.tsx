import React from "react";

import type { Destination } from "@features/intake/eligibility";
import type { Attempt, Draft, Errors, Outcome } from "@features/intake/submission";
import { emptyDraft, failure, prepare } from "@features/intake/submission";
import { useCooldown } from "@features/intake/useCooldown";

import Turnstile from "@features/intake/Turnstile";
import RequestConfirmation from "@features/intake/RequestConfirmation";
import Button from "@shared/ui/Button/Button";
import Icon from "@shared/ui/Icon/Icon";
import PhotoProgress from "@features/intake/photos/PhotoProgress";
import IntakeFields from "@features/intake/IntakeFields";
import SubmissionFeedback from "@shared/ui/RequestBoundary/SubmissionFeedback";
import styles from "@features/intake/Intake.module.css";

interface IntakeFormProps {
  destination: Destination;
  onLockChange: ((locked: boolean) => void) | undefined;
  draft: Draft;
  setDraft: (value: Draft) => void;
  onRefresh: () => void;
}

const IntakeForm: React.FC<IntakeFormProps> = ({
  destination,
  onLockChange,
  draft,
  setDraft,
  onRefresh,
}) => {
  const { kind, form } = destination;
  const appraisal = kind === "appraisal";
  const [errors, setErrors] = React.useState<Errors>({});
  const [token, setToken] = React.useState("");
  const [result, setResult] = React.useState<Outcome>({ status: "idle" });
  const [waiting, wait] = useCooldown();
  const sending = React.useRef(false);
  const formRef = React.useRef<HTMLFormElement>(null);
  const feedback = React.useRef<HTMLDivElement>(null);
  const pending = result.status === "pending";
  const recovering = result.status === "unknown";
  const reviewPhotos = result.status === "error" && result.action === "editPhotos";
  const editable =
    result.status === "idle" ||
    reviewPhotos ||
    (result.status === "error" && result.action === "edit");
  const canVerify = editable || (recovering && !result.blocked);

  React.useEffect(() => {
    // A slow form response must not take focus away from the gallery or contact links.
    const active = document.activeElement;
    if (!appraisal && active && !active.contains(formRef.current)) {
      return;
    }
    const target =
      formRef.current?.querySelector<HTMLElement>("#appraisal-photo-update") ??
      formRef.current?.querySelector<HTMLElement>("h2, h3");
    target?.focus({ preventScroll: !appraisal });
  }, [appraisal]);

  React.useEffect(() => {
    if (Object.keys(errors).length) {
      formRef.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"], [data-over-limit]')
        ?.focus();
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
    onLockChange?.(true);
    setResult({ status: "pending" });
    setToken("");
    try {
      const acceptance = await attempt.send(token);
      setDraft(emptyDraft);
      setResult({ status: "accepted", ...acceptance });
    } catch (error) {
      wait(error);
      const next = failure(error, attempt, recovering);
      onLockChange?.(next.status === "unknown");
      setResult(next);
    } finally {
      sending.current = false;
    }
  };

  const submit: React.FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    if (!editable || waiting || (draft.consent && !token)) {
      return;
    }
    const prepared = prepare(draft, destination, token);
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
      aria-label={appraisal ? "Appraisal request" : "Vehicle inquiry"}
      className={styles.form}
      onSubmit={submit}
    >
      {!appraisal && result.status !== "accepted" && (
        <h2 className={styles.title} tabIndex={-1}>
          Ask about this vehicle
        </h2>
      )}
      {(editable || pending) && (
        <IntakeFields
          destination={destination}
          pending={pending}
          draft={draft}
          errors={errors}
          update={update}
        />
      )}
      <div ref={feedback} tabIndex={-1} className={styles.feedback}>
        {result.status === "accepted" ? (
          <RequestConfirmation reference={result.reference} message={result.message} />
        ) : (
          <SubmissionFeedback
            state={result}
            recoveryPrompt={verification}
            {...(recovering && !result.blocked && token && !waiting
              ? { onRecover: () => void send(result.attempt) }
              : {})}
          />
        )}
        {reviewPhotos && (
          <div className={styles.photoRefresh}>
            <Button disabled={waiting} variant="secondary" onClick={onRefresh}>
              <Icon name="camera" size={20} /> Refresh photo limits
            </Button>
          </div>
        )}
      </div>
      {result.status === "accepted" && result.photos && <PhotoProgress session={result.photos} />}
      {waiting && <output>Please wait before trying again.</output>}
      {!recovering && verification}
      {editable && (
        <div className={styles.send}>
          {destination.kind === "appraisal" ? (
            <div>
              <p>
                Send to <strong>{destination.form.dealership.name}</strong>
              </p>
              <p className={styles.hint}>An appraisal request does not guarantee an offer.</p>
            </div>
          ) : (
            <p className={styles.hint}>An inquiry does not reserve the vehicle.</p>
          )}
          <Button type="submit" disabled={waiting || (draft.consent && !token)}>
            {appraisal ? "Request appraisal" : "Send inquiry"} <Icon name="arrow" size={18} />
          </Button>
        </div>
      )}
      {result.status === "error" && result.action === "refresh" && (
        <Button disabled={waiting} onClick={onRefresh}>
          Review updated form
        </Button>
      )}
    </form>
  );
};

export default IntakeForm;
