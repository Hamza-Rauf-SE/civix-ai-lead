export class PaginationDto {
  pageNo: number;
  pageSize: number;
}

export class Paginate extends PaginationDto {
  offset: number;
  limit: number;
}

export class PaginationResponse {
  meta: Meta;
}

export class Meta {
  count: number;
  page: number;
  size: number;
  pages: number;
}

export const getPaginated = (pageNo: number, pageSize: number): Paginate => {
  return {
    offset: (pageNo - 1) * pageSize,
    limit: pageSize,
    pageSize: pageSize,
    pageNo: pageNo
  };
};
