import React from "react";

import type { PhotoSession } from "@features/intake/photos/transfers";
import { descriptions } from "@features/intake/photos/transfers";
import { usePhotoTransfers } from "@features/intake/photos/usePhotoTransfers";

import Button from "@shared/ui/Button/Button";
import Icon from "@shared/ui/Icon/Icon";
import Turnstile from "@features/intake/Turnstile";
import styles from "@features/intake/photos/Photos.module.css";

interface RefreshProps {
  config: PhotoSession["destination"]["form"]["turnstile"];
  onRefresh: (token: string) => void;
}

// The token belongs only to this mounted challenge, including during other file retries.
const RefreshInstructions: React.FC<RefreshProps> = ({ config, onRefresh }) => {
  const [token, setToken] = React.useState("");
  return (
    <div className={styles.recovery}>
      <p className={styles.note}>
        Verify again to check this request. The upload deadline stays the same.
      </p>
      <Turnstile config={config} onToken={setToken} />
      <Button disabled={!token} onClick={() => onRefresh(token)}>
        Check photo instructions
      </Button>
    </div>
  );
};

interface PhotoProgressProps {
  session: PhotoSession;
}

const PhotoProgress: React.FC<PhotoProgressProps> = ({ session }) => {
  const { slots, active, busy, waiting, refreshing, error, refresh, retry } =
    usePhotoTransfers(session);
  const queued = slots.filter(({ phase }) => phase === "queued").length;
  const unavailable = slots.some(({ phase }) => phase === "unavailable");

  if (!slots.length) {
    return (
      <p role="alert">
        We couldn’t match these photos to your request. Contact the dealership with your reference.
      </p>
    );
  }
  const activeMessage = active?.phase === "ready" ? "Uploading…" : "Confirming…";

  return (
    <section aria-label="Photo progress" className={styles.progress}>
      <div className={styles.summary}>
        <h3>Vehicle photos</h3>
        <output className={styles.count}>
          {queued} of {slots.length} queued for processing
        </output>
      </div>
      <progress value={queued} max={slots.length} aria-label="Photos queued for processing" />
      {queued < slots.length && (
        <p className={styles.note}>
          Keep this page open. Leaving or reloading ends photo recovery.
        </p>
      )}
      <ol className={styles.group}>
        {slots.map((slot) => {
          const { phase, source, photo } = slot;
          const upload = phase === "retry" || phase === "uncertain";
          const check = phase === "check" || phase === "retryConfirmation";
          return (
            <li className={styles.item} key={photo.slug} data-queued={phase === "queued"}>
              <div className={styles.status}>
                <Icon name={phase === "queued" ? "check" : "camera"} size={20} />
              </div>
              <div className={styles.file}>
                <strong>{source.declared.filename}</strong>
                <span aria-live="polite">
                  {active === slot && !waiting ? activeMessage : descriptions[phase]}
                </span>
              </div>
              {(upload || check) && (
                <fieldset className={styles.actions} aria-label={source.declared.filename}>
                  {check && (
                    <Button disabled={busy} onClick={() => retry(slot, "confirm")}>
                      {phase === "retryConfirmation" ? "Retry confirmation" : "Check upload"}
                    </Button>
                  )}
                  {upload && (
                    <Button
                      variant="secondary"
                      disabled={busy}
                      onClick={() => retry(slot, "ready")}
                    >
                      Retry upload
                    </Button>
                  )}
                </fieldset>
              )}
            </li>
          );
        })}
      </ol>
      {waiting && <output>Please wait before trying again.</output>}
      {error && <p role="alert">{error}</p>}
      {refreshing && <output>Checking photo instructions…</output>}
      {unavailable && !busy && (
        <RefreshInstructions config={session.destination.form.turnstile} onRefresh={refresh} />
      )}
    </section>
  );
};

export default PhotoProgress;
