import { Pagination as BSPagination } from 'react-bootstrap';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  pageSize?: number;
}

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  pageSize = 10,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const items = [];
  const maxVisible = 5;
  let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  const end = Math.min(totalPages, start + maxVisible - 1);
  start = Math.max(1, end - maxVisible + 1);

  for (let page = start; page <= end; page += 1) {
    items.push(
      <BSPagination.Item
        key={page}
        active={page === currentPage}
        onClick={() => onPageChange(page)}
      >
        {page}
      </BSPagination.Item>,
    );
  }

  const from = totalItems ? (currentPage - 1) * pageSize + 1 : undefined;
  const to = totalItems ? Math.min(currentPage * pageSize, totalItems) : undefined;

  return (
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3">
      {totalItems !== undefined && (
        <small className="text-muted">
          Showing {from}–{to} of {totalItems}
        </small>
      )}
      <BSPagination className="mb-0">
        <BSPagination.First disabled={currentPage === 1} onClick={() => onPageChange(1)} />
        <BSPagination.Prev
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
        />
        {items}
        <BSPagination.Next
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        />
        <BSPagination.Last
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(totalPages)}
        />
      </BSPagination>
    </div>
  );
}
