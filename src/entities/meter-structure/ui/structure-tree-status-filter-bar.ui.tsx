import { TReactFC } from "@/shared";
import { SegmentedControl } from "@mantine/core";
import { parseAsString, useQueryStates } from "nuqs";
import { meterStatusOptions } from "../lib";




export const StructureTreeStatusFilterBar: TReactFC = () => {
 
  const [queryParams, setQueryParams] = useQueryStates({
    meterStatus: parseAsString.withDefault("ALL"),
  })  

	const onChange = (value: string) => {
		setQueryParams({ meterStatus: value });
	}

  return (
    <SegmentedControl
      mb="xs"
      fullWidth
      value={queryParams.meterStatus || "ALL"}
      onChange={onChange}
      data={meterStatusOptions}
    />
  );
};
