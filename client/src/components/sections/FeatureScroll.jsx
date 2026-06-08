import React from 'react';
import { motion } from 'framer-motion';
import { Video, Truck, MessageCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

const FEATURES = [
  {
    icon: Video,
    title: 'Video Before Delivery',
    description: 'We send a WhatsApp video of your arrangement before it leaves our shop',
  },
  {
    icon: Truck,
    title: 'Track Your Order',
    description: 'Real-time updates from our florist to your door',
  },
  {
    icon: MessageCircle,
    title: 'WhatsApp Support',
    description: 'Chat with us any time from 8am to 6pm',
  },
];

export function FeatureScroll() {
  const [activeFeature, setActiveFeature] = React.useState(0);

  return (
    <section className="py-24 bg-background">
      <div className="container">
        <motion.div
          className="mb-16 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-4">
            Why Choose Us
          </p>
          <h2 className="display-font italic text-4xl md:text-5xl font-bold">
            Why Customers Love rose&ivy
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left: Text Stack */}
          <motion.div className="space-y-8">
            {FEATURES.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  onClick={() => setActiveFeature(index)}
                  className={cn(
                    'p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300',
                    activeFeature === index
                      ? 'border-accent bg-accent-light'
                      : 'border-border bg-background hover:border-accent'
                  )}
                  whileHover={{ x: 8 }}
                >
                  <div className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-accent text-background">
                        <Icon size={24} />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Right: Image */}
          <motion.div
            className="relative h-96 rounded-3xl overflow-hidden bg-muted"
            key={activeFeature}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
          >
            <img
              src={`https://images.unsplash.com/photo-${[
                '1612532473380-5b1e4d0-fb1c-a00',
                '1487530811015-780bac2f59c3',
                '1546182990-dffeafbe841',
              ][activeFeature]}?w=600&h=500&fit=crop`}
              alt={FEATURES[activeFeature].title}
              className="w-full h-full object-cover"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default FeatureScroll;
