import { getAttachments } from "@/entities/meter-attachment/api/meter-attachment-api";
import {
  METER_ATTACHMENT_DATE_FROM,
  METER_ATTACHMENT_DATE_TO,
} from "@/entities/meter-attachment/lib/date-query";
import { StyledDataTable, TReactFC } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { parseAsInteger, useQueryState } from "nuqs";
import { useDrawerStore } from "../lib/drawer-store";
import { useGetImagesColumns } from "../lib/use-get-images-column";

export const ImageTable: TReactFC = () => {
  const [dataFrom] = useQueryState(METER_ATTACHMENT_DATE_FROM);
  const [dateTo] = useQueryState(METER_ATTACHMENT_DATE_TO);
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const { type } = useDrawerStore();
  const [selectedActiveMeterId] = useQueryState("activeSelectedMeter");

  const { data } = useQuery({
    queryKey: ["image-table", type],
    queryFn: () =>
      getAttachments({
        id: selectedActiveMeterId as string,
        fromDate: dataFrom,
        toDate: dateTo,
        type: type,
        page: page,
      }),
  });

  const columns = useGetImagesColumns();

  return (
    <>
      <StyledDataTable
        page={page + 1}
        //setPage={setPage}
        onPageChange={(page) => setPage(page - 1)}
        columns={columns}
        totalRecords={data?.totalElements}
        style={{
          height: "calc(100vh - 140px)",
        }}
        withBorder
        records={data?.content}
      />
    </>
  );
};
