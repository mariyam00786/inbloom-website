import React from 'react';
import { AnnouncementBar, Navbar, Footer } from '../components/layout';
import { Hero, CategoryGrid, NewArrivals, Testimonials } from '../components/sections';
import { CartDrawer } from '../components/layout/CartDrawer';

const Home = () => (
  <>
    <AnnouncementBar />
    <Navbar />
    <Hero />
    <CategoryGrid />
    <NewArrivals />
    <Testimonials />
    <Footer />
    <CartDrawer isOpen={false} onClose={() => {}} />
  </>
);

export default Home;
