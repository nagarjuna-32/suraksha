import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ArrowRight, Droplet, SlidersHorizontal } from 'lucide-react';
import api from '../../services/api.js';
import EnquiryModal from '../../components/EnquiryModal.jsx';
import brandConfig from '../../config/brand.js';
import { useBusiness } from '../../context/BusinessContext.jsx';
import { formatCurrency } from '../../utils/formatters.js';
import { sortProductsByCapacity } from '../../utils/products.js';

export const Products = () => {
  const { settings } = useBusiness();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [selectedSizeFilter, setSelectedSizeFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [enquiryProduct, setEnquiryProduct] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api.getProducts({ activeOnly: 'true' })
      .then((data) => {
        if (active) setProducts(sortProductsByCapacity(data));
      })
      .catch((error) => {
        if (!active) return;
        console.error('Failed to load products from API:', error);
        setProductsError(error.message || 'The product collection could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const sizeCategories = useMemo(
    () => ['All', ...new Set(products.map((product) => product.size).filter(Boolean))],
    [products]
  );
  const filteredProducts = products.filter((product) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSize = selectedSizeFilter === 'All' || product.size === selectedSizeFilter;
    const matchesSearch = !query || [product.name, product.size, product.sku, product.description]
      .some((value) => String(value || '').toLowerCase().includes(query));
    return matchesSize && matchesSearch;
  });

  const handleOpenEnquiry = (product) => {
    setEnquiryProduct(product);
    setModalOpen(true);
  };

  return (
    <div className="public-page public-page--inner">
      <section className="page-hero page-shell">
        <p className="eyebrow eyebrow--aqua">The collection</p>
        <h1 className="display-title">Find your format.</h1>
        <p className="page-hero__lede">A considered range for everyday moments and shared tables.</p>
        <span className="page-hero__rule" />
      </section>

      <section className="page-shell catalog-section" aria-label="Product catalog">
        <div className="catalog-toolbar">
          <div className="catalog-toolbar__filters" aria-label="Filter by bottle size">
            <SlidersHorizontal aria-hidden="true" />
            {sizeCategories.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSizeFilter(size)}
                aria-pressed={selectedSizeFilter === size}
                className={selectedSizeFilter === size ? 'filter-chip filter-chip--active' : 'filter-chip'}
              >
                {size}
              </button>
            ))}
          </div>
          <label className="catalog-search">
            <Search aria-hidden="true" />
            <span className="sr-only">Search products</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search the collection"
            />
          </label>
        </div>

        {loading ? (
          <div className="collection-message" role="status">Loading the collection…</div>
        ) : productsError ? (
          <div className="collection-message collection-message--error" role="alert">{productsError}</div>
        ) : filteredProducts.length === 0 ? (
          <div className="collection-message">
            <Droplet aria-hidden="true" />
            <h2>No matching products</h2>
            <p>Try another search or clear the selected size.</p>
            <button type="button" className="text-link" onClick={() => { setSelectedSizeFilter('All'); setSearchQuery(''); }}>
              Clear filters <ArrowRight aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="product-grid product-grid--catalog">
            {filteredProducts.map((product, index) => (
              <motion.article
                key={product.id || product.sku || `${product.size}-${index}`}
                className="product-card"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.45, delay: (index % 3) * 0.07 }}
              >
                <div className="product-card__visual">
                  <div className="product-card__placeholder" aria-hidden="true"><Droplet /></div>
                  {product.imageUrl && (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      loading="lazy"
                      onError={(event) => { event.currentTarget.hidden = true; }}
                    />
                  )}
                  <span className="product-card__capacity">{product.size}</span>
                </div>
                <div className="product-card__body">
                  <div className="product-card__title-row">
                    <div>
                      <p className="eyebrow eyebrow--aqua">{brandConfig.name} collection</p>
                      <h2>{product.name}</h2>
                    </div>
                    {product.price !== undefined && product.price !== null && product.price !== '' && (
                      <span className="product-card__price">{formatCurrency(product.price, settings.currency)}</span>
                    )}
                  </div>
                  <p className="product-card__description">
                    {product.description || 'Product details are available on request.'}
                  </p>
                  <div className="product-card__meta">
                    {product.caseUnits !== undefined && product.caseUnits !== null && (
                      <span>{product.caseUnits} {product.unit || 'units'} per case</span>
                    )}
                    {product.stock !== undefined && product.stock !== null && (
                      <span className={Number(product.stock) > 0 ? 'stock-status stock-status--available' : 'stock-status stock-status--unavailable'}>
                        {Number(product.stock) > 0 ? 'Available' : 'Currently unavailable'}
                      </span>
                    )}
                  </div>
                  <button type="button" className="button button--dark product-card__action" onClick={() => handleOpenEnquiry(product)}>
                    Enquire about this size <ArrowRight aria-hidden="true" />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      <section className="catalog-cta">
        <div className="page-shell catalog-cta__inner">
          <div>
            <p className="eyebrow eyebrow--aqua">Need a recommendation?</p>
            <h2 className="display-title">Let’s find the right size.</h2>
          </div>
          <Link className="button button--light" to="/contact">
            Talk to the team <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>

      <EnquiryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialProduct={enquiryProduct}
      />
    </div>
  );
};

export default Products;
