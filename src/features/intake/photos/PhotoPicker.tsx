import React from "react";

import type { PhotoPolicy, Selection } from "@features/intake/photos/selection";
import { addPhotos } from "@features/intake/photos/selection";
import { fieldDescription } from "@shared/ui/Field/description";

import Button from "@shared/ui/Button/Button";
import Field from "@shared/ui/Field/Field";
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
      width={64}
      height={64}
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
  const { items, error } = selection;
  const formats = policy.contentTypes
    .map((type) => type.replace("image/", "").toUpperCase())
    .join(", ");
  const bytes = policy.maxUploadBytes.toLocaleString("en-US");
  const size =
    policy.maxUploadBytes >= 1_000_000
      ? `${(policy.maxUploadBytes / 1_000_000).toFixed(1)} MB (${bytes} bytes)`
      : `${bytes} bytes`;
  const hint = `${formats}. Up to ${size} per photo. Choose only vehicle photos and avoid personal documents.`;
  const keep = (remaining = items) => {
    onChange({ items: remaining, error: "" });
    input.current?.focus();
  };

  return (
    <div className={styles.group}>
      <Field id={id} label="Vehicle photos (optional)" hint={hint}>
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
            if (files.length) {
              onChange(addPhotos(policy, items, files));
            }
          }}
        />
      </Field>
      <output id={id + "-count"}>
        {items.length} of {policy.maxPhotos} photos selected
      </output>
      {error && (
        <div role="alert" id={id + "-error"} className={styles.error}>
          <p>No new photos added. {error}</p>
          <Button variant="secondary" onClick={() => keep()}>
            {items.length ? "Keep current photos" : "Continue without photos"}
          </Button>
        </div>
      )}
      {items.length > 0 && (
        <ol className={styles.group}>
          {items.map(({ file }, index) => (
            <li className={styles.row} key={index}>
              <Preview file={file} />
              <span>{file.name}</span>
              <button
                type="button"
                aria-label={`Remove photo ${index + 1}, ${file.name}`}
                onClick={() => keep(items.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            </li>
          ))}
        </ol>
      )}
      {items.length > 0 && (
        <p>
          Keep this page open after sending. Leaving or reloading ends photo uploads and recovery.
        </p>
      )}
    </div>
  );
};

export default PhotoPicker;
