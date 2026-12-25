import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Receipt, RotateCcw, Search, Tags, Trash2 } from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import { fetchTransactions } from '../api/budgetApi';
import { formatCurrency, formatDate } from '../utils/constants';
import MonthYearSelector from '../components/MonthYearSelector';
import TransactionModal from '../components/TransactionModal';
import CategoryModal from '../components/CategoryModal';
import { TableSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';

const Transactions = () => {
  const { categories, selectedMonth, selectedYear, removeTransaction } = useBudget();

  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('date_desc');

  const [items, setItems] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState('');

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [deletingTx, setDeletingTx] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput.trim()), 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const usingCustomRange = Boolean(startDate || endDate);

  const loadFilteredTransactions = useCallback(async () => {
    if (startDate && endDate && startDate > endDate) {
      setListError('Start date cannot be after end date.');
      setItems([]);
      setLoadingList(false);
      return;
    }

    setLoadingList(true);
    setListError('');
    try {
      const params = { sortBy };
      if (typeFilter !== 'all') params.type = typeFilter;
      if (categoryFilter) params.categoryId = categoryFilter;
      if (debouncedSearch) params.search = debouncedSearch;

      if (usingCustomRange) {
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
      } else {
        params.month = selectedMonth;
        params.year = selectedYear;
      }

      const data = await fetchTransactions(params);
      setItems(data.transactions || []);
    } catch (err) {
      setListError(err.response?.data?.message || 'Failed to load transactions.');
    } finally {
      setLoadingList(false);
    }
  }, [
    typeFilter,
    categoryFilter,
    debouncedSearch,
    startDate,
    endDate,
    usingCustomRange,
    selectedMonth,
    selectedYear,
    sortBy,
  ]);

  useEffect(() => {
    loadFilteredTransactions();
  }, [loadFilteredTransactions]);

  const filteredCategories = useMemo(() => {
    if (typeFilter === 'all') return categories;
    return categories.filter((c) => c.type === typeFilter);
  }, [categories, typeFilter]);

  const hasActiveFilters =
    typeFilter !== 'all' ||
    Boolean(categoryFilter) ||
    Boolean(searchInput) ||
    usingCustomRange ||
    sortBy !== 'date_desc';

  const resetFilters = () => {
    setTypeFilter('all');
    setCategoryFilter('');
    setSearchInput('');
    setDebouncedSearch('');
    setStartDate('');
    setEndDate('');
    setSortBy('date_desc');
  };

  const filteredSummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of items) {
      if (tx.type === 'income') income += tx.amount;
      else expense += tx.amount;
    }
    return { income, expense, count: items.length };
  }, [items]);

  const openAdd = () => {
    setEditingTx(null);
    setTxModalOpen(true);
  };

  const openEdit = (tx) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingTx) return;
    setDeleting(true);
    try {
      await removeTransaction(deletingTx._id);
      toast.success('Entry deleted');
      setDeletingTx(null);
      await loadFilteredTransactions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete entry.');
      setDeletingTx(null);
    } finally {
      setDeleting(false);
    }
  };

  const controlClass =
    'w-full rounded-md border border-[#E4E4DF] bg-white px-2.5 py-1.5 text-[13px] text-[#141413] focus:border-[#141413] focus:outline-none focus:ring-2 focus:ring-[#141413]/10';

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-[#E4E4DF] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-[#141413]">
            Transactions
          </h1>
          <p className="mt-0.5 text-[13.5px] text-[#5C5C57]">
            Search, filter, and reconcile your income and expense entries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!usingCustomRange && <MonthYearSelector />}
          <button
            type="button"
            onClick={() => setCatModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4DF] bg-white px-3 py-1.5 text-[13px] font-medium text-[#141413] transition-colors hover:bg-[#F0F0EC] cursor-pointer"
          >
            <Tags className="h-3.5 w-3.5" />
            Categories
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3.5 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#2A2A27] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            New entry
          </button>
        </div>
      </header>

      {/* Filter Bar */}
      <section className="space-y-3 rounded-lg border border-[#E4E4DF] bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="inline-flex w-fit rounded-md border border-[#E4E4DF] bg-[#F6F6F4] p-0.5">
            {[
              { id: 'all', label: 'All' },
              { id: 'income', label: 'Income' },
              { id: 'expense', label: 'Expense' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setTypeFilter(tab.id);
                  setCategoryFilter('');
                }}
                className={`rounded-[5px] px-3 py-1 text-[12.5px] font-medium transition-colors cursor-pointer ${
                  typeFilter === tab.id
                    ? 'bg-white text-[#141413] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#5C5C57] hover:text-[#141413]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 lg:max-w-xs">
            <Search className="pointer-events-none absolute inset-y-0 left-3 my-auto h-3.5 w-3.5 text-[#8C8C85]" />
            <input
              type="text"
              aria-label="Search transactions"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search description or category…"
              className="w-full rounded-md border border-[#E4E4DF] bg-white py-1.5 pl-8 pr-3 text-[13px] text-[#141413] placeholder:text-[#A1A19B] focus:border-[#141413] focus:outline-none focus:ring-2 focus:ring-[#141413]/10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="filter-cat" className="mb-1 block text-[11.5px] font-medium text-[#8C8C85]">
              Category
            </label>
            <select
              id="filter-cat"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={controlClass}
            >
              <option value="">All categories</option>
              {filteredCategories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-from" className="mb-1 block text-[11.5px] font-medium text-[#8C8C85]">
              From date
            </label>
            <input
              id="filter-from"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={controlClass}
            />
          </div>

          <div>
            <label htmlFor="filter-to" className="mb-1 block text-[11.5px] font-medium text-[#8C8C85]">
              To date
            </label>
            <input
              id="filter-to"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={controlClass}
            />
          </div>

          <div>
            <label htmlFor="filter-sort" className="mb-1 block text-[11.5px] font-medium text-[#8C8C85]">
              Sort order
            </label>
            <select
              id="filter-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={controlClass}
            >
              <option value="date_desc">Date (Newest first)</option>
              <option value="date_asc">Date (Oldest first)</option>
              <option value="amount_desc">Amount (High to low)</option>
              <option value="amount_asc">Amount (Low to high)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0F0EC] pt-3 text-[12px] text-[#5C5C57]">
          <div className="flex flex-wrap items-center gap-4 tabular-nums">
            <span>
              <strong className="font-semibold text-[#141413]">{filteredSummary.count}</strong>{' '}
              {filteredSummary.count === 1 ? 'entry' : 'entries'}
            </span>
            <span>
              In:{' '}
              <strong className="font-semibold text-[#15803D]">
                {formatCurrency(filteredSummary.income)}
              </strong>
            </span>
            <span>
              Out:{' '}
              <strong className="font-semibold text-[#141413]">
                {formatCurrency(filteredSummary.expense)}
              </strong>
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-medium text-[#141413] underline underline-offset-2 hover:text-[#5C5C57] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset filters
            </button>
          )}
        </div>
      </section>

      {listError && (
        <div className="flex items-center justify-between gap-3 rounded-md border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-[13px] text-[#BE123C]">
          <span>{listError}</span>
          <button
            type="button"
            onClick={loadFilteredTransactions}
            className="rounded border border-[#FECDD3] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#BE123C] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loadingList ? (
        <TableSkeleton />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title={hasActiveFilters ? 'No matching entries' : 'No entries for this period'}
          description={
            hasActiveFilters
              ? 'Adjust or reset your search query, category, or date range.'
              : 'Click "New entry" to log an income or expense transaction.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-md border border-[#E4E4DF] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#141413] hover:bg-[#F0F0EC] cursor-pointer"
              >
                Reset filters
              </button>
            ) : null
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-lg border border-[#E4E4DF] bg-white md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead className="border-b border-[#E4E4DF] bg-[#FAF9F7] text-[11.5px] font-medium uppercase tracking-[0.04em] text-[#8C8C85]">
                  <tr>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Description</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0EC]">
                  {items.map((tx) => {
                    const isIncome = tx.type === 'income';
                    return (
                      <tr key={tx._id} className="transition-colors hover:bg-[#FAF9F7]">
                        <td className="whitespace-nowrap px-5 py-3 tabular-nums text-[#5C5C57]">
                          {formatDate(tx.date)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3">
                          <span className="inline-flex items-center gap-2 font-medium text-[#141413]">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: tx.categoryId?.color || '#5C5C57' }}
                            />
                            {tx.categoryId?.name || 'Uncategorized'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-[#5C5C57]">
                          {tx.description || <span className="text-[#B8B8B0]">—</span>}
                        </td>
                        <td
                          className={`whitespace-nowrap px-5 py-3 text-right font-medium tabular-nums ${
                            isIncome ? 'text-[#15803D]' : 'text-[#141413]'
                          }`}
                        >
                          {isIncome ? '+' : '−'}
                          {formatCurrency(tx.amount)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-0.5">
                            <button
                              type="button"
                              aria-label="Edit transaction"
                              onClick={() => openEdit(tx)}
                              className="rounded p-1.5 text-[#8C8C85] transition-colors hover:bg-[#EAEAE5] hover:text-[#141413] cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Delete transaction"
                              onClick={() => setDeletingTx(tx)}
                              className="rounded p-1.5 text-[#8C8C85] transition-colors hover:bg-[#FFF1F2] hover:text-[#BE123C] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Stacked List */}
          <div className="divide-y divide-[#E4E4DF] overflow-hidden rounded-lg border border-[#E4E4DF] bg-white md:hidden">
            {items.map((tx) => {
              const isIncome = tx.type === 'income';
              return (
                <div key={tx._id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: tx.categoryId?.color || '#5C5C57' }}
                      />
                      <div>
                        <p className="text-[13.5px] font-medium text-[#141413]">
                          {tx.categoryId?.name || 'Uncategorized'}
                        </p>
                        <p className="text-[12px] tabular-nums text-[#8C8C85]">
                          {formatDate(tx.date)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[13.5px] font-semibold tabular-nums ${
                        isIncome ? 'text-[#15803D]' : 'text-[#141413]'
                      }`}
                    >
                      {isIncome ? '+' : '−'}
                      {formatCurrency(tx.amount)}
                    </span>
                  </div>

                  {tx.description && (
                    <p className="mt-2 text-[12.5px] text-[#5C5C57]">{tx.description}</p>
                  )}

                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(tx)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E4E4DF] px-2.5 py-1 text-[12px] font-medium text-[#141413]"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTx(tx)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#FECDD3] px-2.5 py-1 text-[12px] font-medium text-[#BE123C]"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <TransactionModal
        isOpen={txModalOpen}
        onClose={() => setTxModalOpen(false)}
        initialData={editingTx}
        onSaved={loadFilteredTransactions}
      />

      <CategoryModal isOpen={catModalOpen} onClose={() => setCatModalOpen(false)} />

      {deletingTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/40 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-sm rounded-lg border border-[#E4E4DF] bg-white p-6 shadow-xl">
            <h3 className="text-[15px] font-semibold text-[#141413]">Delete entry?</h3>
            <p className="mt-1.5 text-[13px] text-[#5C5C57]">
              Remove this {deletingTx.type} of{' '}
              <strong className="tabular-nums text-[#141413]">
                {formatCurrency(deletingTx.amount)}
              </strong>{' '}
              in <strong className="text-[#141413]">{deletingTx.categoryId?.name}</strong>?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeletingTx(null)}
                className="rounded-md border border-[#E4E4DF] px-3.5 py-1.5 text-[13px] font-medium text-[#141413] hover:bg-[#F0F0EC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-md bg-[#BE123C] px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-[#9F1239] disabled:opacity-60 cursor-pointer"
              >
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
