import {
  ActionIcon,
  Box,
  Button,
  Group,
  Stack,
  Switch,
  Table,
  TextInput,
} from "@mantine/core";
import {
  formatDateWithTime,
  PAGE_SIZE,
  StyledDataTable,
  TReactFC,
} from "@/shared";
import { useQuery } from "@tanstack/react-query";
import {
  getConcentrators,
  getDynamicReportColumns,
  getDynamicReportData,
} from "@/entities/report/api/report-api";
import { IConcentrator } from "@/entities/report/types/report-type";
import { useState } from "react";
import { useTreeStore } from "@/entities/meter-structure/lib/use-tree-store";
import { useForm } from "@mantine/form";
import {
  IconCheck,
  IconCircleCheck,
  IconCircleX,
  IconPlus,
  IconRefresh,
  IconTrash,
} from "@tabler/icons-react";
import { DataTableSortStatus } from "mantine-datatable";

type DynamicReportTableProps = {
  queryParams: {
    reportId: string;
    page: number;
    filter: string;
    sort: string;
  };
  isColumnsLoading: boolean;
  onPageChange: (page: number) => void;
  onFilterChange: (filter: string) => void;
  onSortChange: (direction: string, columnAccessor: string) => void;
  columns: {
    accessor: string;
    title: string;
    type: "string" | "number" | "boolean" | "date";
  }[];
};

export const DynamicReportTable: TReactFC<DynamicReportTableProps> = ({
  queryParams,
  onPageChange,
  onFilterChange,
  onSortChange,
  columns,
  isColumnsLoading,
}) => {
  const { data: reportData, isLoading } = useQuery({
    queryKey: ["report", queryParams],
    queryFn: () =>
      getDynamicReportData({
        recordId: queryParams.reportId,
        page: queryParams.page - 1,
        filter: queryParams.filter,
        sort: queryParams.sort.split(":").join(" "),
      }),
    enabled: !!queryParams.reportId,
  });

  const [sortStatus, setSortStatus] = useState<DataTableSortStatus<any>>({
    columnAccessor: columns?.[0]?.accessor ?? "",
    direction: queryParams.sort.split(":").at(1) === "asc" ? "asc" : "desc",
  });

  return (
    <StyledDataTable
      records={reportData?.content ?? []}
      fetching={isColumnsLoading || isLoading}
      sortStatus={sortStatus}
      recordsPerPage={PAGE_SIZE}
      onSortStatusChange={(status) => {
        setSortStatus(status);
        onSortChange(status.direction, status.columnAccessor as string);
      }}
      page={queryParams.page}
      onPageChange={onPageChange}
      totalRecords={reportData?.totalElements ?? 0}
      withBorder
      columns={columns?.map((column) => ({
        title: column.title,
        accessor: column.accessor,
        sortable: true,
        filtering: queryParams.filter.includes(column.accessor),
        render: (record) => {
          if (column.type === "boolean") {
            return (
              <>
                {record[column.accessor] ? (
                  <IconCircleCheck color="green" size={18} />
                ) : (
                  <IconCircleX color="red" size={18} />
                )}
              </>
            );
          }
          if (column.type === "date") {
            return (
              record[column.accessor] &&
              formatDateWithTime(record[column.accessor], {
                showTime: true,
              })
            );
          }
          if (column.type === "number") {
            return record[column.accessor];
          }
          return record[column.accessor];
        },

        filter: (
          <FilterBox
            columnAccessor={column.accessor}
            filter={queryParams.filter}
            onChange={onFilterChange}
          />
        ),
      }))}
    />
  );
};

const FilterBox: TReactFC<{
  columnAccessor: string;
  filter: string;
  onChange: (filter: string) => void;
}> = ({ columnAccessor, filter, onChange }) => {
  const form = useForm({
    initialValues: {
      values: filter
        .split(",")
        .filter((value) => value.includes(columnAccessor)),
    },
  });

  return (
    <Box
      component="form"
      onSubmit={form.onSubmit((values) => {
        onChange(
          values.values.map((value) => `${columnAccessor}${value}`).join(",")
        );
      })}
    >
      <Stack align="flex-end" gap={4} mb="md">
        {form.values.values.map((value, index) => (
          <TextInput
            key={index}
            placeholder="Введите значение"
            value={value}
            onChange={(e) =>
              form.setFieldValue(`values.${index}`, e.target.value)
            }
          />
        ))}
        <ActionIcon
          color="blue"
          size="sm"
          onClick={() => form.insertListItem("values", "")}
        >
          <IconPlus size={16} />
        </ActionIcon>
      </Stack>

      <Group justify="flex-end" gap={4}>
        <ActionIcon color="gray" size="sm" onClick={() => form.reset()}>
          <IconTrash size={16} />
        </ActionIcon>
        <ActionIcon color="green" size="sm" type="submit">
          <IconCheck size={16} />
        </ActionIcon>
      </Group>
    </Box>
  );
};
