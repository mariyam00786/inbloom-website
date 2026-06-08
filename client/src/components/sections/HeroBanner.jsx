import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { ShimmerText, ShimmerButton } from '../ui';
import { cn } from '../../lib/utils';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1487530811015-780bac2f59c3?w=800&h=800&fit=crop';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: 'easeOut' },
  },
};

export function HeroBanner() {
  return (
    <section className="relative bg-background pt-12 pb-24 lg:pb-0">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.9fr] gap-12 lg:gap-24 items-center min-h-[600px]">
          {/* Left: Image */}
          <motion.div
            className="relative order-2 lg:order-1 rounded-3xl overflow-hidden"
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
          >
            <img
              src={HERO_IMAGE}
              alt="Premium floral arrangement"
              className="w-full h-auto object-cover aspect-square rounded-3xl"
            />

            {/* Vignette overlay on right */}
            <div className="absolute inset-0 bg-gradient-to-l from-black/40 via-transparent to-transparent rounded-3xl" />
          </motion.div>

          {/* Right: Content */}
          <motion.div
            className="order-1 lg:order-2 space-y-8"
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            {/* Badge */}
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 rounded-full border border-border bg-accent-pink px-4 py-2 w-fit">
              <span className="inline-block w-2 h-2 bg-accent-green rounded-full animate-pulse" />
              <span className="text-sm font-medium">Same-Day Delivery Available</span>
            </motion.div>

            {/* Heading with shimmer */}
            <motion.div variants={itemVariants} className="space-y-4">
              <ShimmerText>Fresh Flowers, Delivered with Love</ShimmerText>
            </motion.div>

            {/* Subtext */}
            <motion.p
              variants={itemVariants}
              className="text-lg text-muted-foreground max-w-md leading-relaxed"
            >
              Order before 4pm for same-day delivery. Trusted by 17,000+ happy customers with our video approval guarantee.
            </motion.p>

            {/* CTA Button */}
            <motion.div variants={itemVariants} className="pt-4">
              <Link to="/catalog">
                <ShimmerButton className="flex items-center gap-2 group">
                  Shop Now
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </ShimmerButton>
              </Link>
            </motion.div>

            {/* Trustpilot row */}
            <motion.div
              variants={itemVariants}
              className="pt-8 border-t border-border flex items-center gap-4"
            >
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-accent-green text-xl">★</span>
                ))}
              </div>
              <p className="text-sm font-medium">
                <span className="text-accent-green font-bold">17,000+</span> Five-Star Reviews on Trustpilot
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default HeroBanner;
