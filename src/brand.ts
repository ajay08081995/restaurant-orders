/** The restaurant's name, shown to customers and the owner. Change it here and in index.html. */
export const RESTAURANT_NAME = 'Bloom & Brew'

/** Shown on the Contact us page. Anything left empty is not shown. */
export const CONTACT = {
  /** With country code, such as '+91 98765 43210'. */
  phone: '+91 72630 75356',
  whatsapp: '+91 72630 75356',
  email: 'roshnianvade15@gmail.com',
  address: '',
  /** Such as { days: 'Monday to Friday', time: '9 am to 10 pm' }. */
  hours: [{ days: 'Every day', time: '9 am to 11 pm' }] as { days: string; time: string }[],
  /** Full link to the profile. */
  instagram: 'https://www.instagram.com/_roshni_kumavat_15_',
}

/** Menu sections in the order guests see them. Any other section follows. */
export const SECTIONS = ['Coffee', 'Tea & drinks', 'Snacks', 'Bakery & desserts']
