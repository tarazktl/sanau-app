import { oFetch } from "@/shared";
import { IRelayHistory } from "../types/reley-history-types";

export const getReleyHistory = async (): Promise<IRelayHistory[]> => {
  return oFetch(`relay/history`, {
    method: "GET",
  });
};
