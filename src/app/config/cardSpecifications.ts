import type { VehicleListing } from "@orimetrics/sdk";
import type { VehicleSpecification } from "@features/inventory/index.inventory";

const mileage = new Intl.NumberFormat("en-US");

// Keep the comparison order stable even when the API returns fields in a different order.
export const vehicleSpecifications = (
  specs: VehicleListing["specifications"],
): VehicleSpecification[] => {
  const preferred = ["modelYear", "year", "odometerValue", "mileageKm", "transmission", "fuelType"];
  const keys = [...new Set([...preferred, ...Object.keys(specs)])];
  return keys
    .filter(
      (key) => key !== "odometerUnit" && specs[key] != null && String(specs[key]).trim() !== "",
    )
    .map((key) => {
      const raw = specs[key];
      const value = String(raw).trim();
      switch (key) {
        case "modelYear":
        case "year":
          return { key, label: "Year", icon: "calendar", value };
        case "condition":
          return { key, label: "Condition", value: value.charAt(0).toUpperCase() + value.slice(1) };
        case "trimName":
          return { key, label: "Trim", value };
        case "engineDisplacementCc":
          return { key, label: "Engine displacement", value: value + " cc" };
        case "doorCount":
          return { key, label: "Doors", value };
        case "seatCount":
          return { key, label: "Seats", value };
        case "airbagCount":
          return { key, label: "Airbags", value };
        case "cylinderCount":
          return { key, label: "Cylinders", value };
        case "odometerValue": {
          const unit = String(specs.odometerUnit ?? "").trim();
          return {
            key,
            label: "Mileage",
            icon: "gauge",
            value: /^\d{1,10}$/u.test(value) ? mileage.format(Number(value)) : value,
            ...(unit && { unit }),
          };
        }
        case "mileageKm": {
          const distance =
            typeof raw === "number" && Number.isSafeInteger(raw) ? mileage.format(raw) : value;
          return {
            key,
            label: "Mileage",
            icon: "gauge",
            value: distance.replace(/\s*km$/iu, ""),
            unit: "km",
          };
        }
        case "transmission":
          return { key, label: "Transmission", icon: "transmission", value };
        case "fuelType":
          return { key, label: "Fuel", icon: "fuel", value };
        default:
          return {
            key,
            label: key
              .replace(
                /([a-z])([A-Z])/gu,
                (_, first: string, next: string) => first + " " + next.toLowerCase(),
              )
              .replace(/[_-]/gu, " ")
              .trim()
              .replace(/^./u, (first) => first.toUpperCase()),
            value,
          };
      }
    });
};

export const cardSpecifications = (
  specs: VehicleListing["specifications"],
): VehicleSpecification[] =>
  vehicleSpecifications(specs)
    .slice(0, 3)
    .map(({ unit, ...spec }) => (unit ? { ...spec, value: spec.value + " " + unit } : spec));
