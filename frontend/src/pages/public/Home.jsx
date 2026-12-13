import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import EnquiryModal from '../../components/EnquiryModal.jsx';
import { useBusiness } from '../../context/BusinessContext.jsx';
import { sortProductsByCapacity } from '../../utils/products.js';
import { Preloader } from '../../scenes/Preloader.jsx';
import { Hero } from '../../scenes/Hero.jsx';
import { Manifesto } from '../../scenes/Manifesto.jsx';
import { Collection } from '../../scenes/Collection.jsx';
import { Source } from '../../scenes/Source.jsx';
import { Journey } from '../../scenes/Journey.jsx';
import { Trust } from '../../scenes/Trust.jsx';
import { House } from '../../scenes/House.jsx';
import { ClosingScene } from '../../scenes/Contact.jsx';

export const Home = () => {
  const { settings } = useBusiness();
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api.getProducts({ activeOnly: 'true' })
      .then((data) => active && setProducts(sortProductsByCapacity(data)))
      .catch((error) => console.error('Failed to load cinematic collection:', error));
    return () => { active = false; };
  }, []);

  const enquire = (product) => {
    setSelectedProduct(product);
    setEnquiryOpen(true);
  };

  return (
    <main className="cinematic-public">
      <Preloader />
      <Hero settings={settings} />
      <Manifesto />
      <Collection products={products} currency={settings.currency} onEnquire={enquire} />
      <Source />
      <Journey />
      <Trust />
      <House />
      <ClosingScene settings={settings} />
      {enquiryOpen && (
        <EnquiryModal isOpen={enquiryOpen} onClose={() => setEnquiryOpen(false)} initialProduct={selectedProduct} />
      )}
    </main>
  );
};

export default Home;
