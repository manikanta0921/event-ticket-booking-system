import Pagination from '../ui/Pagination'

export default function EventPagination({ page, totalPages, onPageChange }) {
  return <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
}
