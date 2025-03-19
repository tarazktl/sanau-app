import { ContextModalProps } from "@mantine/modals";

import {
  MODAL_ID_ADD_ATTACHMENT,
  MODAL_ID_BILLING,
  MODAL_ID_CONFIG_SETTINGS,
  MODAL_ID_EXPORT_REPORT,
} from "@/shared/global-id/modal-id.constants";
import { useParams, useRouter } from "next/navigation";
import {
  ActionIcon,
  Box,
  Button,
  FileButton,
  Group,
  InputBase,
  Stack,
  TextInput,
  Text,
  MultiSelect,
} from "@mantine/core";
import { DatePickerInput, DateValue } from "@mantine/dates";
import {
  AcceptedImageMimeTypes,
  ACTIVE_SELECTED_METER_ID,
  FileDropzone,
  ImagePreview,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
} from "@/shared";
import { IconFileText, IconUpload, IconX } from "@tabler/icons-react";
import { parseAsString, parseAsInteger, useQueryStates } from "nuqs";
import { ATTACHMENT_TYPE } from "@/entities/meter-attachment/lib/segmented-control-query";
import { ChangeEvent, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  exportReport,
  getDynamicReportColumns,
} from "@/entities/report/api/report-api";

export interface ExportReportProps {
  onClose?: () => void;
}

export type ExportModalProps = {
  formProps?: ExportReportProps;
};
function ExportModalComponent({
  context,
  id: modalId,
}: ContextModalProps<ExportModalProps>) {
  const closeModal = () => context.closeModal(modalId);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [queryParams, setQueryParams] = useQueryStates({
    reportId: parseAsString.withDefault(""),
    page: parseAsInteger.withDefault(1),
    filter: parseAsString.withDefault(""),
    sort: parseAsString.withDefault(""),
  });

  const { data: columns, isLoading: isColumnsLoading } = useQuery({
    queryKey: ["report-columns", queryParams.reportId],
    queryFn: () => getDynamicReportColumns(queryParams.reportId),
    enabled: !!queryParams.reportId,
  });

  const onClose = () => {
    closeModal();
  };
  const { mutate: exportReportMutation, isPending: isExporting } = useMutation({
    mutationFn: exportReport,
    onSuccess: (file) => {
      const blob = new Blob([file]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      // Дефолтное имя файла
      link.download = `Выгрузка отчета ${queryParams.reportId}.xlsx`;

      //document.body.appendChild(link);
      link.click();

      // document.body.removeChild(link);
      // window.URL.revokeObjectURL(url);

      showSuccessNotification({
        updateId: "export-report",
        notificationProps: {
          title: "Экспорт отчета",
          message: "Отчет экспортирован успешно",
        },
      });
      onClose();
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "export-report",
        notificationProps: {
          title: "Ошибка при экспорте отчета",
          message: error.message ?? "Попробуйте еще раз",
        },
      });
    },
  });

  const onExport = () => {
    showLoadingNotification({
      notificationProps: {
        id: "export-report",
        title: "Экспорт отчета",
        message: "Подождите, идет экспорт отчета...",
      },
    });

    exportReportMutation({
      recordId: queryParams.reportId,
      filter: queryParams.filter,
      sort: queryParams.sort.split(":").join(" "),
      selected: selectedColumns.join(","),
    });
  };

  return (
    <>
      <MultiSelect
        mb="md"
        label="Выберите колонки"
        placeholder="Выберите колонки"
        value={selectedColumns}
        onChange={setSelectedColumns}
        data={columns?.map((column) => ({
          value: column.accessor,
          label: column.title,
        }))}
      />

      <Button
        loading={isExporting}
        onClick={onExport}
        fullWidth
        disabled={isExporting}
      >
        Экспорт
      </Button>
    </>
  );
}

export const ExportModal = {
  id: MODAL_ID_EXPORT_REPORT,
  Component: ExportModalComponent,
} as const;
