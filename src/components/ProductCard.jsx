import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useToast } from '../contexts/ToastContext';
import { formatPrice } from '../utils/formatPrice';
import { cn } from '../utils/cn';
import StarRating from './StarRating';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { success } = useToast();
  const [isHovered, setIsHovered] = React.useState(false);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    success(`${product.name} added to cart`);
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isInWishlist(product._id)) {
      removeFromWishlist(product._id);
      success('Removed from wishlist');
    } else {
      addToWishlist(product);
      success('Added to wishlist');
    }
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link
      to={`/product/${product._id}`}
      className="group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative overflow-hidden rounded-lg bg-[--color-warm-white]">
        <div className="aspect-square overflow-hidden">
          <img
            src={product.images[0] || '/placeholder.jpg'}
            alt={product.name}
            className={cn(
              'w-full h-full object-cover transition-transform duration-500',
              isHovered ? 'scale-110' : 'scale-100'
            )}
          />
        </div>

        {discount > 0 && (
          <div className="absolute top-3 left-3 bg-[--color-rose] text-white text-xs font-semibold px-2 py-1 rounded-full">
            -{discount}%
          </div>
        )}

        <button
          onClick={handleWishlistToggle}
          className={cn(
            'absolute top-3 right-3 p-2 rounded-full transition-all duration-300',
            isInWishlist(product._id)
              ? 'bg-[--color-rose] text-white'
              : 'bg-white/80 text-gray-600 hover:bg-white hover:text-[--color-rose]'
          )}
          aria-label={isInWishlist(product._id) ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <svg className="w-5 h-5" fill={isInWishlist(product._id) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </button>

        <div
          className={cn(
            'absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/50 to-transparent transition-opacity duration-300',
            isHovered ? 'opacity-100' : 'opacity-0'
          )}
        >
          <button
            onClick={handleAddToCart}
            className="w-full bg-white text-gray-900 py-2 px-4 rounded-full font-medium text-sm hover:bg-[--color-rose] hover:text-white transition-colors"
          >
            Add to Cart
          </button>
        </div>

        {!product.inStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-medium">Out of Stock</span>
          </div>
        )}
      </div>

      <div className="mt-4">
        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">{product.category}</p>
        <h3 className="font-semibold text-gray-900 font-['Playfair_Display'] text-lg mb-2 group-hover:text-[--color-rose] transition-colors">
          {product.name}
        </h3>
        
        <div className="flex items-center gap-2 mb-2">
          <StarRating rating={product.rating} size="sm" />
          <span className="text-xs text-gray-500">({product.reviews || 0})</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-semibold text-[--color-rose]">{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <span className="text-sm text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
