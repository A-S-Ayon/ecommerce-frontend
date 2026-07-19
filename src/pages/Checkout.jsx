import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { getCart } from '../api/cart';
import { getAddresses, createAddress } from '../api/addresses';
import { checkout } from '../api/orders';

export default function Checkout() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);

  const [newAddr, setNewAddr] = useState({
    label: '', recipient_name: '', phone: '', address_line1: '',
    address_line2: '', city: '', state: '', postal_code: '', country: '', is_default: false,
  });

  useEffect(() => {
    Promise.all([getCart(), getAddresses()])
      .then(([cartRes, addrRes]) => {
        setCartItems(cartRes.data);
        setAddresses(addrRes.data);
        const def = addrRes.data.find((a) => a.is_default);
        if (def) setSelectedAddress(def.id);
      })
      .catch(() => toast.error('Could not load checkout data'))
      .finally(() => setLoading(false));
  }, []);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await createAddress(newAddr);
      const created = res.data;
      setAddresses((prev) => [...prev, created]);
      setSelectedAddress(created.id);
      setShowNewAddress(false);
      toast.success('Address added');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not save address');
    }
  };

  const handleCheckout = async () => {
    if (!selectedAddress) { toast.error('Select a delivery address'); return; }
    setPlacing(true);
    try {
      const res = await checkout(selectedAddress);
      toast.success('Order placed successfully!');
      navigate(`/orders/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Checkout failed');
    } finally {
      setPlacing(false);
    }
  };

  const total = cartItems.reduce((sum, i) => sum + Number(i.line_total), 0);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-4">
        <div className="skeleton h-64 rounded-xl" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-gray-500">
        Your cart is empty. Add items before checking out.
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto px-4 py-12"
    >
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Checkout</h1>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Left: address selection */}
        <div className="md:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">Delivery address</h2>

          {addresses.length === 0 && !showNewAddress && (
            <p className="text-gray-500 text-sm">No saved addresses. Add one below.</p>
          )}

          <div className="space-y-2">
            {addresses.map((addr) => (
              <label
                key={addr.id}
                className={`block p-4 border rounded-lg cursor-pointer transition
                  ${selectedAddress === addr.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}
              >
                <input
                  type="radio"
                  name="address"
                  checked={selectedAddress === addr.id}
                  onChange={() => setSelectedAddress(addr.id)}
                  className="sr-only"
                />
                <span className="font-medium text-gray-900">{addr.label || addr.recipient_name}</span>
                <span className="block text-sm text-gray-500 mt-1">
                  {addr.address_line1}, {addr.city}, {addr.state} {addr.postal_code}
                </span>
              </label>
            ))}
          </div>

          <button
            onClick={() => setShowNewAddress(!showNewAddress)}
            className="text-sm text-indigo-600 font-medium hover:underline"
          >
            {showNewAddress ? 'Cancel' : '+ Add new address'}
          </button>

          {showNewAddress && (
            <form onSubmit={handleAddAddress} className="grid grid-cols-2 gap-3 bg-gray-50 p-4 rounded-lg">
              <input required placeholder="Label (e.g. Home)" value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} className="col-span-2 px-3 py-2 border rounded-lg text-sm" />
              <input required placeholder="Recipient name" value={newAddr.recipient_name} onChange={(e) => setNewAddr({ ...newAddr, recipient_name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input required placeholder="Phone" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input required placeholder="Address line 1" value={newAddr.address_line1} onChange={(e) => setNewAddr({ ...newAddr, address_line1: e.target.value })} className="col-span-2 px-3 py-2 border rounded-lg text-sm" />
              <input placeholder="Address line 2" value={newAddr.address_line2} onChange={(e) => setNewAddr({ ...newAddr, address_line2: e.target.value })} className="col-span-2 px-3 py-2 border rounded-lg text-sm" />
              <input required placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input required placeholder="State" value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input required placeholder="Postal code" value={newAddr.postal_code} onChange={(e) => setNewAddr({ ...newAddr, postal_code: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input required placeholder="Country" value={newAddr.country} onChange={(e) => setNewAddr({ ...newAddr, country: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <button type="submit" className="col-span-2 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition">
                Save address
              </button>
            </form>
          )}
        </div>

        {/* Right: order summary */}
        <div className="bg-white border border-gray-100 rounded-xl p-6 h-fit">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Order summary</h2>
          <div className="space-y-2 mb-4">
            {cartItems.map((item) => (
              <div key={item.product_id} className="flex justify-between text-sm">
                <span className="text-gray-600 truncate mr-2">{item.name} × {item.quantity}</span>
                <span className="text-gray-900 font-medium">${Number(item.line_total).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 flex justify-between">
            <span className="font-medium text-gray-700">Total</span>
            <span className="text-xl font-bold text-gray-900">${total.toFixed(2)}</span>
          </div>
          <button
            onClick={handleCheckout}
            disabled={placing}
            className="mt-4 w-full py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            {placing ? 'Placing order...' : 'Place order'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
