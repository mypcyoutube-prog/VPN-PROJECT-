import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function DataTable({
  columns,
  data,
  loading = false,
  emptyMessage = 'No records found',
  rowKey = 'id',
  selectedIds = [],
  onSelect,
}) {
  const selectable = Boolean(onSelect);
  const allSelected = data.length > 0 && data.every((row) => selectedIds.includes(row[rowKey]));

  const toggleAll = () => {
    if (!onSelect) return;
    onSelect(allSelected ? [] : data.map((row) => row[rowKey]));
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {selectable && (
            <TableHead className="w-10">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleAll}
                className="h-4 w-4 accent-primary"
                aria-label="Select all rows"
              />
            </TableHead>
          )}
          {columns.map((column) => (
            <TableHead key={column.key}>{column.header}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading &&
          Array.from({ length: 5 }).map((_, index) => (
            <TableRow key={`skeleton-${index}`}>
              {selectable && (
                <TableCell>
                  <Skeleton className="h-4 w-4" />
                </TableCell>
              )}
              {columns.map((column) => (
                <TableCell key={column.key}>
                  <Skeleton className="h-4 w-24" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        {!loading && data.length === 0 && (
          <TableRow>
            <TableCell
              colSpan={columns.length + (selectable ? 1 : 0)}
              className="h-24 text-center text-muted-foreground"
            >
              {emptyMessage}
            </TableCell>
          </TableRow>
        )}
        {!loading &&
          data.map((row) => (
            <TableRow key={row[rowKey]} data-state={selectedIds.includes(row[rowKey]) ? 'selected' : undefined}>
              {selectable && (
                <TableCell>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(row[rowKey])}
                    onChange={() =>
                      onSelect(
                        selectedIds.includes(row[rowKey])
                          ? selectedIds.filter((id) => id !== row[rowKey])
                          : [...selectedIds, row[rowKey]]
                      )
                    }
                    className="h-4 w-4 accent-primary"
                    aria-label={`Select row ${row[rowKey]}`}
                  />
                </TableCell>
              )}
              {columns.map((column) => (
                <TableCell key={column.key}>
                  {column.render ? column.render(row) : row[column.key]}
                </TableCell>
              ))}
            </TableRow>
          ))}
      </TableBody>
    </Table>
  );
}
