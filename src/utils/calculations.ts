import {
  Transaction,
  Wallet,
  Budget,
  Category,
  TimeRangeFilter,
  FilterState,
} from '../types';

/**
 * Filter transactions based on active filter state
 */
export function filterTransactions(
  transactions: Transaction[],
  filters: FilterState
): Transaction[] {
  const now = new Date();

  return transactions.filter((tx) => {
    // 1. Search Query
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const matchDesc = tx.description?.toLowerCase().includes(q);
      const matchCat = tx.category?.toLowerCase().includes(q);
      const matchNotes = tx.notes?.toLowerCase().includes(q);
      if (!matchDesc && !matchCat && !matchNotes) return false;
    }

    // 2. Type Filter
    if (filters.type && filters.type !== 'all' && tx.type !== filters.type) {
      return false;
    }

    // 3. Wallet Filter
    if (filters.walletId && filters.walletId !== 'all') {
      if (tx.walletId !== filters.walletId && tx.toWalletId !== filters.walletId) {
        return false;
      }
    }

    // 4. Category Filter
    if (filters.categoryId && filters.categoryId !== 'all') {
      if (tx.category !== filters.categoryId) return false;
    }

    // 5. Time Range Filter
    const txDate = new Date(tx.date);
    if (isNaN(txDate.getTime())) return true;

    if (filters.timeRange === 'today') {
      return (
        txDate.getDate() === now.getDate() &&
        txDate.getMonth() === now.getMonth() &&
        txDate.getFullYear() === now.getFullYear()
      );
    }

    if (filters.timeRange === 'this_week') {
      const startOfWeek = new Date(now);
      const day = now.getDay() || 7; // Sunday is 7 in ISO
      startOfWeek.setDate(now.getDate() - day + 1);
      startOfWeek.setHours(0, 0, 0, 0);
      return txDate >= startOfWeek && txDate <= now;
    }

    if (filters.timeRange === 'this_month') {
      return (
        txDate.getMonth() === now.getMonth() &&
        txDate.getFullYear() === now.getFullYear()
      );
    }

    if (filters.timeRange === 'last_month') {
      const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return (
        txDate.getMonth() === lastMonthDate.getMonth() &&
        txDate.getFullYear() === lastMonthDate.getFullYear()
      );
    }

    if (filters.timeRange === 'this_year') {
      return txDate.getFullYear() === now.getFullYear();
    }

    if (filters.timeRange === 'custom') {
      if (filters.startDate && txDate < new Date(filters.startDate)) return false;
      if (filters.endDate) {
        const end = new Date(filters.endDate);
        end.setHours(23, 59, 59, 999);
        if (txDate > end) return false;
      }
    }

    return true;
  });
}

/**
 * Sort transactions array
 */
export function sortTransactions(
  transactions: Transaction[],
  sortBy: 'date' | 'amount' | 'description',
  sortOrder: 'asc' | 'desc'
): Transaction[] {
  return [...transactions].sort((a, b) => {
    let comp = 0;
    if (sortBy === 'date') {
      comp = new Date(b.date).getTime() - new Date(a.date).getTime();
    } else if (sortBy === 'amount') {
      comp = b.amount - a.amount;
    } else if (sortBy === 'description') {
      comp = (a.description || '').localeCompare(b.description || '');
    }
    return sortOrder === 'asc' ? -comp : comp;
  });
}

/**
 * Calculate KPI summary: Net Worth, Liquid, Locked, Total Inflow, Total Outflow, Net Cashflow
 */
export function calculateFinancialMetrics(
  wallets: Wallet[],
  transactions: Transaction[],
  budgets: Budget[],
  timeRange: TimeRangeFilter = 'this_month'
) {
  // 1. Net Worth & Balance breakdown
  const liquidBalance = wallets
    .filter((w) => w.categoryGroup === 'liquid')
    .reduce((sum, w) => sum + (w.balance || 0), 0);

  const lockedBalance = wallets
    .filter((w) => w.categoryGroup === 'locked')
    .reduce((sum, w) => sum + (w.balance || 0), 0);

  const totalNetWorth = liquidBalance + lockedBalance;

  // 2. Filter transactions for the selected range
  const filteredTxs = filterTransactions(transactions, {
    search: '',
    timeRange,
    sortBy: 'date',
    sortOrder: 'desc',
  });

  const totalIncome = filteredTxs
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = filteredTxs
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const netCashflow = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? Math.max(0, ((totalIncome - totalExpense) / totalIncome) * 100) : 0;

  // 3. Daily Safe-to-Spend Calculation (For This Month)
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const currentDay = now.getDate();
  const remainingDays = Math.max(1, daysInMonth - currentDay + 1);

  // Total monthly budget limit from budgets, or fallback to current month income
  const totalMonthlyBudgetLimit = budgets.reduce((sum, b) => sum + (b.monthlyLimit || 0), 0);
  
  // Calculate current month's expenses
  const thisMonthTxs = filterTransactions(transactions, {
    search: '',
    timeRange: 'this_month',
    sortBy: 'date',
    sortOrder: 'desc',
  });
  const thisMonthExpense = thisMonthTxs
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const remainingBudget = totalMonthlyBudgetLimit > 0
    ? Math.max(0, totalMonthlyBudgetLimit - thisMonthExpense)
    : Math.max(0, totalIncome - thisMonthExpense);

  const dailySafeToSpend = Math.round(remainingBudget / remainingDays);

  return {
    totalNetWorth,
    liquidBalance,
    lockedBalance,
    totalIncome,
    totalExpense,
    netCashflow,
    savingsRate,
    dailySafeToSpend,
    remainingDays,
    remainingBudget,
    totalMonthlyBudgetLimit,
    thisMonthExpense,
    filteredCount: filteredTxs.length,
  };
}

/**
 * Breakdown of expenses by category with percentages and colors
 */
export function calculateCategoryBreakdown(
  transactions: Transaction[],
  categories: Category[],
  type: 'expense' | 'income' = 'expense'
) {
  const matchingTxs = transactions.filter((tx) => tx.type === type);
  const totalAmount = matchingTxs.reduce((sum, tx) => sum + tx.amount, 0);

  const catMap = new Map<string, { amount: number; count: number; category: Category }>();

  matchingTxs.forEach((tx) => {
    const catName = tx.category || 'Lainnya';
    const foundCat = categories.find((c) => c.name === catName) || {
      id: catName,
      name: catName,
      type,
      icon: 'Tag',
      color: '#94A3B8',
    };

    const current = catMap.get(catName) || { amount: 0, count: 0, category: foundCat };
    current.amount += tx.amount;
    current.count += 1;
    catMap.set(catName, current);
  });

  const breakdown = Array.from(catMap.values())
    .map((item) => ({
      name: item.category.name,
      amount: item.amount,
      count: item.count,
      color: item.category.color,
      icon: item.category.icon,
      percentage: totalAmount > 0 ? Math.round((item.amount / totalAmount) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalAmount,
    items: breakdown,
  };
}

/**
 * Generate daily cashflow timeline chart data for the past 14 or 30 days
 */
export function generateCashflowTimelineData(transactions: Transaction[], daysCount = 14) {
  const now = new Date();
  const dataPoints = [];

  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    const label = d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
    });

    const dayTxs = transactions.filter((tx) => {
      if (!tx.date) return false;
      return tx.date.startsWith(dateStr);
    });

    const income = dayTxs
      .filter((tx) => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const expense = dayTxs
      .filter((tx) => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);

    dataPoints.push({
      dateStr,
      label,
      income,
      expense,
      net: income - expense,
    });
  }

  return dataPoints;
}
