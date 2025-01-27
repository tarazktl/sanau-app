export type MonitoringList = {
  meterId: string;
  name: string;
  serialNumber: null | string;
  type: string;
  data: {
    date: string;
    meterData: {
      date: string;
      parentDate: string;
      qtyOfCorrectData: number;
      qtyOfInvalidData: number;
      qtyOfUnreadData: number;
      time: string;
      indicationDayPercentageInfo: {
        date: string;
        info: string;
        time: string;
      };
    }[];
  }[];
};
