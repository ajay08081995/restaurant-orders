import type { MenuItem, State } from './types'

type Row = [name: string, description: string, price: number, category: string, isVeg: boolean, image: string]

const rows: Row[] = [
  ['Paneer Tikka', 'Charred cottage cheese, peppers, mint chutney', 240, 'Starters', true, '🧀'],
  ['Chicken 65', 'Crisp fried chicken, curry leaves, red chilli', 280, 'Starters', false, '🍗'],
  ['Veg Samosa', 'Two pastries with spiced potato and peas', 80, 'Starters', true, '🥟'],
  ['Dal Tadka', 'Yellow lentils finished with garlic and cumin', 190, 'Mains', true, '🍲'],
  ['Butter Chicken', 'Tandoori chicken in tomato and butter gravy', 340, 'Mains', false, '🍛'],
  ['Palak Paneer', 'Cottage cheese in smooth spinach gravy', 260, 'Mains', true, '🥬'],
  ['Hyderabadi Biryani', 'Layered rice, chicken, saffron, raita on the side', 320, 'Rice & breads', false, '🍚'],
  ['Veg Pulao', 'Basmati rice with seasonal vegetables', 200, 'Rice & breads', true, '🥕'],
  ['Garlic Naan', 'Leavened bread from the tandoor', 60, 'Rice & breads', true, '🫓'],
  ['Gulab Jamun', 'Two warm milk dumplings in rose syrup', 90, 'Desserts', true, '🍮'],
  ['Mango Kulfi', 'Slow-set frozen milk with mango', 110, 'Desserts', true, '🥭'],
  ['Masala Chai', 'Strong tea with ginger and cardamom', 40, 'Drinks', true, '☕'],
  ['Sweet Lassi', 'Thick churned yoghurt, lightly sweet', 90, 'Drinks', true, '🥛'],
  ['Fresh Lime Soda', 'Sweet, salted or both', 70, 'Drinks', true, '🍋'],
]

const menu: MenuItem[] = rows.map(([name, description, price, category, isVeg, image], i) => ({
  id: `item-${i + 1}`,
  name,
  description,
  price,
  category,
  isVeg,
  image,
  available: true,
}))

export const seedState = (newId: () => string): State => ({
  tables: [1, 2, 3, 4].map((number) => ({ id: newId(), number, createdAt: Date.now() })),
  menu: menu.map((m) => ({ ...m })),
  orders: [],
  favourites: [],
  carts: {},
})
