"use client";

import { useSearchParams } from "next/navigation";

export const useQueryParam = (name: string) => {
  const searchParams = useSearchParams();

  const queryParam = searchParams.get(name);

  //все queryParam надо вернуть как

  return queryParam;
};
