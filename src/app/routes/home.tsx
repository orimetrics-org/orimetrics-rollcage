import React from "react";

import type { MetaFunction } from "react-router";

export const meta: MetaFunction = () => [
  { title: "Your dealership" },
  { name: "description", content: "Our new website is coming soon." },
  { name: "robots", content: "noindex, nofollow" },
];

const HomeRoute = (): React.JSX.Element => (
  <main className="welcome">
    <h1>Your dealership</h1>
    <p>Our new website is coming soon.</p>
  </main>
);

export default HomeRoute;
