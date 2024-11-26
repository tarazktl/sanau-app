import { TReactFC } from "@/shared";
import { SegmentedControl } from "@mantine/core";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { meterStatusOptions } from "../lib";

export const StructureTreeStatusFilterBar: TReactFC = () => {
  const { push } = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const meterStatus = searchParams.get("meterStatus");

  const createQueryString = (name: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set(name, value);
    return params.toString();
  };

  const setSegmentValueToUrl = (value: string) => {
    push(`${pathname}?${createQueryString("meterStatus", value)}`);
  };

  return (
    <SegmentedControl
      mb="xs"
      fullWidth
      value={meterStatus || "ALL"}
      onChange={setSegmentValueToUrl}
      data={meterStatusOptions}
    />
  );
};
