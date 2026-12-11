import React from "react";

import ButtonLink from "@shared/ui/Button/ButtonLink";
import Page from "@shared/ui/Page/Page";

interface HomeProps {
  title: string;
  description: string;
}

const Home: React.FC<HomeProps> = (props) => {
  const { title, description } = props;

  return (
    <Page title={title} description={description}>
      <div>
        <ButtonLink to="/vehicles">Explore vehicles</ButtonLink>
      </div>
    </Page>
  );
};

export default Home;
