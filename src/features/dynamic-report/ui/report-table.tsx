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
  IconMinus,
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
  onClearFilter: (key: string) => void;
};

export const DynamicReportTable: TReactFC<DynamicReportTableProps> = ({
  queryParams,
  onPageChange,
  onFilterChange,
  onSortChange,
  columns,
  isColumnsLoading,
  onClearFilter,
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

  const onApplyFilter = (filter: string, key: string) => {
      const newFilter = queryParams.filter
      .split(",")
    .filter((f) => f.trim() && !f.includes(key))
     onFilterChange([...newFilter, filter].join(","));
  };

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
                formatDateWithTime(record[column.accessor])
            );
          }
          if (column.type === "number") {
            return record[column.accessor];
          }
          return record[column.accessor];
        },

        filter: (
          <FilterBox
            onApplyFilter={onApplyFilter}
            onClearFilter={onClearFilter}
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
  onClearFilter: (key: string) => void;
  onApplyFilter: (filter: string, key: string) => void;
}> = ({ columnAccessor, filter, onChange, onClearFilter, onApplyFilter }) => {
  const form = useForm({
    initialValues: {
      values: filter
        ? filter
            .split(",")
            .filter((value) => value.includes(columnAccessor))
            .map((value) => value.replace(`${columnAccessor}`, ''))
        : [''],
    },
  });

  console.log(form.values.values);

  return (
    <Box
      component="form"
      onSubmit={form.onSubmit((values) => {
        onApplyFilter(
          values.values.map((value) => `${columnAccessor}${value}`).join(","),
          columnAccessor
        );
      })}
    >
      <Stack align="flex-end" gap={4} mb="md">
        {form.values.values.map((value, index) => (
          <Group key={index} wrap="nowrap" gap={4}>
          <TextInput
            w={'100%'}
            key={index}
            placeholder="Введите значение"
            value={value}
            onChange={(e) =>
              form.setFieldValue(`values.${index}`, e.target.value)
            }
          />
          <ActionIcon
            variant="light"
            color="gray"
            size="sm"
            onClick={() => form.removeListItem("values", index)}
          >
              <IconMinus size={16} />
            </ActionIcon>
          </Group>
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
        <Button  variant="light"  color="gray" size="xs" onClick={() => {
            onClearFilter(columnAccessor);
            form.reset();
          }}
        >
          Очистить
        </Button>
        <Button variant="light" color="green" size="xs" type="submit">
          Применить
        </Button>
      </Group>
    </Box>
  );
};
