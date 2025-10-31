import React, { useState, useEffect } from 'react';
import './App.css';

// URL Backend - akan kita update nanti
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function App() {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({
    type: 'pemasukan',
    amount: '',
    category: '',
    description: '',
    user_id: 'faqih-danu' // bisa diganti dengan auth nanti
  });

  // Load transactions dari backend
  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await fetch(`${API_URL}/transactions`);
      const data = await response.json();
      setTransactions(data);
    } catch (error) {
      console.log('Menggunakan data dummy untuk development');
      // Data dummy untuk development
      setTransactions([
        { id: 1, type: 'pemasukan', amount: 20000000, category: 'Gaji', description: 'Gaji bulanan' },
        { id: 2, type: 'pengeluaran', amount: 5000000, category: 'Belanja', description: 'Belanja bulanan' }
      ]);
    }
  };

  const addTransaction = async (e) => {
    e.preventDefault();
    
    const newTransaction = {
      ...form,
      amount: parseFloat(form.amount),
      id: Date.now() // temporary ID
    };

    try {
      // Try to save to backend
      const response = await fetch(`${API_URL}/transactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newTransaction),
      });

      if (response.ok) {
        const savedTransaction = await response.json();
        setTransactions([savedTransaction, ...transactions]);
      } else {
        // Fallback to local state
        setTransactions([newTransaction, ...transactions]);
      }
    } catch (error) {
      // Fallback to local state jika backend error
      setTransactions([newTransaction, ...transactions]);
    }

    // Reset form
    setForm({
      type: 'pemasukan',
      amount: '',
      category: '',
      description: '',
      user_id: 'faqih-danu'
    });
  };

  // Calculate totals
  const totalPemasukan = transactions
    .filter(t => t.type === 'pemasukan')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const totalPengeluaran = transactions
    .filter(t => t.type === 'pengeluaran')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const saldo = totalPemasukan - totalPengeluaran;

  return (
    <div className="App">
      <header className="app-header">
        <h1>💰 Aplikasi Tabungan</h1>
        <p className="welcome-text">Selamat datang, <strong>Faqih Danu</strong>! 👋</p>
      </header>

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card income-card">
          <h3>Total Pemasukan</h3>
          <p className="amount income">Rp {totalPemasukan.toLocaleString('id-ID')}</p>
        </div>
        
        <div className="summary-card expense-card">
          <h3>Total Pengeluaran</h3>
          <p className="amount expense">Rp {totalPengeluaran.toLocaleString('id-ID')}</p>
        </div>
        
        <div className="summary-card balance-card">
          <h3>Saldo</h3>
          <p className="amount balance">Rp {saldo.toLocaleString('id-ID')}</p>
        </div>
      </div>

      {/* Transaction Form */}
      <div className="transaction-section">
        <h2>➕ Tambah Transaksi</h2>
        <p className="form-info">Hanya tipe dan jumlah yang wajib diisi</p>
        
        <form onSubmit={addTransaction} className="transaction-form">
          <div className="form-group">
            <label htmlFor="type">Tipe Transaksi *</label>
            <select 
              id="type"
              value={form.type} 
              onChange={(e) => setForm({...form, type: e.target.value})}
              required
            >
              <option value="pemasukan">💰 Pemasukan</option>
              <option value="pengeluaran">💸 Pengeluaran</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="amount">Jumlah (Rp) *</label>
            <input 
              id="amount"
              type="number" 
              value={form.amount}
              onChange={(e) => setForm({...form, amount: e.target.value})}
              placeholder="Masukkan jumlah"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Kategori (Opsional)</label>
            <input 
              id="category"
              type="text" 
              value={form.category}
              onChange={(e) => setForm({...form, category: e.target.value})}
              placeholder="Contoh: Gaji, Bonus, Makanan"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Deskripsi (Opsional)</label>
            <textarea 
              id="description"
              value={form.description}
              onChange={(e) => setForm({...form, description: e.target.value})}
              placeholder="Deskripsi transaksi"
              rows="3"
            />
          </div>

          <button type="submit" className="submit-btn">
            💾 Simpan Transaksi
          </button>
        </form>
      </div>

      {/* Transaction List */}
      <div className="transaction-list">
        <h2>📋 Riwayat Transaksi</h2>
        {transactions.length === 0 ? (
          <p className="no-data">Belum ada transaksi</p>
        ) : (
          transactions.map(transaction => (
            <div key={transaction.id} className={`transaction-item ${transaction.type}`}>
              <div className="transaction-info">
                <div className="transaction-main">
                  <span className="category">{transaction.category || 'Tanpa Kategori'}</span>
                  <span className={`type-badge ${transaction.type}`}>
                    {transaction.type === 'pemasukan' ? '⬆️ Masuk' : '⬇️ Keluar'}
                  </span>
                </div>
                <p className="description">{transaction.description || 'Tanpa deskripsi'}</p>
              </div>
              <div className={`transaction-amount ${transaction.type}`}>
                {transaction.type === 'pemasukan' ? '+' : '-'} 
                Rp {transaction.amount?.toLocaleString('id-ID')}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;