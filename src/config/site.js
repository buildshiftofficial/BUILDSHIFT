// Leave a value empty to hide it. Nothing here is invented.
export default {
  email: 'buildshiftofficial@gmail.com', whatsapp: '' /* digits with country code */, phone: '', location: '',
  formEndpoint: import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL + '/enquiry' : '', // e.g. your Formspree URL
  socials: [], // {label:'GitHub', url:'https://...'}
  budgets: ['Under ₹25,000', '₹25,000–₹75,000', '₹75,000–₹2,00,000', 'Above ₹2,00,000', 'Not sure yet'],
};
