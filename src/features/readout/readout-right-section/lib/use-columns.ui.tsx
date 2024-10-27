import { useParams } from "next/navigation";
import { useDefaultColumns } from "./use-default-columns";
import { useWaterColumns } from "./use-water-columns";
import { TMeterType } from "@/shared";
import { useDataTableColumns } from "mantine-datatable";

export const useColumns = (key: string) => {
  const { meterType } = useParams() as { meterType: TMeterType };

  const waterColumns = useWaterColumns();
  const defaultColumns = useDefaultColumns();

  const {
    effectiveColumns,
    resetColumnsToggle,
    resetColumnsOrder,
    setColumnsToggle,
  } = useDataTableColumns({
    key,
    columns: meterType === "water" ? waterColumns : defaultColumns,
  });

  return {
    columns: effectiveColumns,
    resetColumnsToggle,
    resetColumnsOrder,
    setColumnsToggle,
  };
};
