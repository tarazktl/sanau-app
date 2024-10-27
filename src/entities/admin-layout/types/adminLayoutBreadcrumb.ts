/**
 * Admin layout breadcrumb type.
 *
 * label is top priority, if label is not provided, labelKey will be used to get translation
 */
export type AdminLayoutBreadcrumb =
  | {
      labelKey: string;
      label?: never;
      href: string;
    }
  | {
      label: string;
      labelKey?: never;
      href: string;
    };
