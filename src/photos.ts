/**
 * Photos for the sample dishes. A dish shows one only while it still has its sample name and emoji,
 * so a dish the owner renames or gives a photo link never shows the wrong picture.
 */
type Photo = { dish: string; emoji: string; file: string; title: string; by: string; license: string; page: string }

const by = (kind: string) => `CC ${kind}`
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`

export const PHOTOS: Photo[] = [
  { dish: 'Espresso', emoji: '🫘', file: 'espresso', title: 'Crema espresso Akha Ama', by: 'Takeaway', license: by('BY-SA 3.0'), page: commons('Crema_espresso_Akha_Ama.jpg') },
  { dish: 'Cappuccino', emoji: '☕', file: 'cappuccino', title: 'Cappuccino with foam', by: 'Johnny Lopez', license: by('BY-SA 2.0'), page: commons('Cappuccino_with_foam.jpg') },
  { dish: 'Café Latte', emoji: '🥛', file: 'cafelatte', title: 'Caffè Latte at Sainsbury’s Low Hall', by: 'Acabashi', license: by('BY-SA 4.0'), page: commons('Caff%C3%A8_Latte_at_Sainsbury%27s_Low_Hall,_Chingford,_London_1.jpg') },
  { dish: 'Cold Coffee', emoji: '🧋', file: 'coldcoffee', title: 'Cold Coffee 2026', by: 'Sannidhishetty', license: by('BY-SA 4.0'), page: commons('Cold_Coffee_2026.jpg') },
  { dish: 'Hot Chocolate', emoji: '🍫', file: 'hotchoc', title: 'Hot cocoa in a mug', by: 'Personal Creations', license: by('BY 2.0'), page: commons('Hot_cocoa_in_a_mug_with_a_hand_sprinkling_chili_pepper_flakes_onto_the_whipped_cream_(15852162626).jpg') },
  { dish: 'Veg Grilled Sandwich', emoji: '🥪', file: 'sandwich', title: 'Vegetable grill sandwich, Ahmedabad', by: 'Jemin Ramoliya', license: by('BY-SA 4.0'), page: commons('Vegetable_grill_sandwich-Ahmedabad-Gujarat-0005.jpg') },
  { dish: 'French Fries', emoji: '🍟', file: 'fries', title: 'Bowl of fries', by: 'Philsacor', license: 'CC0', page: commons('Bowl_of_fries.jpg') },
  { dish: 'Margherita Pizza', emoji: '🍕', file: 'pizza', title: 'Margherita Originale', by: 'Mario56', license: by('BY-SA 3.0'), page: commons('Margherita_Originale.JPG') },
  { dish: 'White Sauce Pasta', emoji: '🍝', file: 'pasta', title: 'White sauce pasta', by: 'Sanika Dhumal', license: by('BY-SA 4.0'), page: commons('White_sauce_pasta.jpg') },
  { dish: 'Butter Croissant', emoji: '🥐', file: 'croissant', title: 'Croissants au beurre', by: 'Herry Wibisono', license: 'CC0', page: commons('Croissants_au_beurre_(18953292873).jpg') },
  { dish: 'Chocolate Brownie', emoji: '🟫', file: 'brownie', title: 'Brownie IMG 001', by: 'Phadke09', license: by('BY-SA 4.0'), page: commons('Brownie_IMG_001.jpg') },
  { dish: 'Blueberry Cheesecake', emoji: '🍰', file: 'cheesecake', title: 'Cheesecake with blueberry topping', by: 'Chris Gladis', license: by('BY 2.0'), page: commons('Cheesecake_with_blueberry_topping.jpg') },
  { dish: 'Paneer Tikka', emoji: '🧀', file: 'paneer', title: 'Paneer tikka', by: 'Craversbooty', license: by('BY-SA 4.0'), page: commons('Paneer_tikka_.jpg') },
  { dish: 'Chicken 65', emoji: '🍗', file: 'c65', title: 'Chicken 65 (Dish)', by: 'Amiyashrivastava', license: by('BY-SA 3.0'), page: commons('Chicken_65_(Dish).jpg') },
  { dish: 'Veg Samosa', emoji: '🥟', file: 'samosa', title: 'Samosa with chutney', by: 'Priyam1307', license: by('BY-SA 4.0'), page: commons('Samosa_with_chutney.jpg') },
  { dish: 'Dal Tadka', emoji: '🍲', file: 'dal', title: 'Dal Tadka-Delhi', by: 'AugustineKajur', license: by('BY-SA 4.0'), page: commons('Dal_Tadka-Delhi.jpg') },
  { dish: 'Butter Chicken', emoji: '🍛', file: 'butter', title: 'Chicken makhani', by: 'stu_spivack', license: by('BY-SA 2.0'), page: commons('Chicken_makhani.jpg') },
  { dish: 'Palak Paneer', emoji: '🥬', file: 'palak', title: 'Yummy Palak Paneer', by: 'Akash128', license: by('BY-SA 4.0'), page: commons('Yummy_Palak_Paneer.jpg') },
  { dish: 'Hyderabadi Biryani', emoji: '🍚', file: 'biryani', title: 'Hyderabadi Chicken Biryani', by: 'Garrett Ziegler', license: by('BY 2.0'), page: commons('Hyderabadi_Chicken_Biryani.jpg') },
  { dish: 'Veg Pulao', emoji: '🥕', file: 'pulao', title: 'Veg Rice Pulao 1', by: 'Yugaljoshi', license: by('BY-SA 4.0'), page: commons('Veg_Rice_Pulao_1.jpg') },
  { dish: 'Garlic Naan', emoji: '🫓', file: 'naan', title: 'Garlic Butter Naan', by: 'Dr. Raju Kasambe', license: by('BY-SA 4.0'), page: commons('Garlic_Butter_Naan_Food_by_Ms_Ujwala_Kasambe_DSCN1136_(1).jpg') },
  { dish: 'Gulab Jamun', emoji: '🍮', file: 'gulab', title: 'Bowl of Gulab Jamun', by: 'Ali A. Fazal', license: by('BY-SA 3.0'), page: commons('Bowl_of_Gulab_Jamun.JPG') },
  { dish: 'Mango Kulfi', emoji: '🥭', file: 'kulfi', title: 'Mango Kulfi', by: 'Prakrutim', license: by('BY-SA 4.0'), page: commons('Mango_Kulfi.jpg') },
  { dish: 'Masala Chai', emoji: '☕', file: 'chai', title: 'Milk Masala Tea', by: 'Gaurav Dhwaj Khadka', license: by('BY-SA 4.0'), page: commons('Milk_Masala_Tea.jpg') },
  { dish: 'Sweet Lassi', emoji: '🥛', file: 'lassi', title: 'Lassi served in Kulhad', by: 'Wannabefoodii', license: by('BY-SA 4.0'), page: commons('Lassi_served_in_Kulhad.jpg') },
  { dish: 'Fresh Lime Soda', emoji: '🍋', file: 'lime', title: 'Fresh Lime', by: 'Siddhantsahni28', license: by('BY-SA 4.0'), page: commons('Fresh_Lime.JPG') },
]

/** Photos of places, used on the home page. */
export const PLACES = [
  { file: 'cafe', title: 'Coffee in Montreal', by: 'Luke Chesser', license: 'CC0', page: commons('Coffee_in_Montreal_(Unsplash).jpg') },
  { file: 'latte', title: 'Rochester, United States', by: 'Lesly B. Juarez', license: 'CC0', page: commons('Rochester,_United_States_(Unsplash_d44Vd16m0LM).jpg') },
]

export const licenseUrl = (license: string) => {
  if (license === 'CC0') return 'https://creativecommons.org/publicdomain/zero/1.0/'
  const [, kind, version] = license.split(' ')
  return `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/`
}

const files = import.meta.glob<string>('./photos/*.jpg', { eager: true, query: '?url', import: 'default' })
export const photoFile = (name: string): string | undefined => files[`./photos/${name}.jpg`]

/** The picture to show for a dish: its own link, a sample photo, or nothing (its emoji is shown). */
export function photoOf({ name, image }: { name: string; image: string }) {
  if (/^https?:\/\//.test(image)) return image
  const photo = PHOTOS.find((p) => p.dish === name && p.emoji === image)
  return photo && photoFile(photo.file)
}
