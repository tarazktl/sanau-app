import { Title } from "@mantine/core";
import { TReactFC } from "../types";

interface HeaderTitleProps {
  title: string;
}

export const HeaderTitle: TReactFC<HeaderTitleProps> = ({ title }) => {
  return (
    <Title order={2} lineClamp={1} title={title}>
      {title}
    </Title>
  );
};
