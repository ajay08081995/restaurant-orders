import type { MenuItem, State } from './types'

type Row = [name: string, description: string, price: number, category: string, isVeg: boolean, image: string]

const rows: Row[] = [
  ['Cappuccino', 'Espresso with steamed milk, thick foam and cocoa', 150, 'Coffee', true, '☕'],
  ['Café Latte', 'Espresso with plenty of smooth steamed milk', 160, 'Coffee', true, '🥛'],
  ['Espresso', 'One short, strong shot', 90, 'Coffee', true, '🫘'],
  ['Cold Coffee', 'Chilled coffee blended with milk, topped with chocolate', 170, 'Coffee', true, '🧋'],
  ['Masala Chai', 'Strong tea with ginger and cardamom', 40, 'Tea & drinks', true, '☕'],
  ['Hot Chocolate', 'Warm milk and cocoa with whipped cream', 170, 'Tea & drinks', true, '🍫'],
  ['Sweet Lassi', 'Thick churned yoghurt, lightly sweet', 90, 'Tea & drinks', true, '🥛'],
  ['Fresh Lime Soda', 'Sweet, salted or both', 70, 'Tea & drinks', true, '🍋'],
  ['Veg Grilled Sandwich', 'Toasted bread filled with vegetables, chutney on the side', 160, 'Snacks', true, '🥪'],
  ['Veg Samosa', 'Two pastries with spiced potato and peas', 80, 'Snacks', true, '🥟'],
  ['French Fries', 'Crisp salted potato fries', 120, 'Snacks', true, '🍟'],
  ['Margherita Pizza', 'Tomato, mozzarella and basil', 260, 'Snacks', true, '🍕'],
  ['White Sauce Pasta', 'Pasta and vegetables in a creamy white sauce', 240, 'Snacks', true, '🍝'],
  ['Butter Croissant', 'Flaky layered pastry made with butter', 120, 'Bakery & desserts', true, '🥐'],
  ['Chocolate Brownie', 'Rich chocolate cake topped with nuts', 130, 'Bakery & desserts', true, '🟫'],
  ['Blueberry Cheesecake', 'Creamy cheesecake with blueberry topping', 190, 'Bakery & desserts', true, '🍰'],
  ['Gulab Jamun', 'Two warm milk dumplings in rose syrup', 90, 'Bakery & desserts', true, '🍮'],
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
