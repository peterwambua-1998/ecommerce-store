import React, { useState, useEffect } from 'react';
import { useCartStore } from '../store/cartStore';
import { fetchCart, updateCustomer, processCheckout } from '../services/storeApi';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft, Lock, CheckCircle2 } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

// Load Stripe if key is available
const stripePromise = import.meta.env.VITE_STRIPE_PUBLIC_KEY 
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY) 
  : null;

function StripePaymentForm({ onPaymentSuccess, onPaymentError, isProcessing, setIsProcessing, checkoutData }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);
    setError(null);

    try {
      // 1. Process the checkout via Store API to generate the Order and Payment Intent
      const result = await processCheckout(checkoutData);

      // 2. The Store API for Stripe usually returns the client_secret in the payment_result
      const clientSecret = result?.payment_result?.payment_details?.client_secret;

      if (!clientSecret) {
        // If it succeeded without action, we are done
        if (result.status === 'success') {
          onPaymentSuccess(result);
          return;
        }
        throw new Error('No client secret returned from Stripe. Please check your WooCommerce Stripe configuration.');
      }

      // 3. Confirm the payment with Stripe Elements
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            name: `${checkoutData.billing_address.first_name} ${checkoutData.billing_address.last_name}`,
            email: checkoutData.billing_address.email,
          },
        },
      });

      if (stripeError) {
        setError(stripeError.message);
        onPaymentError(stripeError.message);
      } else if (paymentIntent.status === 'succeeded' || paymentIntent.status === 'requires_capture') {
        onPaymentSuccess(result);
      }
    } catch (err) {
      setError(err.message);
      onPaymentError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 bg-white rounded-xl border border-gray-200">
        <CardElement options={{
          style: {
            base: {
              fontSize: '16px',
              color: '#2C1810',
              '::placeholder': { color: '#8A7060' },
            },
            invalid: { color: '#C0392B' },
          }
        }} />
      </div>
      {error && <div className="text-red-600 text-sm font-semibold">{error}</div>}
      
      {!import.meta.env.VITE_STRIPE_PUBLIC_KEY && (
        <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">
          ⚠️ Missing VITE_STRIPE_PUBLIC_KEY in .env file.
        </div>
      )}

      <button 
        type="submit" 
        disabled={!stripe || isProcessing}
        className="w-full py-4 text-white font-bold rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
      >
        {isProcessing ? <Loader2 size={18} className="animate-spin" /> : 'Pay Securely'}
        {!isProcessing && <Lock size={16} />}
      </button>
    </form>
  );
}

