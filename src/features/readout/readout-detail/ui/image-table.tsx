import { getAttachments } from "@/entities/meter-attachment/api/meter-attachment-api";
import {
  METER_ATTACHMENT_DATE_FROM,
  METER_ATTACHMENT_DATE_TO,
} from "@/entities/meter-attachment/lib/date-query";
import {
  ACTIVE_SELECTED_METER_ID,
  PAGE_SIZE,
  StyledDataTable,
  TReactFC,
} from "@/shared";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { parseAsInteger, useQueryState } from "nuqs";
import { useDrawerStore } from "../lib/drawer-store";
import { useGetImagesColumns } from "../lib/use-get-images-column";

export const ImageTable: TReactFC = () => {
  const [dataFrom] = useQueryState(METER_ATTACHMENT_DATE_FROM, {
    defaultValue: new Date(
      new Date().setMonth(new Date().getMonth() - 1)
    ).toISOString(),
  });
  const [dateTo] = useQueryState(METER_ATTACHMENT_DATE_TO, {
    defaultValue: new Date().toISOString(),
  });
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const { type } = useDrawerStore();
  const [activeSelectedMeterId] = useQueryState(ACTIVE_SELECTED_METER_ID);

  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["image-table", activeSelectedMeterId],
    queryFn: () =>
      getAttachments({
        id: activeSelectedMeterId as string,
        fromDate: dataFrom,
        toDate: dateTo,
        type: 'img',
        page: page,
      }),
  });

  console.log("data = ", data);

  const columns = useGetImagesColumns();

  return (
    <>
      <StyledDataTable
        page={page + 1}
        //setPage={setPage}
        recordsPerPage={PAGE_SIZE}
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
