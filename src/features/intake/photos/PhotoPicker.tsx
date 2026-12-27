import React from "react";

import type { PhotoPolicy, Selection } from "@features/intake/photos/selection";
import { addPhotos, describePhoto, retainPhotos } from "@features/intake/photos/selection";
import { fieldDescription } from "@shared/ui/Field/description";

import Button from "@shared/ui/Button/Button";
import intake from "@features/intake/Intake.module.css";
import Icon from "@shared/ui/Icon/Icon";
import TextField from "@shared/ui/Field/TextField";
import styles from "@features/intake/photos/Photos.module.css";

interface PreviewProps {
  file: File;
}

const Preview: React.FC<PreviewProps> = ({ file }) => {
  const image = React.useRef<HTMLImageElement>(null);
  React.useEffect(() => {
    const element = image.current;
    if (!element) {
      return;
    }
    const url = URL.createObjectURL(file);
    element.hidden = false;
    element.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <img
      alt=""
      ref={image}
      width={96}
      height={96}
      decoding="async"
      onError={(event) => {
        event.currentTarget.hidden = true;
      }}
    />
  );
};

interface PhotoPickerProps {
  policy: PhotoPolicy;
  selection: Selection;
  onChange: (selection: Selection) => void;
}

const PhotoPicker: React.FC<PhotoPickerProps> = ({ policy, selection, onChange }) => {
  const id = React.useId();
  const input = React.useRef<HTMLInputElement>(null);
  const count = React.useRef<HTMLOutputElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const { items, error } = selection;
  const full = items.length >= policy.maxPhotos;
  const overLimit = items.length > policy.maxPhotos;
  const limit = policy.maxPhotos === 1 ? "1 photo" : `${policy.maxPhotos} photos`;
  const formats = policy.contentTypes
    .map((type) => type.replace("image/", "").toUpperCase())
    .join(", ");
  // Round the hint down so it never promises more than the exact byte limit.
  const size =
    policy.maxUploadBytes >= 1_000_000
      ? `${Math.floor(policy.maxUploadBytes / 100_000) / 10} MB`
      : `${policy.maxUploadBytes.toLocaleString("en-US")} ${policy.maxUploadBytes === 1 ? "byte" : "bytes"}`;
  const hint = `${formats} · Up to ${size} per photo. Vehicle photos only, no personal documents.`;
  const add = (files: File[]) => {
    if (files.length) {
      onChange(addPhotos(policy, items, files));
    }
  };
  const keep = (remaining = items) => {
    onChange(retainPhotos(policy, remaining));
    (input.current ?? count.current)?.focus();
  };

  return (
    <div className={styles.group}>
      <h3 className={intake.heading} id="appraisal-photos" tabIndex={-1}>
        <Icon name="camera" size={24} />
        <label htmlFor={full ? undefined : id}>
          Vehicle photos <span className={styles.optional}>(optional)</span>
        </label>
      </h3>
      <p className={styles.note} id={id + "-hint"}>
        {hint}
      </p>
      {!full && (
        <div className={styles.drop} data-dragging={dragging}>
          <Icon name="upload" size={24} />
          <span>
            <label htmlFor={id}>
              <strong>{items.length ? "Add more photos" : "Choose photos"}</strong>
            </label>
            <span className={styles.dragHint} aria-hidden="true">
              {" "}
              or drop them here
            </span>
          </span>
          <input
            ref={input}
            id={id}
            type="file"
            multiple
            accept={policy.contentTypes.join(",")}
            className={styles.picker}
            aria-invalid={Boolean(error)}
            aria-describedby={fieldDescription(id, hint, error) + " " + id + "-count"}
            onChange={(event) => {
              const files = Array.from(event.currentTarget.files ?? []);
              event.currentTarget.value = "";
              add(files);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              if (event.dataTransfer.types.includes("Files")) {
                event.dataTransfer.dropEffect = "copy";
                setDragging(true);
              }
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              if (!event.currentTarget.matches(":disabled")) {
                add(Array.from(event.dataTransfer.files));
              }
            }}
          />
        </div>
      )}
      <output
        ref={count}
        tabIndex={-1}
        className={styles.count}
        id={id + "-count"}
        data-over-limit={overLimit || undefined}
        aria-describedby={overLimit ? id + "-error" : undefined}
      >
        {overLimit
          ? `${items.length} photos selected · Limit ${policy.maxPhotos}`
          : `${items.length} of ${limit} selected`}
      </output>
      {error && (
        <div role="alert" id={id + "-error"} className={styles.error}>
          <p>
            {!overLimit && "No new photos added. "}
            {error}
          </p>
          {!overLimit && (
            <Button variant="secondary" onClick={() => keep()}>
              {items.length ? "Keep current photos" : "Continue without photos"}
            </Button>
          )}
        </div>
      )}
      {items.length > 0 && (
        <ol className={styles.group}>
          {items.map(({ file, description }, index) => (
            <li className={styles.row} key={index}>
              <div className={styles.thumbnail}>
                <Icon name="camera" />
                <Preview file={file} />
              </div>
              <strong>{file.name}</strong>
              <button
                type="button"
                aria-label={`Remove photo ${index + 1}, ${file.name}`}
                onClick={() => keep(items.filter((_, i) => i !== index))}
              >
                <Icon name="close" size={17} /> Remove
              </button>
              <div className={styles.description}>
                <TextField
                  label={`Photo ${index + 1} description (optional)`}
                  maxLength={500}
                  value={description ?? ""}
                  onChange={(value) =>
                    onChange({
                      ...selection,
                      items: items.map((photo, i) =>
                        i === index ? describePhoto(photo, value) : photo,
                      ),
                    })
                  }
                />
              </div>
            </li>
          ))}
        </ol>
      )}
      {items.length > 0 && (
        <p className={styles.note}>
          Keep this page open after sending. Leaving or reloading ends photo uploads and recovery.
        </p>
      )}
    </div>
  );
};

export default PhotoPicker;
