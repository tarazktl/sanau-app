import { ACTIVE_SELECTED_METER_ID, PAGE_SIZE, StyledDataTable, TReactFC } from "@/shared";
import { Button, Drawer, Grid, Group } from "@mantine/core";
import { useDrawerStore } from "../lib/drawer-store";
import { parseAsInteger, parseAsString, useQueryState, useQueryStates } from "nuqs";
import { getMeterEvent } from "@/entities/meter-event/api/meter-event.api";
import { useQuery } from "@tanstack/react-query";
import { useMeterEventColumn } from "../lib/use-meter-event-column";


interface EventDrawerProps {
  deviceType: string;
  
}   

export const EventDrawer: TReactFC<EventDrawerProps> = ({ deviceType }) => {
  const {  eventDrawerOpened, closeEventDrawer } = useDrawerStore();

  const [queryParams, setQueryParams] = useQueryStates({
    activeSelectedMeterId: parseAsString,
    meterEventPage: parseAsInteger.withDefault(0),
  });



  const columns = useMeterEventColumn();

  const { data, isLoading } = useQuery({
    queryKey: ["meter-event", ...Object.values(queryParams)],
    queryFn: () => getMeterEvent({
      size: PAGE_SIZE,
      meterId: queryParams.activeSelectedMeterId ?? "",
      deviceType: deviceType,
      page: queryParams.meterEventPage ?? 0,
    }),
  });

 

  return (
    <>
      <Drawer
        size="xl"
        position="right"
        opened={eventDrawerOpened}
        onClose={closeEventDrawer}
        title="Журнал событий"
      >
         <StyledDataTable
        page={queryParams.meterEventPage + 1}
       
        recordsPerPage={PAGE_SIZE}
        onPageChange={(page) => {
          setQueryParams({
            ...queryParams,
            meterEventPage: page - 1,
          });
        }}
        totalRecords={data?.totalElements}
        columns={columns}
        style={{
          height: "calc(100vh - 140px)",
        }}
        withBorder
        records={data?.content}
      />
       
       
      </Drawer>
    </>
  );
};
