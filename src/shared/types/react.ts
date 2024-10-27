import { ReactElement, ReactNode } from "react";

export type TReactFCProps<T = object> = T & {
  children?: ReactNode;
  ref?: React.Ref<any>;
};

export type TReactFC<T = object> = (
  props: TReactFCProps<T>
) => ReactElement | null;
