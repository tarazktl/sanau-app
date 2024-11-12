import { getAttachments } from "@/entities/meter-attachment/api/meter-attachment-api";
import {
  METER_ATTACHMENT_DATE_FROM,
  METER_ATTACHMENT_DATE_TO,
} from "@/entities/meter-attachment/lib/date-query";
import { StyledDataTable, TReactFC } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { parseAsInteger, useQueryState } from "nuqs";
import { useDrawerStore } from "../lib/drawer-store";
import { useGetDocumentsColumns } from "../lib/use-get-documents-column";

export const DocumentTable: TReactFC = () => {
  const [dataFrom] = useQueryState(METER_ATTACHMENT_DATE_FROM, {
    defaultValue: new Date(
      new Date().setMonth(new Date().getMonth() - 1)
    ).toISOString(),
  });
  const [dateTo] = useQueryState(METER_ATTACHMENT_DATE_TO, {
    defaultValue: new Date().toISOString(),
  });
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(0));
  const { type } = useDrawerStore();
  const [selectedActiveMeterId] = useQueryState("activeSelectedMeter");

  const { data } = useQuery({
    queryKey: ["document-table", type],
    queryFn: () =>
      getAttachments({
        id: selectedActiveMeterId as string,
        fromDate: dataFrom,
        toDate: dateTo,
        type: type,
        page: page,
      }),
  });

  const columns = useGetDocumentsColumns();

  return (
    <>
      <StyledDataTable
        page={page + 1}
        //setPage={setPage}
        onPageChange={(page) => setPage(page - 1)}
        totalRecords={data?.totalElements}
        columns={columns}
        style={{
          height: "calc(100vh - 140px)",
        }}
        withBorder
        records={data?.content}
      />
    </>
  );
};
