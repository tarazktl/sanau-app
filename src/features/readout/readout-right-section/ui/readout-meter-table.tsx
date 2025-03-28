"use client";

import { TMeterStatus } from "@/entities/meter-structure/types/structureType";
import {
  getAllReadoutMeterIds,
  getReadoutMeters,
} from "@/entities/readout/api";
import { IReadoutMeter, SearchField } from "@/entities/readout/types";
import { MeterDetailDrawer } from "@/entities/readout/ui/meter-detail-drawer";
import {
  PAGE_SIZE,
  StyledDataTable,
  TReactFC
} from "@/shared";
import { IconColumnRemove, IconColumns3 } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useContextMenu } from "mantine-contextmenu";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSelectedMetersStore } from "../../readout-detail/lib/selected-meters-store";
import { useColumns } from "../lib/use-columns.ui";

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

  const { setSelectedMeters, setSelectedMeterIds, selectedStructures } =
    useSelectedMetersStore((state) => state);

  const selectedMeterIdFromStructure = params.get("selectedStructure");
  const meterStatus = params.get("meterStatus") || "ALL";

  const searchText = params.get("searchText") || "";
  const searchField = params.get("searchField") || "serialNumber";
  const pageFromQuery = params.get("page") || 1;

  const { columns, resetColumnsOrder, resetColumnsToggle } = useColumns(key);

  const [allRecordsSelected, setAllRecordsSelected] = useState(false);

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
    setSelectedMeters(newSelectedRecords);
    setSelectedMeterIds(newSelectedRecords.map((record) => record.id));
  };

  const handleAllRecordsSelectionCheckboxChange = () => {
    if (allRecordsSelected) {
      setAllRecordsSelected(false);
      setSelectedMeters([]);
      setSelectedMeterIds([]);
    } else {
      setAllRecordsSelected(true);
      setSelectedMeters(data?.data || []);
      setSelectedMeterIds(allMeterIds || []);
    }
  };

  useEffect(() => {
    if (allRecordsSelected) {
      setSelectedMeters(data?.data || []);
      setSelectedMeterIds(allMeterIds || []);
    } else {
      setSelectedMeters([]);
      setSelectedMeterIds([]);
    }
  }, [data?.data, allRecordsSelected, allMeterIds]);

  const [openedMeterDetailDrawer, setOpenedMeterDetailDrawer] = useState(false);

  const [selectedMeterId, setSelectedMeterId] = useState<string | null>(null);

  const openMeterDetailDrawer = () => {
    setOpenedMeterDetailDrawer(true);
  };

  const closeMeterDetailDrawer = () => {
    setOpenedMeterDetailDrawer(false);
  };

  return (
    <>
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
          `Всего: ${data?.elementsSize} - Выбрано: ${selectedStructures?.length}`
        }
        fetching={isLoading}
        highlightOnHover
        storeColumnsKey={key}
        selectedRecords={selectedStructures}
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
          //   `/readout/${meterType}/detail?selectedStructure=${selectedMeterId}&meterStatus=${meterStatus}&period=${period}&param=${param}&dateFrom=${dateFrom}&dateTo=${dateTo}&page=${0}&activeSelectedMeterId=${
          //     querySelectedRecordsIds[0]
          //   }&selectedStructures=${querySelectedRecordsIds}`
          // );
          setSelectedMeterId(record.id);
          openMeterDetailDrawer();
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
      <MeterDetailDrawer
        key={selectedMeterId}
        meterId={selectedMeterId || ""}
        opened={openedMeterDetailDrawer}
        onClose={closeMeterDetailDrawer}
      />
    </>
  );
};
