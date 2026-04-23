import React, { useEffect, useState } from 'react';
import { CreditCard as CardIcon, Plus, Snowflake, Trash2, Eye, EyeOff } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { cardAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Cards = () => {
  const { user } = useAuth();
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [visibleCardNumbers, setVisibleCardNumbers] = useState({});
  const [visibleCVVs, setVisibleCVVs] = useState({});
  const [newCard, setNewCard] = useState({ cardHolderName: '', type: 'Virtual', currency: 'USDT' });

  useEffect(() => { loadCards(); }, []);

  const loadCards = async () => {
    try { const response = await cardAPI.getAll(); setCards(response.data); }
    catch { toast.error('Failed to load cards'); }
    finally { setLoading(false); }
  };

  const handleCreateCard = async (e) => {
    e.preventDefault();
    try {
      await cardAPI.create(newCard);
      toast.success('Card created successfully!');
      setShowModal(false);
      setNewCard({ cardHolderName: '', type: 'Virtual', currency: 'USDT' });
      loadCards();
    } catch { toast.error('Failed to create card'); }
  };

  const handleFreezeCard = async (cardId) => {
    try { await cardAPI.freeze(cardId); toast.success('Card status updated!'); loadCards(); }
    catch { toast.error('Failed to update card'); }
  };

  const handleDeleteCard = async (cardId) => {
    if (window.confirm('Are you sure you want to delete this card?')) {
      try { await cardAPI.delete(cardId); toast.success('Card deleted!'); loadCards(); }
      catch { toast.error('Failed to delete card'); }
    }
  };

  const toggleCardVisibility = (id) => setVisibleCardNumbers(p => ({ ...p, [id]: !p[id] }));
  const toggleCVVVisibility = (id) => setVisibleCVVs(p => ({ ...p, [id]: !p[id] }));

  const formatCardNumber = (num, id) => visibleCardNumbers[id] ? num.match(/.{1,4}/g).join(' ') : '•••• •••• •••• ' + num.slice(-4);
  const formatCVV = (cvv, id) => visibleCVVs[id] ? cvv : '•••';

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary-500 border-t-transparent" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">My Cards</h1>
          <p className="text-sm text-text-secondary mt-1">Manage your crypto debit cards</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-1.5">
          <Plus className="w-4 h-4" />
          New Card
        </button>
      </div>

      {/* Cards Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => (
          <div key={card._id} className="card p-0 overflow-hidden">
            {/* Card Visual */}
            <div className={`relative h-44 p-5 text-white ${card.type === 'Virtual'
                ? 'bg-gradient-to-br from-primary-500 to-primary-700'
                : 'bg-gradient-to-br from-gray-700 to-gray-900'
              }`}>
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-medium">{card.type}</span>
                <CardIcon className="w-6 h-6 opacity-80" />
              </div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-base tracking-widest font-mono">{formatCardNumber(card.cardNumber, card._id)}</p>
                <button onClick={() => toggleCardVisibility(card._id)} className="p-1 hover:bg-white/10 rounded transition-colors">
                  {visibleCardNumbers[card._id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="flex items-end justify-between text-xs">
                <div>
                  <p className="opacity-70 mb-0.5">Holder</p>
                  <p className="font-semibold text-sm">{card.cardHolderName}</p>
                </div>
                <div>
                  <p className="opacity-70 mb-0.5">Expires</p>
                  <p className="font-semibold">{card.expiry}</p>
                </div>
                <div className="flex items-center gap-1">
                  <div>
                    <p className="opacity-70 mb-0.5">CVV</p>
                    <p className="font-semibold">{formatCVV(card.cvv, card._id)}</p>
                  </div>
                  <button onClick={() => toggleCVVVisibility(card._id)} className="p-1 hover:bg-white/10 rounded transition-colors">
                    {visibleCVVs[card._id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              {card.status === 'frozen' && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <span className="text-lg font-bold">🥶 FROZEN</span>
                </div>
              )}
            </div>

            {/* Card Info */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-text-secondary">Spending</p>
                  <p className="text-sm font-semibold text-text-primary tabular-nums">
                    {card.spent.toLocaleString()} / {card.limit.toLocaleString()} {card.currency}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-text-secondary">Available</p>
                  <p className="text-sm font-semibold text-up tabular-nums">
                    {(card.limit - card.spent).toLocaleString()} {card.currency}
                  </p>
                </div>
              </div>
              {/* Progress Bar */}
              <div className="w-full bg-gray-100 rounded-full h-1.5 mb-3">
                <div className="bg-primary-500 h-1.5 rounded-full transition-all" style={{ width: `${(card.spent / card.limit) * 100}%` }} />
              </div>
              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => handleFreezeCard(card._id)}
                  className="flex-1 btn-secondary text-xs flex items-center justify-center gap-1.5 py-2"
                >
                  <Snowflake className="w-3.5 h-3.5" />
                  {card.status === 'active' ? 'Freeze' : 'Unfreeze'}
                </button>
                <button
                  onClick={() => handleDeleteCard(card._id)}
                  className="btn-secondary text-xs text-down px-3 py-2 hover:bg-down-light"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Empty State */}
        {cards.length === 0 && (
          <div className="col-span-full card text-center py-12">
            <CardIcon className="w-12 h-12 mx-auto mb-3 text-text-tertiary" />
            <h3 className="text-lg font-semibold text-text-primary mb-1">No cards yet</h3>
            <p className="text-sm text-text-secondary mb-4">Create your first crypto debit card</p>
            <button onClick={() => setShowModal(true)} className="btn-primary">Create Card</button>
          </div>
        )}
      </div>

      {/* Create Card Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="card max-w-md w-full mx-4 shadow-xl">
            <h3 className="text-lg font-bold text-text-primary mb-5">Create New Card</h3>
            <form onSubmit={handleCreateCard} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1.5">Card Holder Name</label>
                <input
                  type="text" value={newCard.cardHolderName}
                  onChange={(e) => setNewCard({ ...newCard, cardHolderName: e.target.value.toUpperCase() })}
                  className="input" placeholder="JOHN DOE" required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1.5">Card Type</label>
                <select value={newCard.type} onChange={(e) => setNewCard({ ...newCard, type: e.target.value })} className="input" required>
                  <option value="Virtual">Virtual</option>
                  <option value="Physical">Physical</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1.5">Currency</label>
                <select value={newCard.currency} onChange={(e) => setNewCard({ ...newCard, currency: e.target.value })} className="input" required>
                  <option value="USDT">USDT</option>
                  <option value="BTC">BTC</option>
                  <option value="ETH">ETH</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowModal(false); setNewCard({ cardHolderName: '', type: 'Virtual', currency: 'USDT' }); }} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">Create Card</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Cards;
