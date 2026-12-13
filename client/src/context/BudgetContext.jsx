import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createCategory,
  createTransaction,
  deleteBudget,
  deleteCategory,
  deleteTransaction,
  fetchBudgets,
  fetchCategories,
  fetchTransactions,
  fetchTransactionSummary,
  updateTransaction,
  upsertBudget,
} from '../api/budgetApi';
import { useAuth } from './AuthContext';

const BudgetContext = createContext(null);

const INITIAL_SUMMARY = {
  totalIncome: 0,
  totalExpenses: 0,
  netBalance: 0,
  transactionCount: 0,
  activeBudgetsCount: 0,
  recentTransactions: [],
};

export const BudgetProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const now = new Date();

  const [selectedMonth, setSelectedMonth] = useState(now.getUTCMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getUTCFullYear());

  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [summary, setSummary] = useState(INITIAL_SUMMARY);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');

  const refreshAll = useCallback(
    async (month = selectedMonth, year = selectedYear) => {
      if (!isAuthenticated) return;
      setLoadingData(true);
      setError('');
      try {
        const params = { month, year };
        const [catData, txData, budgetData, summaryData] = await Promise.all([
          fetchCategories(),
          fetchTransactions(params),
          fetchBudgets(params),
          fetchTransactionSummary(params),
        ]);
        setCategories(catData.categories || []);
        setTransactions(txData.transactions || []);
        setBudgets(budgetData.budgets || []);
        setSummary(summaryData || INITIAL_SUMMARY);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load financial data');
      } finally {
        setLoadingData(false);
      }
    },
    [isAuthenticated, selectedMonth, selectedYear]
  );

  useEffect(() => {
    if (isAuthenticated) {
      refreshAll(selectedMonth, selectedYear);
    } else {
      setCategories([]);
      setTransactions([]);
      setBudgets([]);
      setSummary(INITIAL_SUMMARY);
    }
  }, [isAuthenticated, selectedMonth, selectedYear, refreshAll]);

  const setMonthYear = (month, year) => {
    setSelectedMonth(month);
    setSelectedYear(year);
  };

  const addTransaction = async (payload) => {
    const data = await createTransaction(payload);
    await refreshAll();
    return data.transaction;
  };

  const editTransaction = async (id, payload) => {
    const data = await updateTransaction(id, payload);
    await refreshAll();
    return data.transaction;
  };

  const removeTransaction = async (id) => {
    await deleteTransaction(id);
    await refreshAll();
  };

  const addCategory = async (payload) => {
    const data = await createCategory(payload);
    setCategories((prev) => [...prev, data.category]);
    return data.category;
  };

  const removeCategory = async (id) => {
    await deleteCategory(id);
    setCategories((prev) => prev.filter((c) => c._id !== id));
  };

  const saveBudget = async (payload) => {
    const data = await upsertBudget({
      ...payload,
      month: payload.month ?? selectedMonth,
      year: payload.year ?? selectedYear,
    });
    await refreshAll();
    return data.budget;
  };

  const removeBudget = async (id) => {
    await deleteBudget(id);
    await refreshAll();
  };

  return (
    <BudgetContext.Provider
      value={{
        selectedMonth,
        selectedYear,
        setMonthYear,
        categories,
        transactions,
        budgets,
        summary,
        loadingData,
        error,
        refreshAll,
        addTransaction,
        editTransaction,
        removeTransaction,
        addCategory,
        removeCategory,
        saveBudget,
        removeBudget,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
};

export const useBudget = () => {
  const context = useContext(BudgetContext);
  if (!context) {
    throw new Error('useBudget must be used within a BudgetProvider');
  }
  return context;
};
