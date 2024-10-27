import { TAdminNavLink } from "../constants";

export const isLinkActive = (link: TAdminNavLink, pathname: string) => {
  const firstSlice = pathname.split("/")[1];

  if ("/" + firstSlice === link.href) {
    return true;
  }

  // if (link.links) {
  //   return pathname.startsWith(link.href);
  // }

  return link.href === pathname;
};
