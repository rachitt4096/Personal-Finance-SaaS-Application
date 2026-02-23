import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';

const TransactionsPage = () => {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const payload = await apiClient.getTransactions(token, '?page=1&limit=20');
        setTransactions(payload.data);
      } catch (err) {
        setError(err.message);
      }
    };

    loadTransactions();
  }, [token]);

  return (
    <Layout>
      <section className="table-card">
        <h3>Recent Transactions</h3>
        {error && <p className="error">{error}</p>}
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Account</th>
              <th>Category</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Merchant</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((txn) => (
              <tr key={txn.id}>
                <td>{new Date(txn.occurred_at).toLocaleDateString()}</td>
                <td>{txn.account_name}</td>
                <td>{txn.category_name || 'Uncategorized'}</td>
                <td>{txn.type}</td>
                <td>${txn.amount}</td>
                <td>{txn.merchant || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </Layout>
  );
};

export default TransactionsPage;
