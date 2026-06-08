import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from '../api/axios';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import SkeletonCard from '../components/SkeletonCard';

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, newRes] = await Promise.all([
          axios.get('/products/featured'),
          axios.get('/products/new'),
        ]);
        setFeaturedProducts(featuredRes.data);
        setNewArrivals(newRes.data);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen">
      <section className="relative h-[600px] bg-gradient-to-br from-[--color-warm-white] to-pink-50 flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 font-['Playfair_Display'] mb-6 leading-tight">
              Flowers That Defy Gravity
            </h1>
            <p className="text-xl text-gray-600 mb-8 font-['DM_Sans']">
              Discover our premium collection of handcrafted floral arrangements designed to elevate every moment.
            </p>
            <Link
              to="/shop"
              className="inline-block bg-[--color-rose] text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-[--color-rose]/90 transition-colors"
            >
              Shop Collection
            </Link>
          </div>
        </div>
        <div className="absolute right-0 top-0 h-full w-1/2 hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=800"
            alt="Beautiful flowers"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: '🌸',
                title: 'Fresh Blooms',
                description: 'Hand-picked daily from local gardens for maximum freshness',
              },
              {
                icon: '🎁',
                title: 'Gift Wrapping',
                description: 'Beautiful packaging included with every order',
              },
              {
                icon: '🚚',
                title: 'Same Day Delivery',
                description: 'Order before 2pm for same-day delivery in select areas',
              },
            ].map((feature, index) => (
              <div key={index} className="text-center p-8 rounded-2xl bg-[--color-warm-white] hover:shadow-lg transition-shadow">
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 font-['Playfair_Display'] mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 font-['DM_Sans']">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-[--color-warm-white]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 font-['Playfair_Display'] mb-4">
              Featured Arrangements
            </h2>
            <p className="text-gray-600 font-['DM_Sans']">Our most loved floral creations</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              to="/shop"
              className="inline-block border-2 border-[--color-rose] text-[--color-rose] px-8 py-3 rounded-full font-semibold hover:bg-[--color-rose] hover:text-white transition-colors"
            >
              View All Products
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 font-['Playfair_Display'] mb-4">
              New Arrivals
            </h2>
            <p className="text-gray-600 font-['DM_Sans']">Fresh from our garden to your doorstep</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newArrivals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-[--color-rose]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white font-['Playfair_Display'] mb-4">
            Join Our Newsletter
          </h2>
          <p className="text-white/90 mb-8 font-['DM_Sans']">
            Subscribe for exclusive offers, floral tips, and early access to new collections
          </p>
          <form className="max-w-md mx-auto flex gap-4">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-6 py-3 rounded-full text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
            />
            <button
              type="submit"
              className="bg-white text-[--color-rose] px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
