import { useState, useEffect } from "react";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RefreshCw,
  Inbox,
  X,
  Filter,
  AlertCircle,
} from "lucide-react";

const PAGE_LIMITS = [10, 20, 50, 100];

const buttonBase = `
  inline-flex! items-center! justify-center!
  h-9! w-9! min-w-9! p-0! rounded-[4px]!
  border-0! shadow-none! outline-none!
  focus-visible:ring-2! focus-visible:ring-slate-400!
  disabled:opacity-40! disabled:cursor-not-allowed!
  transition-colors
`;

const iconButtonClass = `${buttonBase}
  bg-transparent! text-slate-600!
  enabled:hover:bg-slate-100! enabled:hover:text-slate-900!
`;

const activePageClass = `${buttonBase}
  bg-[#111a35]! text-white! text-xs font-semibold
`;

const selectClass = `
  !rounded-[4px]
  !border !border-[#cbd5e1]
  !bg-[#f1f5f9]
  !px-3
  !text-sm
  !text-slate-700
  !shadow-none
  !outline-none
  focus:!border-slate-400
`;

const actionContainerClass = `
  flex flex-wrap items-center gap-1.5
  [&_button]:!inline-flex
  [&_button]:!items-center
  [&_button]:!justify-center
  [&_button]:!h-8
  [&_button]:!w-8
  [&_button]:!min-w-8
  [&_button]:!p-0
  [&_button]:!rounded-[4px]
  [&_button]:!gap-0
  [&_button]:!shadow-none
  [&_button]:!border-0
  
  
  [&_button_svg]:!w-4
  [&_button_svg]:!h-4
  [&_a]:!inline-flex
  [&_a]:!items-center
  [&_a]:!justify-center
  [&_a]:!h-8
  [&_a]:!w-8
  [&_a]:!p-0
  [&_a]:!border-0
  
  
  [&_a_svg]:!w-4
  [&_a_svg]:!h-4
`;

