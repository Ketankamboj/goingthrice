import { useState, useEffect } from 'react';
import { FiPlus, FiMinus, FiCreditCard, FiArrowDownCircle, FiArrowUpCircle, FiClock } from 'react-icons/fi';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Wallet = () => {
  const { user, refreshWallet } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeposit, setShowDeposit] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [processing, setProcessing] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: '',
  });
  const [bankDetails, setBankDetails] = useState({
    accountNumber: '',
    ifscCode: '',
    accountHolderName: '',
  });

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await api.get('/wallet/transactions');
      setTransactions(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    
    if (!depositAmount || depositAmount < 100) {
      toast.error('Minimum deposit is ₹100');
      return;
    }

    if (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvv || !cardDetails.name) {
      toast.error('Please fill in all card details');
      return;
    }

    setProcessing(true);
    try {
      await api.post('/wallet/deposit', {
        amount: parseInt(depositAmount),
        cardNumber: cardDetails.number,
        expiryDate: cardDetails.expiry,
        cvv: cardDetails.cvv,
        cardHolderName: cardDetails.name,
      });
      
      toast.success('Deposit successful!');
      setShowDeposit(false);
      setDepositAmount('');
      setCardDetails({ number: '', expiry: '', cvv: '', name: '' });
      refreshWallet();
      fetchTransactions();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Deposit failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();

    if (!withdrawAmount || withdrawAmount < 100) {
      toast.error('Minimum withdrawal is ₹100');
      return;
    }

    if (withdrawAmount > user.wallet.available) {
      toast.error('Insufficient balance');
      return;
    }

    if (!bankDetails.accountNumber || !bankDetails.ifscCode || !bankDetails.accountHolderName) {
      toast.error('Please fill in all bank details');
      return;
    }

    setProcessing(true);
    try {
      await api.post('/wallet/withdraw', {
        amount: parseInt(withdrawAmount),
        bankAccount: bankDetails.accountNumber,
        ifscCode: bankDetails.ifscCode,
        accountHolderName: bankDetails.accountHolderName,
      });

      toast.success('Withdrawal request submitted!');
      setShowWithdraw(false);
      setWithdrawAmount('');
      setBankDetails({ accountNumber: '', ifscCode: '', accountHolderName: '' });
      refreshWallet();
      fetchTransactions();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Withdrawal failed');
    } finally {
      setProcessing(false);
    }
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'deposit':
        return <FiArrowDownCircle className="text-green-500" size={20} />;
      case 'withdraw':
      case 'withdrawal':
        return <FiArrowUpCircle className="text-red-500" size={20} />;
      case 'bid_lock':
        return <FiClock className="text-secondary-500" size={20} />;
      case 'bid_release':
      case 'bid_refund':
        return <FiArrowDownCircle className="text-blue-500" size={20} />;
      case 'commission':
        return <FiMinus className="text-orange-500" size={20} />;
      case 'sale':
      case 'sale_credit':
        return <FiPlus className="text-green-500" size={20} />;
      case 'payment':
        return <FiMinus className="text-red-500" size={20} />;
      case 'penalty':
        return <FiMinus className="text-red-500" size={20} />;
      case 'refund':
      case 'penalty_refund':
        return <FiArrowDownCircle className="text-green-500" size={20} />;
      default:
        return <FiCreditCard className="text-gray-500" size={20} />;
    }
  };

  const formatTransactionType = (type) => {
    const types = {
      deposit: 'Deposit',
      withdraw: 'Withdrawal',
      withdrawal: 'Withdrawal',
      bid_lock: 'Bid Locked',
      bid_release: 'Bid Released',
      bid_refund: 'Bid Refunded',
      commission: 'Commission',
      sale: 'Sale Proceeds',
      sale_credit: 'Sale Proceeds',
      purchase: 'Purchase',
      payment: 'Payment',
      penalty: 'Penalty',
      refund: 'Refund',
      penalty_refund: 'Refund (After Penalty)',
    };
    return types[type] || type;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">My Wallet</h1>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl p-6 text-white">
          <p className="text-primary-100 text-sm">Available Balance</p>
          <p className="text-3xl font-bold mt-1">
            ₹{user?.wallet?.available?.toLocaleString() || 0}
          </p>
          <p className="text-primary-200 text-xs mt-2">Ready to use for bidding</p>
        </div>

        <div className="bg-gradient-to-br from-secondary-500 to-secondary-600 rounded-xl p-6 text-white">
          <p className="text-secondary-100 text-sm">Locked Amount</p>
          <p className="text-3xl font-bold mt-1">
            ₹{user?.wallet?.locked?.toLocaleString() || 0}
          </p>
          <p className="text-secondary-200 text-xs mt-2">Held for active bids</p>
        </div>

        <div className="bg-gradient-to-br from-secondary-700 to-secondary-800 rounded-xl p-6 text-white">
          <p className="text-secondary-200 text-sm">Total Balance</p>
          <p className="text-3xl font-bold mt-1">
            ₹{((user?.wallet?.available || 0) + (user?.wallet?.locked || 0)).toLocaleString()}
          </p>
          <p className="text-secondary-300 text-xs mt-2">Available + Locked</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={() => setShowDeposit(true)}
          className="btn-primary flex items-center gap-2"
        >
          <FiPlus /> Add Money
        </button>
        <button
          onClick={() => setShowWithdraw(true)}
          className="btn-outline flex items-center gap-2"
        >
          <FiMinus /> Withdraw
        </button>
      </div>

      {/* Deposit Modal */}
      {showDeposit && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-semibold mb-4">Add Money to Wallet</h2>
            
            <form onSubmit={handleDeposit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  min="100"
                  className="input-field"
                  placeholder="Enter amount"
                  required
                />
              </div>

              <div className="p-4 bg-gray-50 rounded-lg space-y-3">
                <p className="text-sm font-medium text-gray-700">Card Details (Demo)</p>
                <input
                  type="text"
                  value={cardDetails.number}
                  onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value.replace(/\D/g, '').slice(0, 16) })}
                  className="input-field"
                  placeholder="Card Number"
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={cardDetails.expiry}
                    onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                    className="input-field"
                    placeholder="MM/YY"
                    required
                  />
                  <input
                    type="text"
                    value={cardDetails.cvv}
                    onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                    className="input-field"
                    placeholder="CVV"
                    required
                  />
                </div>
                <input
                  type="text"
                  value={cardDetails.name}
                  onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                  className="input-field"
                  placeholder="Cardholder Name"
                  required
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={processing}
                  className="btn-primary flex-1"
                >
                  {processing ? 'Processing...' : `Deposit ₹${depositAmount || 0}`}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeposit(false)}
                  className="btn-outline flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Withdraw Modal */}
      {showWithdraw && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-semibold mb-4">Withdraw Money</h2>

            <form onSubmit={handleWithdraw} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  min="100"
                  max={user?.wallet?.available}
                  className="input-field"
                  placeholder="Enter amount"
                  required
                />
                <p className="text-sm text-gray-500 mt-1">
                  Available: ₹{user?.wallet?.available?.toLocaleString()}
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg space-y-3">
                <p className="text-sm font-medium text-gray-700">Bank Details</p>
                <input
                  type="text"
                  value={bankDetails.accountNumber}
                  onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value.replace(/\D/g, '') })}
                  className="input-field"
                  placeholder="Account Number"
                  required
                />
                <input
                  type="text"
                  value={bankDetails.ifscCode}
                  onChange={(e) => setBankDetails({ ...bankDetails, ifscCode: e.target.value.toUpperCase() })}
                  className="input-field"
                  placeholder="IFSC Code"
                  required
                />
                <input
                  type="text"
                  value={bankDetails.accountHolderName}
                  onChange={(e) => setBankDetails({ ...bankDetails, accountHolderName: e.target.value })}
                  className="input-field"
                  placeholder="Account Holder Name"
                  required
                />
              </div>

              <div className="p-4 bg-secondary-50 rounded-lg">
                <p className="text-sm text-secondary-800">
                  💡 Withdrawal will be processed to your bank account within 2-3 business days.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={processing}
                  className="btn-primary flex-1"
                >
                  {processing ? 'Processing...' : `Withdraw ₹${withdrawAmount || 0}`}
                </button>
                <button
                  type="button"
                  onClick={() => setShowWithdraw(false)}
                  className="btn-outline flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transaction History */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="font-semibold text-lg">Transaction History</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500 mx-auto"></div>
          </div>
        ) : transactions.length > 0 ? (
          <div className="divide-y">
            {transactions.map((tx) => (
              <div key={tx._id} className="flex items-center justify-between p-4 hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                    {getTransactionIcon(tx.type)}
                  </div>
                  <div>
                    <p className="font-medium">{formatTransactionType(tx.type)}</p>
                    <p className="text-sm text-gray-500">{tx.description}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(tx.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${
                    tx.amount > 0 
                      ? 'text-green-600' 
                      : 'text-red-600'
                  }`}>
                    {tx.amount > 0 ? '+' : ''}₹{Math.abs(tx.amount).toLocaleString()}
                  </p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    tx.status === 'completed' ? 'bg-green-100 text-green-700' :
                    tx.status === 'pending' ? 'bg-secondary-100 text-secondary-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500">
            No transactions yet
          </div>
        )}
      </div>
    </div>
  );
};

export default Wallet;
