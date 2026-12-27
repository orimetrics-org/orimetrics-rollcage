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
  | "person"
  | "shield"
  | "camera"
  | "upload"
  | "copy"
  | "chat"
  | "WhatsApp"
  | "Facebook"
  | "Instagram"
  | "YouTube"
  | "TikTok"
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
  person: (
    <>
      <circle cx="12" cy="7.5" r="4" />
      <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
    </>
  ),
  shield: (
    <path d="M12 2c2 1.6 5 2.7 8 3v6c0 5-3.7 9-8 11-4.3-2-8-6-8-11V5c3-.3 6-1.4 8-3Zm-3.5 9.5L11 14l4.5-5" />
  ),
  camera: (
    <>
      <path d="M8 6l2-3h4l2 3h3a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3h3Z" />
      <circle cx="12" cy="13" r="4" />
    </>
  ),
  upload: <path d="M12 16V3m-5 5 5-5 5 5M3 15v3a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-3" />,
  copy: (
    <>
      <rect x="8" y="8" width="13" height="13" rx="2.5" />
      <path d="M4 16a2 2 0 0 1-1-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 1" />
    </>
  ),
  chat: <path d="M21 11a9 9 0 0 1-13 8l-5 2 1.6-5.1A9 9 0 1 1 21 11ZM8 11h.1m3.9 0h.1m3.9 0h.1" />,
  WhatsApp: (
    <>
      <path d="M3.9 16.6A9.5 9.5 0 1 1 7.5 20.4L2.6 22Z" />
      <path
        fill="currentColor"
        stroke="none"
        d="M8.6 6.7c.45-.24 1-.1 1.2.4l1.1 2.4c.12.32.05.64-.17.92l-.9 1.04a8.2 8.2 0 0 0 3.66 3.2l.98-1.22c.23-.29.64-.37.98-.22l2.36 1.14c.32.16.46.5.38.87-.34 1.57-1.6 2.44-3.3 2.17-3.35-.55-7.3-4.27-7.94-7.48-.28-1.37.42-2.52 1.65-3.22Z"
      />
    </>
  ),
  Facebook: (
    <path
      fill="currentColor"
      stroke="none"
      d="M14 22h-4v-9H7V9.5h3V7c0-3.3 1.8-5.2 5-5.2 1.2 0 2.3.1 3 .3v3.2h-2c-1.5 0-2 .8-2 2v2.2h3.8l-.6 3.5H14Z"
    />
  ),
  Instagram: (
    <>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="17.6" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  YouTube: (
    <>
      <rect x="1.5" y="5" width="21" height="14" rx="4.5" />
      <path d="m10 9 5 3-5 3Z" fill="currentColor" />
    </>
  ),
  TikTok: (
    <path
      fill="currentColor"
      stroke="none"
      d="M13 2h3.4c.2 3 2 5 5.1 5.4v3.4a9 9 0 0 1-5.1-1.6v6.3a6.7 6.7 0 1 1-6.7-6.7l1 .1v3.5a3.3 3.3 0 1 0 2.3 3.1Z"
    />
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
