export const brandConfig = {
  name: 'SURAKSHA',
  legalName: 'Suraksha Beverages & Packaged Drinking Water',
  descriptor: 'Packaged Drinking Water',
  tagline: 'Pure Water. Trusted Quality. Every Drop Matters.',
  logoSrc: '/water-drop.svg',
  palette: {
    midnight: '#04121F',
    ocean: '#0A2540',
    glacier: '#5AD1F2',
    ice: '#F4FBFF',
    aquaGlow: '#A8ECFF',
    silver: '#C9D6DF'
  },
  typography: {
    display: 'Cormorant Garamond',
    sans: 'Plus Jakarta Sans',
    label: 'Inter'
  },
  contact: {
    phone: '+91 98765 43210',
    secondaryPhone: '+91 98765 00000',
    email: 'contact@surakshabeverages.demo',
    supportEmail: 'orders@surakshabeverages.demo',
    address: 'Plot 42, Crystal Springs Industrial Corridor, Sector 9',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400705',
    whatsappNumber: '919876543210'
  },
  social: {
    instagram: '',
    facebook: '',
    linkedin: ''
  },
  certifications: [
    { name: 'ISI', detail: 'Certification details pending client confirmation', verified: false },
    { name: 'FSSAI', detail: 'License details pending client confirmation', verified: false },
    { name: 'ISO', detail: 'Certification details pending client confirmation', verified: false }
  ],
  navigation: [
    { label: 'Home', to: '/' },
    { label: 'Our Story', to: '/about' },
    { label: 'Collection', to: '/products' },
    { label: 'Contact', to: '/contact' }
  ]
};

export default brandConfig;
