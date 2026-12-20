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
  const {
    categories,
    selectedMonth,
    selectedYear,
    removeTransaction,
  } = useBudget();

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

  // Debounce search input to avoid excessive API calls while typing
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
      toast.success('Transaction deleted');
      setDeletingTx(null);
      await loadFilteredTransactions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete transaction.');
      setDeletingTx(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
          <p className="text-sm text-slate-500">
            Search, filter, sort, and manage your income and categorized expenses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!usingCustomRange && <MonthYearSelector />}
          <button
            type="button"
            onClick={() => setCatModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Tags className="h-4 w-4" />
            Categories
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Type Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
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
                className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  typeFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative flex-1 lg:max-w-sm">
            <Search className="pointer-events-none absolute inset-y-0 left-3 my-auto h-4 w-4 text-slate-400" />
            <input
              type="text"
              aria-label="Search transactions"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search description or category..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="filter-cat" className="mb-1 block text-xs font-medium text-slate-500">
              Category
            </label>
            <select
              id="filter-cat"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">All Categories</option>
              {filteredCategories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-from" className="mb-1 block text-xs font-medium text-slate-500">
              From Date
            </label>
            <input
              id="filter-from"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-to" className="mb-1 block text-xs font-medium text-slate-500">
              To Date
            </label>
            <input
              id="filter-to"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-sort" className="mb-1 block text-xs font-medium text-slate-500">
              Sort By
            </label>
            <select
              id="filter-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="date_desc">Date (Newest first)</option>
              <option value="date_asc">Date (Oldest first)</option>
              <option value="amount_desc">Amount (High to low)</option>
              <option value="amount_asc">Amount (Low to high)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-4">
            <span>
              Showing <strong className="text-slate-800">{filteredSummary.count}</strong> entries
            </span>
            <span>
              Income:{' '}
              <strong className="text-emerald-600">{formatCurrency(filteredSummary.income)}</strong>
            </span>
            <span>
              Expenses:{' '}
              <strong className="text-rose-600">{formatCurrency(filteredSummary.expense)}</strong>
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {listError && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{listError}</span>
          <button
            type="button"
            onClick={loadFilteredTransactions}
            className="rounded-md border border-rose-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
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
          title={hasActiveFilters ? 'No matching transactions' : 'No transactions for this month'}
          description={
            hasActiveFilters
              ? 'Try clearing or adjusting your search query, category, or date range.'
              : 'Click "Add Transaction" to log your first income or expense entry.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Clear filters
              </button>
            ) : null
          }
        />
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((tx) => {
                    const isIncome = tx.type === 'income';
                    return (
                      <tr key={tx._id} className="hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                          {formatDate(tx.date)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: tx.categoryId?.color || '#6366f1' }}
                            />
                            {tx.categoryId?.name || 'Uncategorized'}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">
                          {tx.description || <span className="text-slate-400">—</span>}
                        </td>
                        <td
                          className={`whitespace-nowrap px-4 py-3.5 text-right font-semibold ${
                            isIncome ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {isIncome ? '+' : '-'}
                          {formatCurrency(tx.amount)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              aria-label="Edit transaction"
                              onClick={() => openEdit(tx)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              aria-label="Delete transaction"
                              onClick={() => setDeletingTx(tx)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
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

          {/* Mobile Stacked Card View */}
          <div className="space-y-3 md:hidden">
            {items.map((tx) => {
              const isIncome = tx.type === 'income';
              return (
                <div
                  key={tx._id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: tx.categoryId?.color || '#6366f1' }}
                      />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {tx.categoryId?.name || 'Uncategorized'}
                        </p>
                        <p className="text-xs text-slate-500">{formatDate(tx.date)}</p>
                      </div>
                    </div>
                    <span
                      className={`text-sm font-bold ${
                        isIncome ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </span>
                  </div>

                  {tx.description && (
                    <p className="mt-2 text-xs text-slate-600">{tx.description}</p>
                  )}

                  <div className="mt-3 flex justify-end gap-2 border-t border-slate-100 pt-2.5">
                    <button
                      type="button"
                      onClick={() => openEdit(tx)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTx(tx)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">Delete Transaction?</h3>
            <p className="mt-1 text-sm text-slate-600">
              Remove this {deletingTx.type} of{' '}
              <span className="font-semibold">{formatCurrency(deletingTx.amount)}</span> in{' '}
              <span className="font-semibold">{deletingTx.categoryId?.name}</span>?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeletingTx(null)}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
