import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Wallet, Coins, ArrowUpRight, ArrowDownLeft,
  Clock, Shield, Sparkles, PlusCircle, CheckCircle2
} from 'lucide-react';

export default function TimeCreditWallet() {
  const { user } = useAuth();
  const [walletData, setWalletData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWallet() {
      try {
        const res = await api.getWallet();
        setWalletData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchWallet();
  }, []);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Loading wallet ledger...</div>;
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
          Time Credit Wallet & Ledger
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.96rem', margin: 0 }}>
          The sovereign audit trail of your earned and spent skill exchange hours. 1 Credit = 1 Hour.
        </p>
      </div>

      {/* Virtual Credit Card & Balances */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '36px' }}>
        {/* Virtual Card */}
        <div style={{
          background: 'linear-gradient(135deg, #0a172e 0%, #0d9488 100%)',
          borderRadius: '24px',
          padding: '32px',
          color: 'white',
          boxShadow: 'var(--shadow-xl)',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          minHeight: '220px'
        }}>
          {/* Subtle watermark logo */}
          <Coins size={140} style={{ position: 'absolute', right: '-20px', bottom: '-30px', opacity: 0.1, pointerEvents: 'none' }} />

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.1em', color: '#ccfbf1', textTransform: 'uppercase' }}>
                Skill Chain Time Banking
              </span>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: 'none' }}>
                AUDITED
              </span>
            </div>

            <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8' }}>Available Balance</p>
            <div style={{ fontSize: '2.8rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff' }}>
              {walletData?.current_balance ?? 0} <span style={{ fontSize: '1.2rem', fontWeight: 500, color: '#2dd4bf' }}>Time Credits</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: '16px' }}>
            <div>
              <p style={{ margin: 0, fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase' }}>Cardholder</p>
              <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>{user?.full_name}</h4>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: 0, fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase' }}>Wallet ID</p>
              <span style={{ fontSize: '0.82rem', fontFamily: 'monospace', color: '#2dd4bf' }}>
                {user?._id?.substring(0, 16) || 'SC-WALLET-001'}
              </span>
            </div>
          </div>
        </div>

        {/* Stats Summary Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: '#f0fdfa', color: '#0d9488', padding: '14px', borderRadius: '14px' }}>
              <ArrowUpRight size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>Total Credits Earned</span>
              <h3 style={{ margin: '2px 0 0 0', fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>
                +{walletData?.total_earned_credits ?? 0} Credits
              </h3>
              <p style={{ margin: 0, fontSize: '0.75rem', color: '#0d9488' }}>
                From teaching {walletData?.teaching_hours ?? 0} hours of classes
              </p>
            </div>
          </div>

          <div className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: '#fff1f2', color: '#e11d48', padding: '14px', borderRadius: '14px' }}>
              <ArrowDownLeft size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>Total Credits Spent</span>
              <h3 style={{ margin: '2px 0 0 0', fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>
                -{walletData?.total_spent_credits ?? 0} Credits
              </h3>
              <p style={{ margin: 0, fontSize: '0.75rem', color: '#e11d48' }}>
                Spent on {walletData?.learning_hours ?? 0} hours of peer learning
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <Link to="/app/my-skills/new" className="btn-primary" style={{ flex: 1, padding: '12px', fontSize: '0.88rem', justifyContent: 'center' }}>
              <PlusCircle size={16} /> Teach to Earn (+1 Credit)
            </Link>
            <Link to="/app/explore" className="btn-secondary" style={{ flex: 1, padding: '12px', fontSize: '0.88rem', justifyContent: 'center' }}>
              <Clock size={16} /> Spend on Learning
            </Link>
          </div>
        </div>
      </div>

      {/* Transaction History Ledger */}
      <div className="card" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Audit Ledger & Transaction Statement
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '4px 0 0 0' }}>
              Every time banking transaction is recorded immutably in MongoDB.
            </p>
          </div>
          <span className="badge badge-teal">Live Synced</span>
        </div>

        {(!walletData?.transactions || walletData.transactions.length === 0) ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
            No transaction records found.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #f1f5f9', textAlign: 'left', color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <th style={{ padding: '12px 16px' }}>Date</th>
                  <th style={{ padding: '12px 16px' }}>Type</th>
                  <th style={{ padding: '12px 16px' }}>Description</th>
                  <th style={{ padding: '12px 16px' }}>Amount</th>
                  <th style={{ padding: '12px 16px' }}>Balance After</th>
                </tr>
              </thead>
              <tbody>
                {walletData.transactions.map((tx) => {
                  const isPositive = tx.amount > 0;
                  return (
                    <tr key={tx._id || tx.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                      <td style={{ padding: '16px', color: '#64748b', fontSize: '0.84rem' }}>
                        {new Date(tx.created_at).toLocaleDateString()} {new Date(tx.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td style={{ padding: '16px' }}>
                        <span className={`badge ${
                          tx.type === 'welcome_bonus' ? 'badge-cyan' :
                          tx.type === 'earned_teaching' ? 'badge-emerald' :
                          tx.type === 'spent_learning' ? 'badge-rose' : 'badge-amber'
                        }`}>
                          {tx.type?.replace('_', ' ')}
                        </span>
                      </td>
                      <td style={{ padding: '16px', color: '#0f172a', fontWeight: 600 }}>
                        {tx.description}
                      </td>
                      <td style={{ padding: '16px', fontWeight: 800, color: isPositive ? '#0d9488' : '#e11d48' }}>
                        {isPositive ? `+${tx.amount}` : tx.amount} SC
                      </td>
                      <td style={{ padding: '16px', color: '#475569', fontWeight: 600 }}>
                        {tx.balance_after} Credits
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
