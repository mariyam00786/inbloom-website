import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from '../api/axios';
import { formatPrice } from '../utils/formatPrice';
import { formatDate } from '../utils/formatDate';
import LoadingSpinner from '../components/LoadingSpinner';

const OrderSuccessPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await axios.get(`/orders/${id}`);
        setOrder(res.data);
      } catch (error) {
        console.error('Error fetching order:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-16 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen pt-24 pb-16 flex items-center justify-center">
        <p className="text-gray-600">Order not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 font-['Playfair_Display'] mb-2">
            Order Confirmed!
          </h1>
          <p className="text-gray-600">Thank you for your purchase</p>
          <p className="text-sm text-gray-500 mt-2">Order #{order._id.slice(-8).toUpperCase()}</p>
        </div>

        <div className="bg-[--color-warm-white] rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 font-['Playfair_Display'] mb-4">
            Order Details
          </h2>

          <div className="space-y-4 mb-6">
            <div className="flex justify-between text-gray-600">
              <span>Order Date</span>
              <span>{formatDate(order.createdAt)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Date</span>
              <span>{formatDate(order.deliveryDate)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Time</span>
              <span className="capitalize">{order.deliveryTime}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Status</span>
              <span className="font-medium text-green-600 capitalize">{order.status}</span>
            </div>
          </div>

          <h3 className="font-semibold text-gray-900 mb-3">Items</h3>
          <div className="space-y-3 mb-6">
            {order.items.map((item, index) => (
              <div key={index} className="flex gap-3">
                <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{item.name}</p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                </div>
                <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span>{order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}</span>
            </div>
            <div className="flex justify-between font-semibold text-gray-900 text-lg">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="bg-[--color-warm-white] rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 font-['Playfair_Display'] mb-4">
            Shipping Address
          </h2>
          <div className="text-gray-600">
            <p>
              {order.shippingAddress.firstName} {order.shippingAddress.lastName}
            </p>
            <p>{order.shippingAddress.address}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
              {order.shippingAddress.zipCode}
            </p>
            <p>{order.shippingAddress.country}</p>
            <p className="mt-2">{order.shippingAddress.phone}</p>
            <p>{order.shippingAddress.email}</p>
          </div>
        </div>

        {order.message && (
          <div className="bg-[--color-warm-white] rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 font-['Playfair_Display'] mb-4">
              Gift Message
            </h2>
            <p className="text-gray-600 italic">"{order.message}"</p>
          </div>
        )}

        <div className="flex gap-4">
          <Link
            to="/orders"
            className="flex-1 bg-[--color-rose] text-white py-3 rounded-full font-semibold text-center hover:bg-[--color-rose]/90 transition-colors"
          >
            View Orders
          </Link>
          <Link
            to="/shop"
            className="flex-1 border-2 border-[--color-rose] text-[--color-rose] py-3 rounded-full font-semibold text-center hover:bg-[--color-rose] hover:text-white transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
