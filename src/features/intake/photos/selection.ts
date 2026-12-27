import type { AppraisalPhotoInput, AppraisalPhotoPolicy } from "@orimetrics/sdk";

export interface SelectedPhoto {
  file: File;
  declared: AppraisalPhotoInput;
  description?: string;
}

export interface Selection {
  items: SelectedPhoto[];
  error: string;
  notice?: string;
}

export const emptySelection: Selection = { items: [], error: "" };

export const photoPolicy = (policy: AppraisalPhotoPolicy) => {
  if (
    !policy.enabled ||
    !policy.maxPhotos ||
    !policy.maxUploadBytes ||
    !policy.uploadSeconds ||
    !policy.contentTypes.length
  ) {
    return null;
  }
  // The SDK and public request schema also cap the array at twelve entries.
  return { ...policy, maxPhotos: Math.min(12, policy.maxPhotos) };
};

export type PhotoPolicy = NonNullable<ReturnType<typeof photoPolicy>>;

// Keep spaces while editing. Only the trimmed, non-empty text goes to the SDK.
export const describePhoto = (photo: SelectedPhoto, description: string): SelectedPhoto => {
  const declared = { ...photo.declared };
  const altText = description.trim();
  if (altText) {
    declared.altText = altText;
  } else {
    delete declared.altText;
  }
  return { ...photo, description, declared };
};

export const addPhotos = (
  policy: PhotoPolicy,
  items: SelectedPhoto[],
  files: File[],
): Selection => {
  if (items.length + files.length > policy.maxPhotos) {
    return { items, error: `Choose up to ${policy.maxPhotos} photos in total.` };
  }
  const next = [...items];
  for (const file of files) {
    const contentType = policy.contentTypes.find((type) => type === file.type);
    if (!contentType) {
      return { items, error: "Choose a supported image format." };
    }
    if (!file.size || file.size > policy.maxUploadBytes) {
      return { items, error: "Choose a non-empty photo within the size limit." };
    }
    if (!file.name.trim() || file.name.length > 255) {
      return { items, error: "Use a file name between 1 and 255 characters." };
    }
    next.push({ file, declared: { filename: file.name, contentType, byteSize: file.size } });
  }
  return { items: next, error: "" };
};

// A lower limit should leave the choice of which compatible photos to keep to the seller.
export const retainPhotos = (policy: PhotoPolicy, items: SelectedPhoto[]): Selection => {
  const excess = items.length - policy.maxPhotos;
  const count = excess === 1 ? "1 photo" : `${excess} photos`;
  return {
    items,
    error: excess > 0 ? `Remove ${count} to meet the new limit.` : "",
  };
};

export const refreshSelection = (previous: Selection, updated: AppraisalPhotoPolicy): Selection => {
  if (!previous.items.length) {
    return emptySelection;
  }
  const policy = photoPolicy(updated);
  if (!policy) {
    return {
      ...emptySelection,
      notice:
        "Photos are no longer available. Your selection was cleared. You can still send your vehicle details.",
    };
  }
  const items = previous.items.filter(
    ({ declared }) =>
      policy.contentTypes.includes(declared.contentType) &&
      declared.byteSize <= policy.maxUploadBytes,
  );
  const checked = retainPhotos(policy, items);
  const removed = previous.items.length - items.length;
  let notice = "Your selected photos meet the current limits.";
  if (removed) {
    const count = removed === 1 ? "One photo was" : `${removed} photos were`;
    notice = `${count} removed because of the current file size or format limits.`;
  } else if (checked.error) {
    notice = "The photo limit has changed. Choose which photos to keep.";
  }
  return { ...checked, notice };
};
