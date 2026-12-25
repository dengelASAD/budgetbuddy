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
      setType('expense');
      setCategoryId('');
      setAmount('');
      setDate(toDateInputValue());
      setDescription('');
    }
    setFieldErrors({});
    setError('');
  }, [isOpen, initialData]);

  useEffect(() => {
    if (!isOpen || initialData || categoryId) return;
    const firstMatching = filteredCategories[0];
    if (firstMatching) {
      setCategoryId(firstMatching._id);
    }
  }, [isOpen, initialData, categoryId, filteredCategories]);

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
      nextErrors.amount = 'Amount exceeds maximum limit.';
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
        toast.success('Entry updated');
      } else {
        await addTransaction(payload);
        toast.success('Entry logged');
      }
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save entry.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full rounded-md border bg-white px-3 py-2 text-[13.5px] text-[#141413] placeholder:text-[#A1A19B] focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-[#E11D48] focus:border-[#E11D48] focus:ring-[#E11D48]/15'
        : 'border-[#D4D4CD] focus:border-[#141413] focus:ring-[#141413]/10'
    }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/40 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-lg border border-[#E4E4DF] bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between border-b border-[#F0F0EC] pb-3.5">
          <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[#141413]">
            {isEditing ? 'Edit entry' : 'New entry'}
          </h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="rounded p-1 text-[#8C8C85] hover:bg-[#F0F0EC] hover:text-[#141413] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-md border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-[13px] text-[#BE123C]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-1 rounded-md border border-[#E4E4DF] bg-[#F6F6F4] p-0.5">
            {['expense', 'income'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleTypeChange(opt)}
                className={`rounded-[5px] py-1.5 text-[13px] font-medium capitalize transition-colors cursor-pointer ${
                  type === opt
                    ? opt === 'expense'
                      ? 'bg-white text-[#141413] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'bg-white text-[#15803D] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#5C5C57] hover:text-[#141413]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <div>
            <label
              htmlFor="tx-category"
              className="mb-1.5 block text-[12.5px] font-medium text-[#141413]"
            >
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
              <p className="mt-1 text-[12px] font-medium text-[#BE123C]">{fieldErrors.categoryId}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-amount"
                className="mb-1.5 block text-[12.5px] font-medium text-[#141413]"
              >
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
                className={`${inputClass(Boolean(fieldErrors.amount))} tabular-nums`}
              />
              {fieldErrors.amount && (
                <p className="mt-1 text-[12px] font-medium text-[#BE123C]">{fieldErrors.amount}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="mb-1.5 block text-[12.5px] font-medium text-[#141413]"
              >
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
                className={`${inputClass(Boolean(fieldErrors.date))} tabular-nums`}
              />
              {fieldErrors.date && (
                <p className="mt-1 text-[12px] font-medium text-[#BE123C]">{fieldErrors.date}</p>
              )}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="tx-description"
                className="block text-[12.5px] font-medium text-[#141413]"
              >
                Description <span className="font-normal text-[#8C8C85]">(optional)</span>
              </label>
              <span className="text-[11.5px] tabular-nums text-[#8C8C85]">
                {description.length}/200
              </span>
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
              placeholder="e.g., Grocery run, Client invoice"
              className={inputClass(Boolean(fieldErrors.description))}
            />
            {fieldErrors.description && (
              <p className="mt-1 text-[12px] font-medium text-[#BE123C]">
                {fieldErrors.description}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-[#F0F0EC] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#E4E4DF] px-3.5 py-1.5 text-[13px] font-medium text-[#141413] hover:bg-[#F0F0EC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-[#141413] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-[#2A2A27] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Saving…' : isEditing ? 'Save changes' : 'Add entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
