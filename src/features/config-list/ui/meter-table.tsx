import { getAllMetersInStructure } from "@/entities/configuration/api/configuration-api";
import {
  PAGE_SIZE,
  SELECTED_METER,
  SELECTED_METERS,
  StyledDataTable,
  TReactFC,
} from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useQueryState } from "nuqs";
import { useGetColumns } from "../lib/use-get-columns";
import { IMeterConfig } from "@/entities/configuration/types/configuration-type";
import { useDebouncedValue } from "@mantine/hooks";
import { useEffect, useMemo, useState } from "react";

interface MeterTableProps {
  setSelectedRecordsParent: (records: IMeterConfig[]) => void;
}

export const MeterTable: TReactFC<MeterTableProps> = ({
  setSelectedRecordsParent,
}) => {
  const { meterType } = useParams();

  const [selectedMeter] = useQueryState(SELECTED_METER, {
    defaultValue: "",
  });

  const [selectedRecords, setSelectedRecords] = useState<IMeterConfig[]>([]);

  const [querySelectedRecords, setQuerySelectedRecords] = useQueryState(
    SELECTED_METERS,
    {
      defaultValue: "",
    }
  );

  const [deviceType] = useQueryState("deviceType", {
    defaultValue: "",
  });

  const [searchText] = useQueryState("searchText", {
    defaultValue: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["meter-table", meterType, deviceType, searchText],
    queryFn: () =>
      getAllMetersInStructure({
        type: meterType as string,
        deviceType: deviceType as string,
        title: searchText,
      }),
    enabled: !!meterType,
  });

  const selectedRecordsFromQuery: IMeterConfig[] = useMemo(() => {
    const typedQuerySelectedRecords = querySelectedRecords as string;

    const arrayOfIds = typedQuerySelectedRecords.split(",") as string[];

    const arrayOfRecords = data?.filter((record: IMeterConfig) =>
      arrayOfIds.includes(record.id)
    ) as IMeterConfig[];

    return arrayOfRecords;
  }, [querySelectedRecords, data]);

  console.log("selectedRecordsFromQuery", selectedRecordsFromQuery);

  const handleSelectRecords = (selectedRecords: IMeterConfig[]) => {
    setSelectedRecords(selectedRecords);
    setSelectedRecordsParent(selectedRecords);
    // setQuerySelectedRecords(
    //   selectedRecords.map((record: IMeterConfig) => record.id)
    // );
    // setQuerySelectedRecords(selectedRecords.map((record: any) => record.id));
  };

  const columns = useGetColumns();

  const [page, setPage] = useState(1);
  const [records, setRecords] = useState(data?.slice(0, PAGE_SIZE));

  useEffect(() => {
    setRecords(data?.slice(0, PAGE_SIZE));
  }, [data]);

  useEffect(() => {
    const from = (page - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE;
    setRecords(data?.slice(from, to));
  }, [page]);

  return (
    <StyledDataTable
      columns={columns}
      recordsPerPage={PAGE_SIZE}
      page={page}
      records={records}
      onPageChange={(p) => setPage(p)}
      withBorder
      withColumnBorders
      totalRecords={data?.length ?? 0}
      fetching={isLoading}
      highlightOnHover
      borderRadius="xs"
      style={{
        height: "calc(100vh - 285px)",
      }}
      selectedRecords={selectedRecords}
      onSelectedRecordsChange={handleSelectRecords}
    />
  );
};
