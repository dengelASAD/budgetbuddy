import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, X } from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import { CATEGORY_COLORS } from '../utils/constants';

const CategoryModal = ({ isOpen, onClose }) => {
  const { categories, addCategory, removeCategory } = useBudget();

  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [color, setColor] = useState(CATEGORY_COLORS[0]);
  const [nameError, setNameError] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleCreate = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setNameError('Name must be at least 2 characters.');
      return;
    }

    setSubmitting(true);
    setError('');
    setNameError('');
    try {
      await addCategory({ name: trimmed, type, color });
      setName('');
      toast.success(`Category "${trimmed}" added`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not create category.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (cat) => {
    setError('');
    try {
      await removeCategory(cat._id);
      toast.success(`Category "${cat.name}" removed`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not delete category.';
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/40 p-4 backdrop-blur-[1px]">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-[#E4E4DF] bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between border-b border-[#F0F0EC] pb-3.5">
          <div>
            <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[#141413]">
              Categories
            </h2>
            <p className="text-[12px] text-[#8C8C85]">
              Create custom categories or remove unused ones
            </p>
          </div>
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

        <form
          onSubmit={handleCreate}
          noValidate
          className="mb-6 space-y-3 rounded-md border border-[#E4E4DF] bg-[#FAF9F7] p-4"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#8C8C85]">
            New custom category
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <input
                type="text"
                maxLength={40}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError) setNameError('');
                }}
                placeholder="Category name"
                className={`w-full rounded-md border bg-white px-3 py-1.5 text-[13.5px] text-[#141413] placeholder:text-[#A1A19B] focus:outline-none focus:ring-2 ${
                  nameError
                    ? 'border-[#E11D48] focus:border-[#E11D48] focus:ring-[#E11D48]/15'
                    : 'border-[#D4D4CD] focus:border-[#141413] focus:ring-[#141413]/10'
                }`}
              />
              {nameError && (
                <p className="mt-1 text-[12px] font-medium text-[#BE123C]">{nameError}</p>
              )}
            </div>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="h-fit rounded-md border border-[#D4D4CD] bg-white px-2.5 py-1.5 text-[13.5px] text-[#141413] focus:border-[#141413] focus:outline-none"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_COLORS.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  aria-label={`Select color ${swatch}`}
                  onClick={() => setColor(swatch)}
                  className={`h-5 w-5 rounded-full transition-transform cursor-pointer ${
                    color === swatch ? 'ring-2 ring-[#141413] ring-offset-2 scale-110' : ''
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1 rounded-md bg-[#141413] px-3 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#2A2A27] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {submitting ? 'Adding…' : 'Add category'}
            </button>
          </div>
        </form>

        <div className="space-y-4">
          {['expense', 'income'].map((groupType) => {
            const list = categories.filter((c) => c.type === groupType);
            return (
              <div key={groupType}>
                <h3 className="mb-2 text-[11px] font-medium uppercase tracking-[0.06em] text-[#8C8C85]">
                  {groupType} ({list.length})
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {list.map((cat) => (
                    <span
                      key={cat._id}
                      className="inline-flex items-center gap-2 rounded-md border border-[#E4E4DF] bg-white px-2.5 py-1 text-[12.5px] text-[#141413]"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: cat.color || '#5C5C57' }}
                      />
                      <span>{cat.name}</span>
                      {!cat.isDefault && (
                        <button
                          type="button"
                          aria-label={`Delete ${cat.name}`}
                          onClick={() => handleDelete(cat)}
                          className="text-[#8C8C85] hover:text-[#BE123C] cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryModal;
