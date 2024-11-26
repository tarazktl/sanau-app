"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export const useCreateQueryParam = () => {
  const searchParams = useSearchParams();
  const { push } = useRouter();
  const pathname = usePathname();

  const createQueryString = (
    queryKey: string,
    queryValue: string,
    deleteKeys?: string[]
  ) => {
    const params = new URLSearchParams(searchParams.toString());

    params.set(queryKey, queryValue);

    if (deleteKeys) {
      deleteKeys.forEach((key) => params.delete(key));
    }

    push(`${pathname}?${params.toString()}`);
  };

  const deleteQueryString = (deleteKeys: string[]) => {
    const params = new URLSearchParams(searchParams.toString());

    deleteKeys.forEach((key) => params.delete(key));

    push(`${pathname}?${params.toString()}`);
  };

  return {
    setQueryParam: createQueryString,
    deleteQueryParam: deleteQueryString,
  };
};
