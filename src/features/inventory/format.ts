// Preserve the published cents, including trailing zeroes, without parsing a float.
export const groupPrice = (amount: string) =>
  amount.replace(/^0+(?=\d)/u, "").replace(/\B(?=(?:\d{3})+\b)/gu, ",");

export const dealershipLabel = ({ name, city }: { name: string; city: string | null }) => {
  const location = city?.trim();
  const title = name.trim();
  if (!location || (" " + title).toLowerCase().endsWith(" " + location.toLowerCase())) {
    return title;
  }
  return title + " · " + location;
};
