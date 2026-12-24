import type { AppraisalPhoto, AppraisalReceipt } from "@orimetrics/sdk";
import type { Destination } from "@features/intake/eligibility";
import type { SelectedPhoto } from "@features/intake/photos/selection";
import { OrimetricsError } from "@orimetrics/sdk";

export interface PhotoSession {
  files: SelectedPhoto[];
  destination: Extract<Destination, { kind: "appraisal" }>;
  receipt: AppraisalReceipt;
  replay: (token: string, signal: AbortSignal) => Promise<AppraisalReceipt>;
}

export const descriptions = {
  ready: "Waiting to upload.",
  confirm: "Waiting for confirmation.",
  unavailable: "Temporarily unavailable. Check again for upload instructions.",
  closed: "The upload window is closed. Contact the dealership about this photo.",
  invalid: "We couldn’t verify the upload instructions. Contact the dealership about this photo.",
  retry: "Upload failed. Check your connection and try again.",
  uncertain:
    "The upload may have arrived. Retry the same file. An existing upload cannot be overwritten.",
  check: "The photo may already be stored. Check the upload to confirm it was received.",
  retryConfirmation:
    "We couldn’t confirm receipt of this photo. Retry confirmation without uploading again.",
  queued: "Queued for processing.",
};

type Phase = keyof typeof descriptions;
export interface Slot {
  source: SelectedPhoto;
  photo: AppraisalPhoto;
  phase: Phase;
}

const validSegment = (value: string) => /^[a-z0-9_-]+$/iu.test(value);

const phaseFor = (session: PhotoSession, photo: AppraisalPhoto): Phase => {
  switch (photo.state) {
    case "completion_accepted":
      return "queued";
    case "upload_closed":
      return "closed";
    case "temporarily_unavailable":
      return "unavailable";
    case "upload_available": {
      const { destination, receipt } = session;
      const { upload } = photo;
      // Reject cross-branch instructions before sending bytes. The SDK checks again at completion.
      const path = [
        "public",
        "o",
        destination.form.company.slug,
        "d",
        destination.slug,
        "appraisal-requests",
        receipt.reference,
        "photos",
        photo.slug,
        "complete",
      ];
      if (
        upload.completePath !== "/" + path.map(encodeURIComponent).join("/") ||
        !/^[A-Za-z0-9._~+/-]+=*$/u.test(upload.completionToken) ||
        !Number.isFinite(Date.parse(upload.expiresAt)) ||
        !Number.isFinite(Date.parse(upload.completionExpiresAt))
      ) {
        return "invalid";
      }
      return "ready";
    }
  }
};

const matches = (session: PhotoSession, receipt: AppraisalReceipt) =>
  receipt.reference === session.receipt.reference &&
  validSegment(receipt.reference) &&
  receipt.photos.length === session.files.length &&
  receipt.photos.every(({ slug }) => validSegment(slug)) &&
  new Set(receipt.photos.map(({ slug }) => slug)).size === receipt.photos.length;

// Only the initial receipt defines positions. Never guess after an ambiguous response.
export const initialSlots = (session: PhotoSession): Slot[] => {
  if (!matches(session, session.receipt)) {
    return [];
  }
  return session.files.flatMap((source, index) => {
    const photo = session.receipt.photos[index];
    return photo ? [{ source, photo, phase: phaseFor(session, photo) }] : [];
  });
};

export const reconcile = (
  session: PhotoSession,
  slots: Slot[],
  receipt: AppraisalReceipt,
): Slot[] | null => {
  const bySlug = new Map(receipt.photos.map((photo) => [photo.slug, photo]));
  if (!matches(session, receipt) || slots.some(({ photo }) => !bySlug.has(photo.slug))) {
    return null;
  }
  return slots.map((slot) => {
    const photo = bySlug.get(slot.photo.slug);
    if (!photo || slot.phase === "queued") {
      return slot;
    }
    // A refresh for another file must not restart a PUT or replace a pending confirmation token.
    if (
      slot.phase !== "unavailable" &&
      photo.state !== "completion_accepted" &&
      photo.state !== "upload_closed"
    ) {
      return slot;
    }
    return { ...slot, photo, phase: phaseFor(session, photo) };
  });
};

export const deadline = ({ photo, phase }: Slot): number => {
  if (!photo.upload || phase === "queued" || phase === "closed" || phase === "invalid") {
    return Infinity;
  }
  const completion = Date.parse(photo.upload.completionExpiresAt);
  if (phase === "ready" || phase === "retry" || phase === "uncertain") {
    return Math.min(Date.parse(photo.upload.expiresAt), completion);
  }
  return completion;
};

export const expire = (slot: Slot): Slot => {
  if (deadline(slot) > Date.now()) {
    return slot;
  }
  const canCheck =
    slot.phase === "uncertain" &&
    slot.photo.upload &&
    Date.parse(slot.photo.upload.completionExpiresAt) > Date.now();
  return { ...slot, phase: canCheck ? "check" : "closed" };
};

export const transfer = async (
  session: PhotoSession,
  slot: Slot,
  signal: AbortSignal,
): Promise<Phase> => {
  const { destination, receipt } = session;
  const { source, photo, phase } = expire(slot);
  if (phase === "ready") {
    // Allow more than the default API timeout on slow mobile connections.
    const timeoutMs = Math.max(1, Math.min(120_000, deadline(slot) - Date.now()));
    await destination.api.uploadPhoto(photo, source.file, source.declared, { signal, timeoutMs });
    return "confirm";
  }
  if (phase === "confirm") {
    await destination.api.completePhoto(destination.slug, receipt.reference, photo, { signal });
    return "queued";
  }
  return phase;
};

export const failedPhase = (slot: Slot, error: unknown): Phase => {
  if (error instanceof TypeError) {
    return expire(slot).phase === "closed" ? "closed" : "invalid";
  }
  const status = error instanceof OrimetricsError ? error.status : undefined;
  if (slot.phase === "confirm") {
    return status && [402, 403, 404, 409, 410].includes(status) ? "closed" : "retryConfirmation";
  }
  // Storage is write-once. A precondition failure is not confirmation of processing.
  if (status === 412) {
    return "check";
  }
  return !status || status >= 500 || status === 408 ? "uncertain" : "retry";
};
