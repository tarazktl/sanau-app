export type BaseQueryResponse<
  ResponseContentType,
  resultKey extends string = "data"
> = {
  elementsSize: number;
  hasNext: boolean;
  page: number;
  size: number;
  totalElementsOnPage: number;
  totalElements: number;
  totalPage: number;
  numberOfElements: number;
  hasPrimaryEnergy?: boolean;
} & {
  [key in resultKey]: ResponseContentType[];
};

interface IPageble {
  offset: 0;
  pageNumber: 0;
  pageSize: 10;
  paged: boolean;
  unpaged: boolean;
  sort: ISort;
}

interface ISort {
  empty: boolean;
  sorted: boolean;
  unsorted: boolean;
}

export interface IPagination {
  page: number;
  size?: number;
}

export type SortState = {
  columnAccessor: string;
  direction: "desc" | "asc";
};
