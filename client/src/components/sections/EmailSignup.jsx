import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShimmerButton } from '../ui';

export function EmailSignup() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Here you would typically send the email to your backend
    console.log('Signup:', email);
    setSubmitted(true);
    setTimeout(() => {
      setEmail('');
      setSubmitted(false);
    }, 3000);
  };

  return (
    <section
      className="py-24 bg-gradient-to-br from-accent-pink to-accent-light"
      style={{
        backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' seed=\'2\' result=\'noise\' /%3E%3C/filter%3E%3Crect width=\'200\' height=\'200\' filter=\'url(%23noiseFilter)\' opacity=\'0.05\'/%3E%3C/svg%3E")',
      }}
    >
      <div className="container">
        <motion.div
          className="max-w-2xl mx-auto text-center space-y-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
        >
          <div>
            <h2 className="display-font italic text-4xl md:text-5xl font-bold mb-4">
              Get 10% Off Your First Order
            </h2>
            <p className="text-lg text-muted-foreground">
              Subscribe to our newsletter and receive exclusive offers, tips, and early access to new collections.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1 px-6 py-4 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <ShimmerButton type="submit" className="px-8">
              {submitted ? 'Subscribed!' : 'Subscribe'}
            </ShimmerButton>
          </form>

          {submitted && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-accent-green font-semibold"
            >
              ✓ Check your email for your 10% discount code!
            </motion.p>
          )}
        </motion.div>
      </div>
    </section>
  );
}

export default EmailSignup;