export default function DataTable({
  columns,
  load,
  filters = [],
  refresh = 0,
  onRowClick,
  dateRange = false,
  dateLabel = "Date",
  customFilters = [], customValues = {}, onCustomFilterChange, onClearCustomFilters, onExport,
}) {
  const [search, S] = useState("");
  const [query, Q] = useState("");
  const [status, F] = useState("");
  const [page, P] = useState(1);
  const [limit, L] = useState(20);
  const [dateFrom, DF] = useState("");
  const [dateTo, DT] = useState("");

  const [data, D] = useState({
    rows: [],
    total: 0,
  });

  const [loading, B] = useState(true);
  const [error, E] = useState("");
  const [revision, R] = useState(0);

  const customKey = JSON.stringify(customValues);
  const exportQuery = {search:query,status,...(dateRange?{dateFrom,dateTo}:{}),...customValues};

  // ==========================================
  // SEARCH DEBOUNCE
  // ==========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      Q(search);
      P(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  // ==========================================
  // FETCH RECORDS
  // ==========================================

  useEffect(() => {
    let live = true;

    if(dateRange && dateFrom && dateTo && dateFrom > dateTo){ B(false); E("Start date must be on or before end date."); D({rows:[],total:0}); return; }
    B(true);
    E("");

    Promise.resolve()
      .then(() =>
        load({
          search: query,
          status,
          page,
          limit,
          ...(dateRange ? {dateFrom,dateTo} : {}),
          ...JSON.parse(customKey),
        })
      )
      .then((result) => {
        if (!live) return;

        D({
          rows: Array.isArray(result?.rows)
            ? result.rows
            : [],
          total: Math.max(0, Number(result?.total) || 0),
        });
      })
      .catch((err) => {
        if (!live) return;

        E(err?.message || "Unable to load records.");

        D({
          rows: [],
          total: 0,
        });
      })
      .finally(() => {
        if (live) B(false);
      });

    return () => {
      live = false;
    };
  }, [query, status, page, limit, revision, refresh, load, dateRange, dateFrom, dateTo, customKey]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const max = Math.max(
    1,
    Math.ceil(data.total / limit)
  );

  useEffect(() => {
    if (!loading && !error && page > max) {
      P(max);
    }
  }, [max, page, loading, error]);

  const firstRecord = data.total
    ? Math.min((page - 1) * limit + 1, data.total)
    : 0;

  const lastRecord = Math.min(
    page * limit,
    data.total
  );

  const hasFilters = Boolean(search || status || dateFrom || dateTo || Object.values(customValues).some(Boolean));

  // ==========================================
  // HELPERS
  // ==========================================

  function clearFilters() {
    S("");
    Q("");
    F("");
    DF(""); DT("");
    onClearCustomFilters?.();
    P(1);
  }

  function refreshRecords() {
    R((x) => x + 1);
  }

  function changeLimit(value) {
    L(Number(value));
    P(1);
  }

  function isActionColumn(column) {
    const key = String(column.key || "").toLowerCase();
    const label = String(column.label || "").toLowerCase();

    if (column.action === false) return false;
    return (
      column.action === true ||
      key === "actions"
    );
  }

  function renderCell(column, row) {
    return column.render
      ? column.render(row)
      : String(row[column.key] ?? "—");
  }

  function handleRowClick(event, row) {
    if (!onRowClick) return;

    if (
      event.target.closest(
        "button,a,input,select,textarea,label,[role='button']"
      )
    ) {
      return;
    }

    onRowClick(row);
  }

  function handleRowKeyDown(event, row) {
    if (
      onRowClick &&
      event.target === event.currentTarget &&
      ["Enter", " "].includes(event.key)
    ) {
      event.preventDefault();
      onRowClick(row);
    }
  }

  const normalColumns = columns.filter(
    (column) => !isActionColumn(column)
  );

  const actionColumns = columns.filter(
    isActionColumn
  );

  // ==========================================
  // PAGINATION PAGE NUMBERS
  // ==========================================

  function getPageNumbers() {
    if (max <= 5) {
      return Array.from(
        { length: max },
        (_, index) => index + 1
      );
    }

    if (page <= 3) {
      return [1, 2, 3, 4, "end", max];
    }

    if (page >= max - 2) {
      return [
        1,
        "start",
        max - 3,
        max - 2,
        max - 1,
        max,
      ];
    }

    return [
      1,
      "start",
      page - 1,
      page,
      page + 1,
      "end",
      max,
    ];
  }

  // ==========================================
  // EMPTY STATE
  // ==========================================

  function EmptyState() {
    return (
      <div
        className="
          flex min-h-56 flex-col
          items-center justify-center
          gap-3 px-4 py-10 text-center
        "
      >
        <div
          className="
            flex h-14 w-14 items-center
            justify-center rounded-lg
            bg-slate-100 text-slate-400
          "
        >
          <Inbox size={27} strokeWidth={1.6} />
        </div>

        <strong className="text-sm font-semibold text-slate-800">
          No records found
        </strong>

        <span className="max-w-xs text-xs leading-5 text-slate-500">
          {hasFilters
            ? "Try clearing your search or filters."
            : "New records will appear here."}
        </span>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="
              !rounded-lg !border !border-slate-200
              !bg-white !px-3 !py-2
              !text-xs !font-medium !text-slate-600
              !shadow-none hover:!bg-slate-100
            "
          >
            Clear filters
          </button>
        )}
      </div>
    );
  }

  // ==========================================
  // MAIN COMPONENT
  // ==========================================

  return (
    <section
      className="
        @container
        w-full min-w-0
        rounded-lg border border-[#e1e6ef]
        bg-white overflow-hidden
      "
      aria-busy={loading}
    >
      {/* ======================================
          TOOLBAR
      ====================================== */}

      <div
        className="
          flex flex-col gap-3
          border-b border-slate-100
          p-2.5
          @min-[1050px]:flex-row @min-[1050px]:items-center
          @min-[1050px]:justify-between
        "
      >
        {/* Search */}

        <div
          className="
            relative flex w-full min-w-0
            items-center @min-[1050px]:max-w-[280px]
          "
        >
          <Search
            size={18}
            className="
              pointer-events-none absolute
              left-3 text-[#64748b]
            "
          />

          <input
            type="search"
            aria-label="Search records"
            placeholder="Search records..."
            value={search}
            onChange={(event) => S(event.target.value)}
            className="
              h-9! w-full! min-w-0!
              rounded-[4px]! border! border-[#cbd5e1]!
              bg-[#f1f5f9]! pl-10! pr-10!
              text-sm! text-[#25314a]!
              placeholder:text-[#64748b]!
              shadow-none! outline-none!
              hover:border-[#94a3b8]!
              focus:border-[#111a35]! focus:bg-white!
              focus:ring-1! focus:ring-[#111a35]/10!
              [&::-webkit-search-cancel-button]:hidden
              transition-colors
            "
          />

          {search && (
            <button
              type="button"
              aria-label="Clear search"
              title="Clear search"
              onClick={() => {
                S("");
                Q("");
                P(1);
              }}
              className="
                !absolute !right-2
                !flex !h-7 !w-7
                !items-center !justify-center
                !rounded-[4px] !border-0
                !bg-transparent !p-0
                !text-slate-400 !shadow-none
                hover:!bg-slate-200
              "
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Filters and refresh */}

        <div
          className="
            flex w-full flex-wrap items-center
            gap-2 @min-[1050px]:w-auto @min-[1050px]:justify-end
          "
        >
          {customFilters.map(f=><select key={f.key} aria-label={f.label} value={customValues[f.key]||''} onChange={e=>{P(1);onCustomFilterChange?.(f.key,e.target.value)}} className={`${selectClass} h-9! w-auto! max-w-full`}><option value="">{f.placeholder||f.label}</option>{(f.options||[]).map(x=><option key={typeof x==='object'?x.value:x} value={typeof x==='object'?x.value:x}>{typeof x==='object'?x.label:x}</option>)}</select>)}
          {filters.length > 0 && (
            <div
              className="
                relative flex min-w-0 flex-1
                items-center sm:flex-none
              "
            >
              <Filter
                size={14}
                className="
                  pointer-events-none
                  absolute left-3 text-slate-400
                "
              />

              <select
                aria-label="Filter status"
                value={status}
                onChange={(event) => {
                  F(event.target.value);
                  P(1);
                }}
                className={`
                  ${selectClass}
                  !h-9 !w-full !pl-9
                  sm:!w-auto
                `}
              >
                <option value="">All statuses</option>

                {filters.map((item) => {
                  const value =
                    typeof item === "object"
                      ? item.value
                      : item;

                  const label =
                    typeof item === "object"
                      ? item.label
                      : item;

                  return (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {dateRange && <div className="flex min-w-0 flex-wrap items-center gap-2 rounded border border-[#cbd5e1] bg-[#f1f5f9] px-2 py-1">
            <span className="text-xs font-medium text-[#45546d]">{dateLabel}</span>
            <label className="flex items-center gap-1 text-xs text-slate-600">From<input type="date" aria-label={`${dateLabel} from`} value={dateFrom} max={dateTo||undefined} onChange={e=>{DF(e.target.value);P(1)}} className="h-7 w-[126px] min-w-0 rounded bg-white px-1.5 text-xs text-[#25314a] focus:outline-[#111a35]"/></label>
            <label className="flex items-center gap-1 text-xs text-slate-600">To<input type="date" aria-label={`${dateLabel} to`} value={dateTo} min={dateFrom||undefined} onChange={e=>{DT(e.target.value);P(1)}} className="h-7 w-[126px] min-w-0 rounded bg-white px-1.5 text-xs text-[#25314a] focus:outline-[#111a35]"/></label>
          </div>}
          {hasFilters && (
            <button
              type="button"
              title="Clear filters"
              aria-label="Clear filters"
              onClick={clearFilters}
              className={iconButtonClass}
            >
              <X size={17} />
            </button>
          )}

          {onExport && <button type="button" disabled={loading||!!error||search!==query} onClick={()=>onExport(exportQuery)} className="inline-flex h-9 items-center gap-2 rounded bg-[#111a35] px-3 text-xs font-medium text-white">Export to Excel</button>}
          <button
            type="button"
            title="Refresh records"
            aria-label="Refresh records"
            onClick={refreshRecords}
            disabled={loading}
            className={iconButtonClass}
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
          </button>
        </div>
      </div>

      {/* ======================================
          ERROR MESSAGE
      ====================================== */}

      {error && (
        <div
          role="alert"
          className="
            m-3 flex flex-wrap items-center gap-2
            rounded-lg border border-red-200
            bg-red-50 px-3 py-3
            text-sm text-red-700 sm:m-4
          "
        >
          <AlertCircle size={18} className="shrink-0" />

          <span className="min-w-0 flex-1 break-words">
            {error}
          </span>

          <button
            type="button"
            onClick={refreshRecords}
            className="
              !border-0 !bg-transparent
              !p-1 !text-xs !font-semibold
              !text-red-700 !shadow-none
              hover:!underline
            "
          >
            Retry
          </button>
        </div>
      )}

      {/* ======================================
          DESKTOP TABLE
          Uses available container width
      ====================================== */}

      <div
        className="
          hidden w-full min-w-0 overflow-x-auto
          @min-[900px]:block
        "
      >
        <table
          className="
            !w-full !min-w-0
            !table-auto !border-collapse
            !text-left !text-sm
          "
        >
          <thead>
            <tr className="!bg-[#111a35]">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  style={{
                    width: isActionColumn(column) ? (column.width || "100px") : column.width,
                  }}
                  className={`
                    !border-0 !bg-[#111a35]
                    !px-3 !py-2.5
                    !text-[11px] !font-semibold
                    !uppercase !tracking-[.035em]
                    !text-white
                    !whitespace-nowrap
                    !break-normal
                    ${
                      isActionColumn(column)
                        ? "!text-center !whitespace-nowrap !break-normal !px-2"
                        : "!text-left"
                    }
                  `}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              Array.from(
                { length: Math.min(limit, 6) },
                (_, index) => (
                  <tr key={`skeleton-${index}`}>
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className="!px-3 !py-4"
                      >
                        <div
                          className="
                            h-4 w-full max-w-28
                            animate-pulse rounded
                            bg-slate-100
                          "
                        />
                      </td>
                    ))}
                  </tr>
                )
              )
            ) : data.rows.length ? (
              data.rows.map((row, index) => (
                <tr
                  key={row.id ?? row.code ?? index}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={(event) =>
                    handleRowClick(event, row)
                  }
                  onKeyDown={(event) =>
                    handleRowKeyDown(event, row)
                  }
                  className={`
                    odd:!bg-white even:!bg-[#fafbfd]
                    transition-colors
                    hover:!bg-[#eef2f8]
                    focus-visible:!outline
                    focus-visible:!outline-2
                    focus-visible:!outline-slate-300
                    ${
                      onRowClick
                        ? "cursor-pointer"
                        : ""
                    }
                  `}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className="
                        !min-w-0
                        !px-3 !py-2
                        !align-middle
                        !text-[13px] !text-[#25314a]
                        !whitespace-normal
                        !break-words
                        [overflow-wrap:anywhere]
                      "
                    >
                      {isActionColumn(column) ? (
                        <div
                          className={`
                            ${actionContainerClass}
                            justify-center
                          `}
                        >
                          {renderCell(column, row)}
                        </div>
                      ) : (
                        <div className="min-w-0 [overflow-wrap:anywhere]">
                          {renderCell(column, row)}
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length}>
                  {!error && <EmptyState />}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ======================================
          RESPONSIVE CARD VIEW
          Mobile / Tablet / Narrow containers
      ====================================== */}

      <div
        className="
          block p-3 sm:p-4
          @min-[900px]:hidden
        "
      >
        {loading ? (
          <div
            className="
              grid grid-cols-1 gap-3
              @min-[560px]:grid-cols-2
            "
          >
            {Array.from(
              { length: Math.min(limit, 4) },
              (_, index) => (
                <div
                  key={`card-skeleton-${index}`}
                  className="
                    space-y-4 rounded-lg
                    border border-slate-200 p-4
                  "
                >
                  {[1, 2, 3, 4].map((item) => (
                    <div
                      key={item}
                      className="flex justify-between gap-4"
                    >
                      <div className="h-3 w-16 animate-pulse rounded bg-slate-100" />

                      <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        ) : data.rows.length ? (
          <div
            className="
              grid grid-cols-1 gap-3
              @min-[560px]:grid-cols-2
            "
          >
            {data.rows.map((row, index) => (
              <div
                key={row.id ?? row.code ?? index}
                tabIndex={onRowClick ? 0 : undefined}
                onClick={(event) =>
                  handleRowClick(event, row)
                }
                onKeyDown={(event) =>
                  handleRowKeyDown(event, row)
                }
                className={`
                  flex min-w-0 flex-col
                  overflow-hidden rounded-lg
                  border border-slate-200
                  bg-white
                  transition-colors
                  hover:border-slate-300
                  focus-visible:outline
                  focus-visible:outline-2
                  focus-visible:outline-slate-300
                  ${
                    onRowClick
                      ? "cursor-pointer"
                      : ""
                  }
                `}
              >
                {/* Record header */}

                <div
                  className="
                    flex min-w-0 items-center
                    justify-between gap-3
                    border-b border-slate-100
                    bg-slate-50 px-3 py-3
                  "
                >
                  <span
                    className="
                      text-[10px] font-semibold
                      uppercase tracking-wider
                      text-slate-500
                    "
                  >
                    Record #
                    {(page - 1) * limit + index + 1}
                  </span>
                </div>

                {/* Record fields */}

                <div className="flex-1 divide-y divide-slate-100 px-3">
                  {normalColumns.map((column) => (
                    <div
                      key={column.key}
                      className="
                        grid min-w-0
                        grid-cols-[minmax(0,40%)_minmax(0,1fr)]
                        items-start gap-3 py-3
                      "
                    >
                      <span
                        className="
                          min-w-0 text-[11px]
                          font-medium text-slate-500
                          [overflow-wrap:anywhere]
                        "
                      >
                        {column.label}
                      </span>

                      <div
                        className="
                          min-w-0 text-right
                          text-xs font-medium
                          text-slate-800
                          [overflow-wrap:anywhere]
                        "
                      >
                        {renderCell(column, row)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Card actions */}

                {actionColumns.length > 0 && (
                  <div
                    className="
                      flex flex-wrap items-center
                      justify-between gap-2
                      border-t border-slate-100
                      bg-slate-50/60 px-3 py-2.5
                    "
                  >
                    <span
                      className="
                        text-[10px] font-semibold
                        uppercase tracking-wider
                        text-slate-500
                      "
                    >
                      Actions
                    </span>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {actionColumns.map((column) => (
                        <div
                          key={column.key}
                          className={actionContainerClass}
                        >
                          {renderCell(column, row)}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          !error && <EmptyState />
        )}
      </div>

      {/* ======================================
          RESPONSIVE PAGINATION
      ====================================== */}

      <div
        className="
          flex flex-col gap-3
          border-t border-slate-100
          p-3
          @min-[700px]:flex-row
          @min-[700px]:items-center
          @min-[700px]:justify-between
        "
      >
        {/* Record count and page limit */}

        <div
          className="
            flex flex-wrap items-center
            justify-between gap-3
            text-xs text-slate-500
          "
        >
          <span className="whitespace-nowrap">
            Showing{" "}
            <strong className="font-semibold text-slate-700">
              {firstRecord}–{lastRecord}
            </strong>{" "}
            of{" "}
            <strong className="font-semibold text-slate-700">
              {data.total.toLocaleString()}
            </strong>
          </span>

          <label className="flex shrink-0 items-center gap-2">
            <span>Rows</span>

            <select
              aria-label="Rows per page"
              value={limit}
              onChange={(event) =>
                changeLimit(event.target.value)
              }
              className={`
                ${selectClass}
                !h-8 !w-auto !px-2
                !text-xs
              `}
            >
              {PAGE_LIMITS.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Navigation controls */}

        <div
          className="
            flex min-w-0 flex-wrap
            items-center justify-center gap-1.5
            @min-[700px]:justify-end
          "
        >
          {/* First page */}

          <button
            type="button"
            title="First page"
            aria-label="First page"
            disabled={page <= 1 || loading}
            onClick={() => P(1)}
            className={iconButtonClass}
          >
            <ChevronsLeft size={17} />
          </button>

          {/* Previous page */}

          <button
            type="button"
            title="Previous page"
            aria-label="Previous page"
            disabled={page <= 1 || loading}
            onClick={() =>
              P((value) => Math.max(1, value - 1))
            }
            className={iconButtonClass}
          >
            <ChevronLeft size={17} />
          </button>

          {/* Compact mobile page indicator */}

          <span
            className="
              min-w-16 whitespace-nowrap
              px-2 text-center text-xs
              font-medium text-slate-600
              @min-[700px]:hidden
            "
          >
            {page} / {max}
          </span>

          {/* Desktop page numbers */}

          <div
            className="
              hidden items-center gap-1
              @min-[700px]:flex
            "
          >
            {getPageNumbers().map((value) =>
              typeof value === "number" ? (
                <button
                  key={value}
                  type="button"
                  aria-label={`Page ${value}`}
                  aria-current={
                    page === value ? "page" : undefined
                  }
                  disabled={loading}
                  onClick={() => P(value)}
                  className={`
                    ${page === value ? activePageClass : iconButtonClass}
                    text-xs font-medium
                  `}
                >
                  {value}
                </button>
              ) : (
                <span
                  key={value}
                  className="
                    px-1 text-xs text-slate-400
                  "
                >
                  ...
                </span>
              )
            )}
          </div>

          {/* Next page */}

          <button
            type="button"
            title="Next page"
            aria-label="Next page"
            disabled={page >= max || loading}
            onClick={() =>
              P((value) => Math.min(max, value + 1))
            }
            className={iconButtonClass}
          >
            <ChevronRight size={17} />
          </button>

          {/* Last page */}

          <button
            type="button"
            title="Last page"
            aria-label="Last page"
            disabled={page >= max || loading}
            onClick={() => P(max)}
            className={iconButtonClass}
          >
            <ChevronsRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}