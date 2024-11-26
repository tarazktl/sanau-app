import { baseApi } from "@/shared";
import { IRelayHistory } from "../types/relay-history-types";

export const getRelayHistory = async (): Promise<IRelayHistory[]> => {
  return baseApi(`relay/history`, {
    method: "GET",
  });
};
