import { useQuery } from "@tanstack/react-query";
import { getFolderStructure } from "../api/meter-management-api";

export const useRootFolderStructureMeters = ({
  searchText,
  parentId,
  deviceTypeCode,
}: {
  searchText: string;
  parentId: string | null;
  deviceTypeCode: string;
}) => {
  const query = useQuery({
    queryKey: ["rootStructureMeters", deviceTypeCode],
    queryFn: () =>
      getFolderStructure({
        //searchText: searchText,
        deviceTypeCode,
      }),
    enabled: searchText.length === 0 && deviceTypeCode.length > 0,
  });

  return query;
};
