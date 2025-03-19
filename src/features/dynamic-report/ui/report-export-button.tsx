import { TReactFC } from "@/shared/types/react";
import { Button } from "@mantine/core";

type ReportExportButtonProps = {
  reportId: string;
};

export const ReportExportButton: TReactFC<ReportExportButtonProps> = ({
  reportId,
}) => {
  return <Button>Экспорт</Button>;
};
