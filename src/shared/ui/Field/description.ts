export const fieldDescription = (id: string, hint: string, error: string): string | undefined => {
  const ids = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean);

  return ids.length > 0 ? ids.join(" ") : undefined;
};
