import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';
import EnquiryModal from '../../components/EnquiryModal.jsx';
import { useBusiness } from '../../context/BusinessContext.jsx';
import { sortProductsByCapacity } from '../../utils/products.js';
import { Collection } from '../../scenes/Collection.jsx';
import { ClosingScene } from '../../scenes/Contact.jsx';

export const Products = () => {
  const { settings } = useBusiness();
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api.getProducts({ activeOnly: 'true' })
      .then((data) => active && setProducts(sortProductsByCapacity(data)))
      .catch((error) => console.error('Failed to load collection:', error));
    return () => { active = false; };
  }, []);

  return (
    <main className="cinematic-public cinematic-public--inner">
      <Collection
        products={products}
        currency={settings.currency}
        onEnquire={(product) => { setSelected(product); setOpen(true); }}
      />
      <ClosingScene settings={settings} />
      {open && <EnquiryModal isOpen={open} onClose={() => setOpen(false)} initialProduct={selected} />}
    </main>
  );
};

export default Products;
