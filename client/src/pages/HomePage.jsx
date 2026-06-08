import React from 'react';
import { motion } from 'framer-motion';
import AnnouncementBar from '../components/AnnouncementBar';
import Navbar from '../components/Navbar';
import Hero from '../components/sections/Hero';
import CategoryGrid from '../components/sections/CategoryGrid';
import NewArrivals from '../components/sections/NewArrivals';
import BespokeBanner from '../components/sections/BespokeBanner';
import WhyPreserved from '../components/sections/WhyPreserved';
import Testimonials from '../components/sections/Testimonials';
import InstagramGrid from '../components/sections/InstagramGrid';
import Footer from '../components/Footer';

const HomePage = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <AnnouncementBar />
      <Navbar />
      <main style={{ paddingTop: '80px' }}>
        <Hero />
        <CategoryGrid />
        <NewArrivals />
        <BespokeBanner />
        <WhyPreserved />
        <Testimonials />
        <InstagramGrid />
      </main>
      <Footer />
    </motion.div>
  );
};

export default HomePage;
