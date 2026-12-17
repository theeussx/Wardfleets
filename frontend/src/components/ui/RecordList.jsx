import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Btn, Table } from './index.jsx';

const PAGE_SIZE = 15;
const collator = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });

export default function RecordList({ label, cols, rows, renderRow, renderCard, sortValues }) {
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState(null);
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages - 1);
  const start = currentPage * PAGE_SIZE;
  const changeSort = (column, direction) => {
    setSort({ column, direction });
    setPage(0);
  };
  const ordered = sort
    ? [...rows].sort((left, right) => {
        const value = sortValues[sort.column];
        const first = value(left);
        const second = value(right);
        if (first == null || first === '') return second == null || second === '' ? 0 : 1;
        if (second == null || second === '') return -1;
        const difference =
          typeof first === 'number' && typeof second === 'number'
            ? first - second
            : collator.compare(first, second);
        return sort.direction === 'ascending' ? difference : -difference;
      })
    : rows;
  const visible = ordered.slice(start, start + PAGE_SIZE);

  return (
    <section className="record-list" aria-label={label}>
      <label className="mobile-sort">
        Ordenar por
        <select
          className="field-control"
          value={sort ? sort.column + ':' + sort.direction : ''}
          onChange={(event) => {
            if (!event.target.value) {
              setSort(null);
              setPage(0);
              return;
            }
            const [column, direction] = event.target.value.split(':');
            changeSort(Number(column), direction);
          }}
        >
          <option value="">Ordem padrão</option>
          {cols.map(
            (col, index) =>
              sortValues[index] && (
                <optgroup key={col} label={col}>
                  <option value={index + ':ascending'}>{col}, crescente</option>
                  <option value={index + ':descending'}>{col}, decrescente</option>
                </optgroup>
              ),
          )}
        </select>
      </label>
      <div className="desktop-table">
        <Table
          label={label}
          cols={cols}
          rows={visible}
          renderRow={renderRow}
          sortable={sortValues}
          sort={sort}
          onSort={(index) =>
            changeSort(
              index,
              sort?.column === index && sort.direction === 'ascending' ? 'descending' : 'ascending',
            )
          }
        />
      </div>
      <div className="mobile-cards">{visible.map(renderCard)}</div>
      <footer className="list-pagination">
        <p className="muted numeric" role="status">
          {start + 1}–{Math.min(start + PAGE_SIZE, rows.length)} de {rows.length}
        </p>
        {totalPages > 1 && (
          <div className="row-actions">
            <Btn
              size="sm"
              variant="secondary"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 0}
            >
              <ChevronLeft size={16} aria-hidden="true" /> Anterior
            </Btn>
            <Btn
              size="sm"
              variant="secondary"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage + 1 === totalPages}
            >
              Próxima <ChevronRight size={16} aria-hidden="true" />
            </Btn>
          </div>
        )}
      </footer>
    </section>
  );
}
