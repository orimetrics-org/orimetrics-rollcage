import React from "react";

export type IconName =
  | "arrow"
  | "search"
  | "sliders"
  | "chevron"
  | "sort"
  | "car"
  | "close"
  | "menu"
  | "check"
  | "calendar"
  | "gauge"
  | "transmission"
  | "fuel"
  | "expand"
  | "location"
  | "phone"
  | "mail"
  | "cameraOff";

interface IconProps {
  name: IconName;
  size?: number;
}
const paths: Record<IconName, React.ReactNode> = {
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  sliders: (
    <>
      <path d="M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9" />
      <circle cx="8" cy="6" r="2" />
      <circle cx="16" cy="12" r="2" />
      <circle cx="10" cy="18" r="2" />
    </>
  ),
  chevron: <path d="m6 9 6 6 6-6" />,
  sort: <path d="M7 20V4m-4 4 4-4 4 4m6-4v16m-4-4 4 4 4-4" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  car: <path d="m5 8 2-4h10l2 4m-16 6V9l2-1h14l2 1v5H3Zm2 0v4m14-4v4M6 11h2m8 0h2" />,
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M7 3v4m10-4v4M3 10h18M8 15h2m4 0h2" />
    </>
  ),
  gauge: (
    <>
      <path d="M3.5 18a10 10 0 1 1 17 0H3.5ZM12 5v2m-7 5h1.5m11 0H19m-7 3 4-6" />
      <circle cx="12" cy="15" r="1.25" />
    </>
  ),
  transmission: (
    <>
      <path d="M5 7v10m7-10v10m7-10v5H5" />
      {[5, 12, 19].map((x) => (
        <circle key={x} cx={x} cy="5" r="2" />
      ))}
      <circle cx="5" cy="19" r="2" />
      <circle cx="12" cy="19" r="2" />
    </>
  ),
  fuel: (
    <path d="M3 21h12M5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16M5 10h9m0 3h1a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V8l-4-4m2 2v3h2" />
  ),
  expand: <path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5" />,
  location: (
    <>
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="2.8" />
    </>
  ),
  mail: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="3" />
      <path d="m3 6 9 7 9-7" />
    </>
  ),
  phone: (
    <path d="M7 3H4a2 2 0 0 0-2 2c.8 9.1 8 16.3 17 17a2 2 0 0 0 2-2v-3l-5-2-2 2a17 17 0 0 1-7-7l2-2-2-5Z" />
  ),
  cameraOff: (
    <path d="m3 3 18 18M8 5l1-2h6l2 4h3a2 2 0 0 1 2 2v8M4 7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h13M9 10a4 4 0 0 0 5 6m-1-7a4 4 0 0 1 3 3" />
  ),
  close: <path d="m6 6 12 12M6 18 18 6" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  check: <path d="m5 12 4 4L19 6" />,
};
const Icon: React.FC<IconProps> = ({ name, size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {paths[name]}
  </svg>
);
export default Icon;
