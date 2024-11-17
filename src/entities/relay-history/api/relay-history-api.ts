import { oFetch } from "@/shared";
import { IRelayHistory } from "../types/relay-history-types";

export const getRelayHistory = async (): Promise<IRelayHistory[]> => {
  return oFetch(`relay/history`, {
    method: "GET",
  });
};
