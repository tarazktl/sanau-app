export type DeviceType = {
  code: "USPD";
  id: "1a2b3c4d-5e6f-7g8h-9i0j-1k2l3m4n5o6p";
  meterType: "electric";
  title: "УСПД";
  type: "concentrator";
};

type FolderType = {
  title: string;
};
type ConcentratorType = {
  ip: string;
  port: string;
};

export type FolderStructure = {
  deviceTypeCode: string;
  id: string;
  parentId: string | null;
  type: "folder" | "concentrator";
  hasChildren: boolean;
  detail: any;
};
