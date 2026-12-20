import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import { toDateInputValue } from '../utils/constants';

const MAX_AMOUNT = 9999999999.99;

const TransactionModal = ({ isOpen, onClose, initialData = null, onSaved }) => {
  const { categories, addTransaction, editTransaction } = useBudget();
  const isEditing = Boolean(initialData);

  const [type, setType] = useState('expense');
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(toDateInputValue());
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const todayString = toDateInputValue(new Date());

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setType(initialData.type);
      setCategoryId(initialData.categoryId?._id || initialData.categoryId || '');
      setAmount(String(initialData.amount ?? ''));
      setDate(toDateInputValue(initialData.date));
      setDescription(initialData.description || '');
    } else {
      const defaultType = 'expense';
      const firstExpense = categories.find((c) => c.type === defaultType);
      setType(defaultType);
      setCategoryId(firstExpense?._id || '');
      setAmount('');
      setDate(toDateInputValue());
      setDescription('');
    }
    setFieldErrors({});
    setError('');
  }, [isOpen, initialData, categories]);

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const matching = categories.filter((c) => c.type === nextType);
    setCategoryId(matching[0]?._id || '');
    setFieldErrors({});
    if (error) setError('');
  };

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors = {};
    const numericAmount = Number(amount);

    if (!categoryId) {
      nextErrors.categoryId = 'Please select a category.';
    }

    if (!amount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Amount must be greater than 0.';
    } else if (numericAmount > MAX_AMOUNT) {
      nextErrors.amount = 'Amount cannot exceed 9,999,999,999.99.';
    }

    if (!date) {
      nextErrors.date = 'Date is required.';
    } else if (type === 'expense' && date > todayString) {
      nextErrors.date = 'Expense date cannot be in the future.';
    }

    if (description.trim().length > 200) {
      nextErrors.description = 'Description cannot exceed 200 characters.';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setError('');
    try {
      const payload = {
        type,
        categoryId,
        amount: Math.round(Number(amount) * 100) / 100,
        date,
        description: description.trim(),
      };
      if (isEditing) {
        await editTransaction(initialData._id, payload);
        toast.success('Transaction updated');
      } else {
        await addTransaction(payload);
        toast.success('Transaction added');
      }
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save transaction.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full rounded-lg border px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
        : 'border-slate-300 focus:border-emerald-500 focus:ring-emerald-500/20'
    }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {isEditing ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            {['expense', 'income'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleTypeChange(opt)}
                className={`rounded-lg py-2 text-sm font-semibold capitalize transition-colors cursor-pointer ${
                  type === opt
                    ? opt === 'expense'
                      ? 'bg-white text-rose-600 shadow-xs'
                      : 'bg-white text-emerald-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="tx-category" className="mb-1 block text-sm font-medium text-slate-700">
              Category
            </label>
            <select
              id="tx-category"
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                clearFieldError('categoryId');
              }}
              className={inputClass(Boolean(fieldErrors.categoryId))}
            >
              <option value="">Select category</option>
              {filteredCategories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {fieldErrors.categoryId && (
              <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.categoryId}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="tx-amount" className="mb-1 block text-sm font-medium text-slate-700">
                Amount ($)
              </label>
              <input
                id="tx-amount"
                type="number"
                step="0.01"
                min="0.01"
                max={MAX_AMOUNT}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  clearFieldError('amount');
                }}
                placeholder="0.00"
                className={inputClass(Boolean(fieldErrors.amount))}
              />
              {fieldErrors.amount && (
                <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.amount}</p>
              )}
            </div>

            <div>
              <label htmlFor="tx-date" className="mb-1 block text-sm font-medium text-slate-700">
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                max={type === 'expense' ? todayString : undefined}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  clearFieldError('date');
                }}
                className={inputClass(Boolean(fieldErrors.date))}
              />
              {fieldErrors.date && (
                <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.date}</p>
              )}
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="tx-description" className="block text-sm font-medium text-slate-700">
                Description (optional)
              </label>
              <span className="text-xs text-slate-400">{description.length}/200</span>
            </div>
            <input
              id="tx-description"
              type="text"
              maxLength={200}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                clearFieldError('description');
              }}
              placeholder="e.g., Grocery run, Freelance invoice"
              className={inputClass(Boolean(fieldErrors.description))}
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.description}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
