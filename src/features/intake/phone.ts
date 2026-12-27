import parsePhoneNumber, {
  getCountries,
  getCountryCallingCode,
  isSupportedCountry,
} from "libphonenumber-js/max";

const names = new Intl.DisplayNames("en", { type: "region" });
const countries = getCountries().map((value) => ({
  value,
  label: `${names.of(value) ?? value} (+${getCountryCallingCode(value)})`,
}));

export const phoneCountries = [
  { value: "", label: "Choose a country" },
  ...countries.sort((a, b) => a.label.localeCompare(b.label, "en")),
];

// Check the whole input using Engine's metadata. Leave the submitted value and extensions intact.
export const validPhone = (value: string, country: string | null) => {
  const options = country && isSupportedCountry(country) ? { defaultCountry: country } : {};
  const phone = parsePhoneNumber(value, { ...options, extract: false });
  return phone?.isValid() && (!country || !phone.country || phone.country === country);
};
