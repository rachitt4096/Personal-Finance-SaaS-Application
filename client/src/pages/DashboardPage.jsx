import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';

const DashboardPage = () => {
  const { token } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [accountsPayload, summaryPayload] = await Promise.all([
          apiClient.getAccounts(token),
          apiClient.getMonthlySummary(token, new Date().toISOString().slice(0, 10))
        ]);

        setAccounts(accountsPayload.accounts);
        setSummary(summaryPayload.summary);
      } catch (err) {
        setError(err.message);
      }
    };

    loadData();
  }, [token]);

  return (
    <Layout>
      <section className="card-grid">
        <article className="card">
          <h3>Monthly Income</h3>
          <p>${summary?.income || '0.00'}</p>
        </article>
        <article className="card">
          <h3>Monthly Expenses</h3>
          <p>${summary?.expenses || '0.00'}</p>
        </article>
        <article className="card">
          <h3>Net Cashflow</h3>
          <p>${summary?.net || '0.00'}</p>
        </article>
      </section>

      <section className="table-card">
        <h3>Accounts</h3>
        {error && <p className="error">{error}</p>}
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Currency</th>
              <th>Balance</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((account) => (
              <tr key={account.id}>
                <td>{account.name}</td>
                <td>{account.type}</td>
                <td>{account.currency}</td>
                <td>${account.current_balance}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </Layout>
  );
};

export default DashboardPage;
