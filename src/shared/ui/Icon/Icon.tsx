import React from "react";

export type IconName = "arrow" | "search" | "car" | "close" | "menu" | "plus" | "check";

interface IconProps {
  name: IconName;
  size?: number;
}
const paths: Record<IconName, React.ReactNode> = {
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  car: <path d="m5 8 2-4h10l2 4m-16 6V9l2-1h14l2 1v5H3Zm2 0v4m14-4v4M6 11h2m8 0h2" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  plus: <path d="M5 12h14M12 5v14" />,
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