export default function CheckoutPage() {
  const { items, totalFormatted, subtotalFormatted, itemCount, isLoading: cartLoading, loadCart } = useCartStore();
  const navigate = useNavigate();

  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedGateway, setSelectedGateway] = useState('cod');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [orderComplete, setOrderComplete] = useState(null);

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address_1: '',
    city: '',
    state: 'PB', // Default to Punjab
    country: 'PK', // Default to Pakistan
    postcode: '',
  });

  // Fetch available payment methods on mount
  useEffect(() => {
    loadCart(); // Ensure cart is up to date
    fetchCart().then((cart) => {
      setPaymentMethods(cart.payment_methods || []);
      if (cart.payment_methods?.length > 0 && !cart.payment_methods.includes('cod')) {
        setSelectedGateway(cart.payment_methods[0]);
      }
    }).catch(console.error);
  }, [loadCart]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const getCheckoutPayload = () => ({
    billing_address: formData,
    shipping_address: formData,
    payment_method: selectedGateway,
  });

  const handleStandardCheckout = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setError('');

    try {
      // 1. Update customer details (important for shipping/taxes)
      await updateCustomer({
        billing_address: formData,
        shipping_address: formData
      });

      // 2. Process checkout for simple gateways (COD, BACS)
      const result = await processCheckout(getCheckoutPayload());
      
      if (result.status === 'success') {
        setOrderComplete(result);
        loadCart(); // Refresh cart to clear it
      } else {
        throw new Error('Checkout failed to complete.');
      }
    } catch (err) {
      setError(err.message || 'An error occurred during checkout.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (cartLoading && items.length === 0) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  if (items.length === 0 && !orderComplete) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center animate-fade-in-up">
        <h2 className="text-3xl font-bold mb-4" style={{ color: '#2C1810', fontFamily: "'Playfair Display', serif" }}>Your cart is empty</h2>
        <p className="mb-8" style={{ color: '#8A7060' }}>Looks like you haven't added anything to your cart yet.</p>
        <Link to="/shop" className="inline-block px-8 py-3 rounded-full text-white font-bold" style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}>
          Continue Shopping
        </Link>
      </div>
    );
  }

  if (orderComplete) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center animate-fade-in-up">
        <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 size={40} className="text-green-600" />
        </div>
        <h1 className="text-4xl font-bold mb-4" style={{ color: '#2C1810', fontFamily: "'Playfair Display', serif" }}>
          Order Confirmed!
        </h1>
        <p className="text-lg mb-8" style={{ color: '#8A7060' }}>
          Thank you for your purchase. Your order has been received and is now being processed.
        </p>
        <div className="bg-white p-6 rounded-2xl shadow-sm mb-8 inline-block text-left border" style={{ borderColor: '#E8DDD0' }}>
          <p className="font-semibold text-lg" style={{ color: '#2C1810' }}>Order #{orderComplete.order_id}</p>
        </div>
        <br/>
        <Link to="/" className="inline-block px-8 py-3 rounded-full text-white font-bold transition-transform hover:scale-105" style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}>
          Return to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in-up">
      <Link to="/shop" className="inline-flex items-center gap-2 mb-6 font-semibold hover:underline" style={{ color: '#8A7060' }}>
        <ArrowLeft size={16} /> Back to Shop
      </Link>
      
      <h1 className="text-3xl font-bold mb-8" style={{ fontFamily: "'Playfair Display', serif", color: '#2C1810' }}>
        Checkout
      </h1>

      <div className="grid lg:grid-cols-12 gap-10">
        
        {/* Left Column - Forms */}
        <div className="lg:col-span-7 space-y-8">
          
          {error && (
            <div className="p-4 bg-red-50 text-red-700 rounded-xl font-semibold text-sm">
              ⚠️ {error}
            </div>
          )}

          {/* Billing Details */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border" style={{ borderColor: '#E8DDD0' }}>
            <h2 className="text-xl font-bold mb-6" style={{ color: '#2C1810' }}>1. Billing Details</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1" style={{ color: '#5C3D2E' }}>First Name *</label>
                <input required name="first_name" value={formData.first_name} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:outline-none" style={{ borderColor: '#E8DDD0' }} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1" style={{ color: '#5C3D2E' }}>Last Name *</label>
                <input required name="last_name" value={formData.last_name} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:outline-none" style={{ borderColor: '#E8DDD0' }} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold mb-1" style={{ color: '#5C3D2E' }}>Email Address *</label>
                <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:outline-none" style={{ borderColor: '#E8DDD0' }} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold mb-1" style={{ color: '#5C3D2E' }}>Phone Number *</label>
                <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:outline-none" style={{ borderColor: '#E8DDD0' }} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold mb-1" style={{ color: '#5C3D2E' }}>Street Address *</label>
                <input required name="address_1" value={formData.address_1} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:outline-none" style={{ borderColor: '#E8DDD0' }} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1" style={{ color: '#5C3D2E' }}>City *</label>
                <input required name="city" value={formData.city} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:outline-none" style={{ borderColor: '#E8DDD0' }} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1" style={{ color: '#5C3D2E' }}>Postcode / ZIP</label>
                <input name="postcode" value={formData.postcode} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:outline-none" style={{ borderColor: '#E8DDD0' }} />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border" style={{ borderColor: '#E8DDD0' }}>
            <h2 className="text-xl font-bold mb-6" style={{ color: '#2C1810' }}>2. Payment Method</h2>
            
            <div className="space-y-3 mb-8">
              {paymentMethods.length === 0 ? (
                <div className="text-sm text-gray-500">Loading payment methods...</div>
              ) : (
                paymentMethods.map(method => (
                  <label key={method} className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-colors ${selectedGateway === method ? 'bg-[#FBF5E8] border-[#C0714B]' : 'hover:bg-gray-50'}`}>
                    <input 
                      type="radio" 
                      name="payment_gateway" 
                      value={method} 
                      checked={selectedGateway === method}
                      onChange={(e) => setSelectedGateway(e.target.value)}
                      className="w-4 h-4 text-[#C0714B]"
                    />
                    <span className="font-semibold uppercase" style={{ color: '#2C1810' }}>
                      {method === 'cod' ? 'Cash on Delivery' : method === 'bacs' ? 'Direct Bank Transfer' : method}
                    </span>
                  </label>
                ))
              )}
            </div>

            {selectedGateway === 'stripe' ? (
              <Elements stripe={stripePromise}>
                <StripePaymentForm 
                  onPaymentSuccess={(res) => {
                    setOrderComplete(res);
                    loadCart();
                  }}
                  onPaymentError={(msg) => setError(msg)}
                  isProcessing={isProcessing}
                  setIsProcessing={setIsProcessing}
                  checkoutData={getCheckoutPayload()}
                />
              </Elements>
            ) : (
              <button 
                onClick={handleStandardCheckout}
                disabled={isProcessing || paymentMethods.length === 0}
                className="w-full py-4 text-white font-bold rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm hover:scale-[1.01]"
                style={{ background: 'linear-gradient(135deg, #5C3D2E, #C0714B)' }}
              >
                {isProcessing ? <Loader2 size={18} className="animate-spin" /> : 'Place Order'}
              </button>
            )}
            
          </div>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-[#FAF7F2] p-6 sm:p-8 rounded-3xl sticky top-28">
            <h2 className="text-xl font-bold mb-6" style={{ color: '#2C1810' }}>Order Summary</h2>
            
            <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto pr-2">
              {items.map(item => (
                <div key={item.key} className="flex gap-4 items-center">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-white flex-shrink-0 border" style={{ borderColor: '#E8DDD0' }}>
                    {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm truncate" style={{ color: '#2C1810' }}>{item.name}</h4>
                    <p className="text-xs" style={{ color: '#8A7060' }}>Qty: {item.quantity}</p>
                  </div>
                  <div className="font-bold text-sm" style={{ color: '#C0714B' }}>{item.priceFormatted}</div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-3" style={{ borderColor: '#E8DDD0' }}>
              <div className="flex justify-between text-sm" style={{ color: '#8A7060' }}>
                <span>Subtotal ({itemCount} items)</span>
                <span className="font-semibold">{subtotalFormatted}</span>
              </div>
              <div className="flex justify-between text-sm" style={{ color: '#8A7060' }}>
                <span>Shipping</span>
                <span className="font-semibold">Calculated at next step</span>
              </div>
              
              <div className="border-t pt-4 mt-2 flex justify-between items-end" style={{ borderColor: '#E8DDD0' }}>
                <span className="font-bold text-lg" style={{ color: '#2C1810' }}>Total</span>
                <span className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: '#C0714B' }}>
                  {totalFormatted}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
