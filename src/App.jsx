import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BudgetProvider, useBudget } from './context/BudgetContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Modal from './components/Modal';
import TransactionForm from './components/TransactionForm';
import ToastContainer from './components/ToastContainer';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { txModalState, closeTransactionModal } = useBudget();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onOpenSidebar={() => setSidebarOpen(true)} />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/budgets" element={<Budgets />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      {/* Global Add / Edit Transaction Modal */}
      <Modal
        isOpen={txModalState.isOpen}
        onClose={closeTransactionModal}
        title={
          txModalState.editingTransaction
            ? 'Edit Transaction'
            : 'Add Transaction'
        }
        subtitle={
          txModalState.editingTransaction
            ? 'Update the details of this income or expense record'
            : 'Record a new income or expense in your budget ledger'
        }
      >
        <TransactionForm
          key={txModalState.editingTransaction?.id || 'new-transaction'}
          initialData={txModalState.editingTransaction}
          onSuccess={closeTransactionModal}
          onCancel={closeTransactionModal}
        />
      </Modal>

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <BudgetProvider>
        <AppShell />
      </BudgetProvider>
    </BrowserRouter>
  );
}
