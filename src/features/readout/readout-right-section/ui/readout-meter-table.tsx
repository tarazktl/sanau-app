"use client";

import { TMeterStatus } from "@/entities/meter-structure/types/structureType";
import {
  getAllReadoutMeterIds,
  getReadoutMeters,
} from "@/entities/readout/api";
import {
  PAGE_SIZE,
  SELECTED_METERS,
  StyledDataTable,
  TMeterType,
  TReactFC,
} from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useContextMenu } from "mantine-contextmenu";
import { IconColumnRemove, IconColumns3 } from "@tabler/icons-react";
import { IReadoutMeter, SearchField } from "@/entities/readout/types";
import { useQueryState } from "nuqs";
import { paramSelectData } from "@/entities/readout/lib";
import { useColumns } from "../lib/use-columns.ui";
import { periodSelectData } from "@/entities/readout/lib/period-select-options";

export const ReadoutMeterTable: TReactFC = () => {
  const { showContextMenu } = useContextMenu();
  const { push } = useRouter();
  const params = useSearchParams();
  const { meterType } = useParams();
  const key = `dynamic-${meterType}-columns`;
  const currentDate = new Date();
  const previousMonthDate = new Date(
    currentDate.setMonth(currentDate.getMonth() - 1)
  );

  const selectedMeterIdFromStructure = params.get("selectedMeter");
  const meterStatus = params.get("meterStatus") || "ALL";

  const [dateFrom] = useQueryState("dateFrom", {
    defaultValue: previousMonthDate.toISOString(),
  });
  const [dateTo] = useQueryState("dateTo", {
    defaultValue: new Date().toISOString(),
  });
  const [param] = useQueryState("param", {
    defaultValue: paramSelectData[meterType as TMeterType][0].value,
  });
  const [period] = useQueryState("period", {
    defaultValue: periodSelectData[meterType as TMeterType][0].value,
  });

  const searchText = params.get("searchText") || "";
  const searchField = params.get("searchField") || "serialNumber";
  const pageFromQuery = params.get("page") || 1;

  const { columns, resetColumnsOrder, resetColumnsToggle } = useColumns(key);

  const [allRecordsSelected, setAllRecordsSelected] = useState(false);

  const [querySelectedRecords, setQuerySelectedRecords] = useQueryState(
    SELECTED_METERS,
    {
      defaultValue: "",
    }
  );

  const [unselectedRecords, setUnselectedRecords] = useState<IReadoutMeter[]>(
    []
  );
  const [page, setPage] = useState(pageFromQuery ? Number(pageFromQuery) : 1);

  const { data, isLoading } = useQuery({
    queryKey: [
      "readout-meters",
      [selectedMeterIdFromStructure, searchText, meterStatus, page, meterType],
    ],
    queryFn: () =>
      getReadoutMeters({
        meterId: selectedMeterIdFromStructure || "",
        searchText,
        searchField: searchField as SearchField,
        meterStatus: meterStatus as TMeterStatus,
        page,
      }),
  });

  const { data: allMeterIds } = useQuery({
    queryKey: ["all-meter-ids", selectedMeterIdFromStructure, meterStatus],
    queryFn: () =>
      getAllReadoutMeterIds({
        meterId: selectedMeterIdFromStructure || "",
        status: meterStatus as TMeterStatus,
      }),
  });

  const handleSelectedRecordsChange = (newSelectedRecords: IReadoutMeter[]) => {
    setQuerySelectedRecords(
      newSelectedRecords.map((record) => record.id).join(",")
    );
  };

  const handleAllRecordsSelectionCheckboxChange = () => {
    if (allRecordsSelected) {
      setAllRecordsSelected(false);
      setQuerySelectedRecords("");
    } else {
      setAllRecordsSelected(true);
      setQuerySelectedRecords(allMeterIds?.join(",") || "");
    }
  };

  return (
    <StyledDataTable
      columns={columns}
      records={data?.data || []}
      borderRadius="xs"
      style={{
        height: "calc(100vh - 290px)",
      }}
      totalRecords={data?.elementsSize || 0}
      withBorder
      page={page}
      setPage={setPage}
      onPageChange={(p) => setPage(p)}
      recordsPerPage={PAGE_SIZE}
      paginationText={() =>
        `Всего: ${data?.elementsSize} - Выбрано: ${
          querySelectedRecords.split(",").length
        }`
      }
      fetching={isLoading}
      highlightOnHover
      storeColumnsKey={key}
      selectedRecords={
        querySelectedRecords
          ? querySelectedRecords.split(",").map((id: any) => ({ id }))
          : []
      }
      onSelectedRecordsChange={handleSelectedRecordsChange}
      allRecordsSelectionCheckboxProps={{
        indeterminate: allRecordsSelected && !!unselectedRecords.length,
        checked: allRecordsSelected,
        onChange: handleAllRecordsSelectionCheckboxChange,
        title: allRecordsSelected
          ? `Снять выделение (${unselectedRecords.length})`
          : `Выбрать все (${unselectedRecords.length})`,
      }}
      onRowClick={({ record }) => {
        // if (querySelectedRecords.length === 0) {
        //   setQuerySelectedRecords(record.id);
        // }
        // const querySelectedRecordsIds = querySelectedRecords.split(",");
        // push(
        //   `/readout/${meterType}/detail?selectedMeter=${selectedMeterId}&meterStatus=${meterStatus}&period=${period}&param=${param}&dateFrom=${dateFrom}&dateTo=${dateTo}&page=${0}&activeSelectedMeterId=${
        //     querySelectedRecordsIds[0]
        //   }&selectedMeters=${querySelectedRecordsIds}`
        // );
      }}
      onRowContextMenu={({ event }) =>
        showContextMenu([
          {
            key: "reset-toggled-columns",
            title: "Сбросить отображаемые колонки",
            style: {
              padding: "8px 12px",
              borderBottom: "1px solid var(--mantine-color-pastelBlack-0)",
            },
            icon: <IconColumnRemove size={16} />,
            onClick: resetColumnsToggle,
          },
          {
            style: {
              padding: "8px 12px",
            },
            key: "reset-columns-order",
            title: "Сбросить порядок колонок",
            icon: <IconColumns3 size={16} />,
            onClick: resetColumnsOrder,
          },
        ])(event)
      }
    />
  );
};
