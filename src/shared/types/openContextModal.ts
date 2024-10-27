import { openContextModal } from "@mantine/modals";

export type OpenContextModal<T extends object = {}> = Omit<
  Parameters<typeof openContextModal>[0],
  "innerProps"
> & {
  innerProps?: T;
};
