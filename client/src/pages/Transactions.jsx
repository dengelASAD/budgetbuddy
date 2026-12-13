import { useState } from 'react';
import { Pencil, Plus, Receipt, Tags, Trash2 } from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import { formatCurrency, formatDate } from '../utils/constants';
import MonthYearSelector from '../components/MonthYearSelector';
import TransactionModal from '../components/TransactionModal';
import CategoryModal from '../components/CategoryModal';

const Transactions = () => {
  const { transactions, loadingData, removeTransaction } = useBudget();

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [deletingTx, setDeletingTx] = useState(null);
  const [actionError, setActionError] = useState('');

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
    setActionError('');
    try {
      await removeTransaction(deletingTx._id);
      setDeletingTx(null);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to delete transaction.');
      setDeletingTx(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
          <p className="text-sm text-slate-500">
            Log and manage your income and categorized expenses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MonthYearSelector />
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

      {actionError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {actionError}
        </div>
      )}

      {loadingData ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading transactions...
        </div>
      ) : transactions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <Receipt className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-base font-semibold text-slate-800">
            No transactions for this month
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Click &ldquo;Add Transaction&rdquo; to log an income or expense entry.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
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
                {transactions.map((tx) => {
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
      )}

      <TransactionModal
        isOpen={txModalOpen}
        onClose={() => setTxModalOpen(false)}
        initialData={editingTx}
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
                onClick={() => setDeletingTx(null)}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
