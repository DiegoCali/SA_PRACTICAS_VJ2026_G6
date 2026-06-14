import { PaginationParams } from './pagination.dto';

const DEFAULT_PAGE = 1;
const DEFAULT_PER_PAGE = 10;
const MAX_PER_PAGE = 100;

export function parsePaginationParams(
  page?: number | null,
  perPage?: number | null,
): PaginationParams {
  const p = Math.max(
    1,
    Number.isFinite(page) ? (page as number) : DEFAULT_PAGE,
  );
  const pp = Math.min(
    MAX_PER_PAGE,
    Math.max(1, Number.isFinite(perPage) ? (perPage as number) : DEFAULT_PER_PAGE),
  );
  return { page: p, perPage: pp };
}

export function toSkip(params: PaginationParams): number {
  return (params.page - 1) * params.perPage;
}

export function toTotalPages(total: number, perPage: number): number {
  return Math.ceil(total / perPage);
}
