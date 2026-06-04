/**
 * Full ByKeerah product seed — all scraped products from bykeerah.com
 * Images rotate through a pool of real CDN photos per category.
 */
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')
const prisma = new PrismaClient()

// ── Image pools per category ────────────────────────────────────────────────
const IMG = {
  gilded: [
    'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8843-1-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8790-1-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9164-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9140-2-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8978-1-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9359-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8627-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9122-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9020-510x637.jpeg',
  ],
  prom: [
    'https://bykeerah.com/wp-content/uploads/2026/06/IMG_5558-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6379-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6610-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6195-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1641-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9821-510x680.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5855-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5740-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5417-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9003-510x680.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_4866-510x680.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9895-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_4861-510x680.jpeg',
    'https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg',
    'https://bykeerah.com/wp-content/uploads/2024/06/IMG_4343.jpeg',
    'https://bykeerah.com/wp-content/uploads/2024/06/IMG_0196-600x800.jpeg',
    'https://bykeerah.com/wp-content/uploads/2024/06/3F367CE7-3E8F-453B-B983-295C162C2561-600x750.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1632-510x680.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1622-1-510x680.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9888-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9896-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6377-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6381-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6378-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6609-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6612-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6205-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6196-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_6200-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9004-510x680.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_4870-510x680.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_4867-510x680.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5858-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5854-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5764-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5739-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5410-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5417-1-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1565-510x886.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_9897-scaled.jpeg',
  ],
  bridal: [
    'https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2024/07/556126C5-C750-42F9-9D80-2AD40C7E690E-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9171-2-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_4861-510x680.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/03/DSC_8843-1-scaled.jpeg',
  ],
  midi: [
    'https://bykeerah.com/wp-content/uploads/2023/10/65363c04c84de.jpeg',
    'https://bykeerah.com/wp-content/uploads/2023/10/65479511f1cfe.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9164-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/03/DSC_9122-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5855-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_5858-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1632-510x680.jpeg',
    'https://bykeerah.com/wp-content/uploads/2026/05/IMG_1619-510x680.jpeg',
  ],
  mini: [
    'https://bykeerah.com/wp-content/uploads/2024/06/IMG_0196-600x800.jpeg',
    'https://bykeerah.com/wp-content/uploads/2024/06/IMG_4343.jpeg',
    'https://bykeerah.com/wp-content/uploads/2024/07/C72A3700-939C-4BF6-9405-986BB62460DB-scaled.jpeg',
    'https://bykeerah.com/wp-content/uploads/2024/06/652d9045bbebc.jpeg',
  ],
  accessories: [
    'https://bykeerah.com/wp-content/uploads/2024/06/3F367CE7-3E8F-453B-B983-295C162C2561-600x750.jpeg',
    'https://bykeerah.com/wp-content/uploads/2024/06/IMG_4343.jpeg',
  ],
}

let imgIndex = { gilded: 0, prom: 0, bridal: 0, midi: 0, mini: 0, accessories: 0 }
function nextImg(pool) {
  const imgs = IMG[pool]
  const img = imgs[imgIndex[pool] % imgs.length]
  imgIndex[pool]++
  return img
}

const SIZES = ['UK 4/US 0','UK 6/US 2','UK 8/US 4','UK 10/US 6','UK 12/US 8','UK 14/US 10','UK 16/US 12','UK 18/US 14','UK 20/US 16','UK 22/US 18','UK 24/US 20','UK 26/US 22','Custom']
const COLORS = ['As Shown', 'Custom Color']

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function isValidSlug(slug) {
  if (!slug) return false
  if (/^\d+$/.test(slug)) return false           // pure numbers
  if (/^[0-9]/.test(slug) && slug.length < 6) return false  // short numeric
  if (slug.includes('__trashed')) return false
  if (slug.includes('custom-payment')) return false
  if (slug.match(/^(125|250|270|1[0-9]{3}|2[0-9]{3}|3[0-9]{3})(-\d)?$/)) return false
  if (slug.includes('re-custom-payment')) return false
  if (slug.startsWith('men-native-set-copy')) return false
  return true
}

function guessCategory(name, slug) {
  const n = name.toLowerCase()
  const s = slug.toLowerCase()
  if (n.includes('wedding') || n.includes('bridal') || n.includes('civil wedding') || s.includes('bridal') || s.includes('wedding')) return 'bridal'
  if (n.includes('mini') || s.includes('mini-') || s.startsWith('mini')) return 'mini'
  if (n.includes('midi') || s.includes('midi') || n.includes('civil')) return 'midi'
  if (n.includes('suit') || n.includes('agbada') || n.includes('native') || n.includes('men') || n.includes('beaded top') || n.includes('applique') || n.includes('bra top') || n.includes('cape') || n.includes('set') || s.includes('suit') || s.includes('agbada')) return 'accessories'
  if (n.includes('gilded') || n.includes('empress') || n.includes('featherington') || n.includes('sterling') || n.includes('daphne') || n.includes('eloise defiant')) return 'gilded-reign'
  return 'prom-evening'
}

function imgPool(catSlug) {
  if (catSlug === 'gilded-reign') return 'gilded'
  if (catSlug === 'bridal') return 'bridal'
  if (catSlug === 'midi') return 'midi'
  if (catSlug === 'mini') return 'mini'
  if (catSlug === 'accessories') return 'accessories'
  return 'prom'
}

// ── All products scraped from bykeerah.com pages 1–30 ───────────────────────
// Format: [name, price, originalPrice|null, slug]
const RAW_PRODUCTS = [
  // Page 1
  ['Felicia Dress','900',null,'felicia-dress'],['Sybil Dress','1000',null,'sybil-dress-2'],
  ['Avon Dress','1800',null,'avon-dress'],['Nori Dress','1800',null,'nori-dress'],
  ['Shiloh Dress','1200',null,'shiloh-dress'],['Neurons Dress','1500',null,'neurons-dress'],
  ['Nerissa Dress','600',null,'nerissa-dress'],['Griselda Dress','1000',null,'griselda-dress-2'],
  ['Undine Dress','500',null,'undine-dress-2'],['Rosamund Dress','700',null,'rosamund-dress-copy'],
  ['Thomasin Dress','600',null,'thomasin-dress-copy'],['Orli Dress','700',null,'orli-dress-2'],
  ['Frida Dress','2000',null,'frida-dress'],['Paola Dress','1400',null,'paola-dress'],
  ['Nope Dress','1000',null,'nope-dress'],['Zoie Dress','900',null,'zoie-dress'],
  ['Kaylee Dress','900',null,'kaylee-dress'],['Aaliyah Dress','1000',null,'aaliyah-dress'],
  ['Floria Dress','1300',null,'floria-dress-2'],['Eliza Dress','1500',null,'eliza-dress'],
  ['Miranda Dress','1500',null,'miranda-dress'],['Amelia Dress','420','600','amelia-dress-5'],
  ['Davina Dress','700',null,'davina-dress-3'],['Lorna Dress','1400','2000','lorna-dress'],
  ['Abbie Dress','840','1200','abbie-dress'],['Clio Dress','1000',null,'clio-dress-2'],
  ['Moe Dress','840','1200','moe-dress'],['Birdie Dress','700','1000','birdie-dress'],
  ['Amity Dress','560','800','amity-dress-2'],['Mabli Dress','1400','2000','mabli-dress'],
  ['Greer Dress','420','600','greer-dress-2'],['Pax Dress','1050','1500','pax-dress'],
  ['Juniper Dress','700','1000','juniper-dress-2'],['Venetia Dress','700','1000','venetia-dress'],
  ['Elspeth Dress','700','1000','elspeth-dress'],['Jemma Dress','910','1300','jemma-dress'],
  ['Honey Dress','630','900','honey-dress'],['Maryjay Dress','350','500','maryjay-dress'],
  ['Kate Dress','350','500','kate-dress'],['Blanche Dress','560','800','blanche-dress'],
  // Page 2
  ['Drew Dress','1400','2000','drew-dress'],['Kaia Dress','1260','1800','kaia-dress-3'],
  ['Posha Dress','700','1000','posha-dress'],['Tulip Dress','1610','2300','tulip-dress'],
  ['Sian Dress','980','1400','sian-dress'],['Tansy Dress','1050','1500','tansy-dress'],
  ['Jovie Dress','700','1000','jovie-dress-2'],['Alastrina Dress','630','900','alastrina-dress'],
  ['Ysabel Dress','560','800','ysabel-dress-2'],['Roux Dress','560','800','roux-dress'],
  ['Anwen Dress','700','1000','anwen-dress'],['Verena Dress','980','1400','verena-dress'],
  ['Aminta Dress','500',null,'aminta-dress-2'],['Aminta Dress Gold','350','500','aminta-dress'],
  ['Drusilla Dress','1050','1500','drusilla-dress'],['Lolanthe Dress','1000',null,'lolanthe-dress-2'],
  ['Sidonia Dress','1750','2500','sidonia-dress'],['Petronella Dress','1400',null,'petronella-dress'],
  ['Perdita Dress','1400','2000','perdita-dress'],['Olwen Dress','560','800','olwen-dress'],
  ['Sapphira Dress','490','700','sapphira-dress'],['Gisela Dress','560','800','gisela-dress-2'],
  ['Mara Dress','500',null,'mara-dress'],['Myra Dress','500',null,'myra-dress'],
  ['Minerva Dress','150',null,'minerva-dress'],['Lucienne Dress','100',null,'lucienne-dress'],
  ['Thomasin Dress','600',null,'thomasin-dress'],['Rosamund Dress','700',null,'rosamund-dress'],
  ['Clio Dress','350','500','clio-dress'],['Undine Dress','500',null,'undine-dress'],
  ['Griselda Dress','1000',null,'griselda-dress'],['Wynn Dress','700','1000','wynn-dress-copy'],
  ['Tallulah Dress','1200',null,'tallulah-dress-3'],['Karensa Dress','1200',null,'karensa-dress-copy'],
  ['Aspen Dress','1000',null,'aspen-dress-copy'],['Sabrina Dress','400',null,'sabrina-dress-copy'],
  ['Wilma Dress','350',null,'wilma-dress-copy'],
  // Page 3
  ['Goodness Dress','500',null,'goodness-dress-copy'],['Lucentia Dress','500',null,'lucentia-dress-copy'],
  ['Dakota Dress','600',null,'dakota-dress-2'],['Lisa Dress Onion Pink','600',null,'lisa-dress-onion-pink'],
  ['Leocadia Dress','910','1300','leocadia-dress-copy'],['Leocadia Dress Classic','1000',null,'leocadia-dress'],
  ['Galatea Dress','1000',null,'galatea-dress'],['Ainslie Dress','1700',null,'ainslie-dress'],
  ['Grainne Dress','600',null,'grainne-dress'],['Drinne Dress','1000',null,'drinne-dress-2'],
  ['Arabella Dress','300',null,'arabella-dress-2'],['Luna Dress','300',null,'luna-dress-2'],
  ['Liona Dress','700',null,'liona-dress-2'],['Niyaeeh Dress Red Black','300',null,'niyaeeh-dress-red-black'],
  ['Curetta Dress Gold','600',null,'curetta-dress-gold'],['Blossom Dress','400',null,'blossom-dress-2'],
  ['Kaular Dress','800',null,'kaular-dress'],['Majesty Dress','600',null,'majesty-dress-2'],
  ['Loona Dress','350',null,'loona-dress-2'],['Lina Dress','150',null,'lina-dress-3'],
  ['Myria Dress','600',null,'myria-dress-2'],['Nectar Sequin Dress','500',null,'nectar-sequin-dress'],
  ['Paparazzi Dazzle','800',null,'paparazzi-dazzle'],['Leonna Dress','300',null,'leonna-dress'],
  ['Aelia Dress','800',null,'aelia-2'],['Bertha Dress','350',null,'bertha-dress-2'],
  ['Bibi Dress','1000',null,'bibi-dress-2'],['Paparazzi Charlotte','900',null,'paparazzi-charlotte'],
  ['Charlotte Dress','700',null,'charlotte-dress-2'],['Berkeley Dress','700',null,'berkeley-dress-2'],
  ['Zaria Dress','600',null,'zaria-dress-2'],['Payton Dress','400',null,'payton-dress-2'],
  ['Calista Dress','600',null,'calista-dress-5'],['Josie Dress','700',null,'josie-dress-2'],
  ['Zara Dress','500',null,'zara-dress-2'],['Mini Onyx','300',null,'mini-onyx-2'],
  ['Daria Dress','1800',null,'daria-dress-2'],['Mini Ruby','300',null,'mini-ruby-2'],
  // Page 4
  ['Susu Civil Wedding Midi Dress','200',null,'susu-civil-wedding-midi-dress-3'],
  ['Mini Ava','200',null,'mini-ava-2'],['Allison Civil Wedding Midi Dress','500',null,'allison-civil-wedding-midi-dress'],
  ['Mini Sasha','300',null,'mini-sasha-2'],['Natalie Civil Wedding Midi Dress','200',null,'natalie-civil-wedding-midi-dress'],
  ['Mini Raven','150',null,'mini-raven-2'],['Lillie Civil Wedding Midi Dress','250',null,'lillie-civil-wedding-midi-dress-2'],
  ['Bella Civil Wedding Midi Dress','200',null,'bella-civil-wedding-midi-dress'],
  ['Nectar Seah','400',null,'nectar-seah'],['Berla Midi Dress','300',null,'berla-midi-dress'],
  ['Maura Midi Dress','200',null,'maura-midi-dress'],['The Nadia Dress','1200',null,'the-nadia-dress'],
  ['Beatrice Sequin Midi Dress','100',null,'beatrice-sequin-midi-dress'],['Leilan Dress','150',null,'leilan-dress-2'],
  ['Beane Dress','100',null,'beane-dress-2'],['Maloney Dress','300',null,'maloney-dress-2'],
  ['Lana Dress','500',null,'lana-dress'],['Katelyn Dress','200',null,'katelyn-dress-2'],
  ['Amely Dress','400',null,'amely-dress-4'],['Samiah Dress','100',null,'samiah-dress-2'],
  ['Jabriea Dress','150',null,'jabriea-dress'],['Zariah Dress','150',null,'zariah-dress-2'],
  ['Samantha Dress','300',null,'samantha-dress-2'],['Francesca Dress','700',null,'francesca-dress-2'],
  ['Vera Dress','300',null,'vera-dress'],['Gisela Dress','500',null,'gisela-dress'],
  ['Estella Dress','400',null,'estella-dress'],['Eloin Dress','600',null,'eloin-dress'],
  ['Roxanne Dress','500',null,'roxanne-dress'],['Beryl Dress','500',null,'beryl-dress'],
  ['Theodora Dress','700',null,'theodora-dress'],['Cotta Dress','400',null,'cotta-dress'],
  ['Quince Dress','500',null,'quince-dress-2'],['Fern Dress','1200',null,'fern-dress-2'],
  ['Tolyn Dress','1300',null,'tolyn-dress'],['Quint Dress','600',null,'quint-dress'],
  ['Levite Dress','300',null,'levite-dress'],
  // Page 5
  ['Ciara Dress','400',null,'ciara-dress-2'],['Zima Dress','600',null,'zima-dress-2'],
  ['Sosa Dress','600',null,'sosa-dress'],['Kora Dress','350',null,'kora-dress-2'],
  ['Bliar Dress','400',null,'bliar-dress-2'],['Cressy Dress','600',null,'cressy-dress-2'],
  ['Mavita Gold Dress','300',null,'mavita-gold-dress'],['Emorie Dress','400',null,'emorie-dress-2'],
  ['Jumal Dress','450',null,'jumal-dress-2'],['Nerina Dress','350',null,'nerina-dress'],
  ['Lunas Kiss','1500',null,'lunas-kiss-2'],['Violleta Dress Black Lemon','350',null,'violleta-dress-black-lemon'],
  ['Mira Dress','500',null,'mira-dress-3'],['Dreyla Dress','400',null,'dreyla-dress-2'],
  ['Kila Dress','400',null,'kila-2'],['Isolde Dress','350',null,'isolde-dress-3'],
  ['Ruthie Dress','200',null,'ruthie-dress'],['Paparazzi Audrey','500',null,'paparazzi-audrey'],
  ['Lauriee Dress','500',null,'lauriee-dress-2'],['Eva Dress','500',null,'eva-dress-3'],
  ['Anastasia Dress','500',null,'anastasia-dress-2'],['Dinar Dress','600',null,'dinar-dress-2'],
  ['Naveah Dress','500',null,'naveah-dress-2'],['Mila Dress','150',null,'mila-dress'],
  ['Lucinda Dress','400',null,'lucinda-dress-2'],['Iyawo Alayo','1500',null,'iyawo-alayo'],
  ['Nelly Dress','400',null,'nelly-dress-2'],['Precious Dress','150',null,'precious-dress-2'],
  ['Mable Dress','350',null,'mable-dress'],['Goodness Dress','700','1000','goodness-dress-2'],
  ['Penelope Dress','400',null,'penelope-dress-2'],['Tilly Dress','400',null,'tilly-dress'],
  ['Carly Dress','500',null,'carly-dress'],['Wanda Dress','1000',null,'wanda-dress'],
  ['Anya Dress','500',null,'anya-dress'],['Ugo Di Ya Dress','1500',null,'ugo-di-ya-dress-3'],
  ['Nicky Dress Black Gold','600',null,'nicky-dress-2'],['Tiannah Blue Dress','250',null,'tiannah-blue-dress'],
  ['Emerly Burgundy Dress','300',null,'emerly-burgundy-dress'],
  // Page 6
  ['Yore Dress','700',null,'yore-dress'],['Cindie Gold Dress','500',null,'cindie-gold-dress'],
  ['Miame Gold Black Dress','300',null,'miame-gold-and-black-dress'],['Melis Dress','250',null,'melis-dress-2'],
  ['Pandora Green Dress','500',null,'pandora-green-dress'],['Zulema Dress','400',null,'zulema-dress'],
  ['Diantha Dress','400',null,'diantha-dress'],['Vail Dress','300',null,'vail-dress'],
  ['Reese Dress','1050','1500','reese-dress'],['Sol Dress','1050','1500','sol-dress'],
  ['Saxon Dress','700','1000','saxon-dress'],['Vida Dress','1050','1500','vida-dress'],
  ['Violetta Dress','840','1200','violetta-dress'],['Aveline Dress','700','1000','aveline-dress-2'],
  ['Cressy Dress Classic','700','1000','cressy-dress'],['Reeva Dress','700','1000','reeva-dress'],
  ['Ottilie Dress','450',null,'ottilie-dress'],['Caitlin Dress','630','900','caitlin-dress'],
  ['Dolores Dress','700','1000','dolores-dress'],['Dalia Dress','840','1200','dalia-dress'],
  ['Colette Dress','490','700','colette-dress'],['Christabel Dress','1190','1700','christabel-dress'],
  ['Blythe Dress','1050','1500','blythe-dress'],['Bronwyn Dress','1050','1500','bronwyn-dress'],
  ['Ami Dress','420','600','amity-dress'],['Adelaide Dress','560','800','adelaide-dress'],
  ['Alba Dress','700','1000','alba-dress'],['Jenna Dress','560','800','jenna-dress'],
  ['Rita Dress','1260','1800','rita-dress'],['Francesca Dress','700','1000','francesca-dress'],
  ['Hattie Dress','700','1000','hattie-dress'],['Bibi Dress Classic','980','1400','bibi-dress'],
  ['Goldie Dress','840','1200','goldie-dress'],['Nyla Dress','560','800','nyla-dress-2'],
  ['Ranayia Dress','910','1300','ranayia-dress'],['Oreigns Dress','700','1000','oreigns-dress'],
  // Page 7
  ['Gia Dress','1050','1500','gia-dress'],['Jensen Dress','1050','1500','jensen-dress'],
  ['Loveth Dress','910','1300','loveth-dress'],['Bliss Dress','560','800','bliss-dress'],
  ['Sybil Dress','1400','2000','sybil-dress'],['Etta Dress','490','700','etta-dress'],
  ['Fern Dress','1050','1500','fern-dress'],['Daria Dress','1260','1800','daria-dress'],
  ['Ellen Dress','490','700','ellen-dress'],['Lara Dress','500',null,'lara-dress'],
  ['Kaia Dress','420','600','kaia-dress-2'],['Jovie Dress','700','1000','jovie-dress'],
  ['Una Dress','840','1200','una-dress'],['Paloma Dress','700','1000','paloma-dress'],
  ['Reina Dress','980','1400','reina-dress'],['Raya Dress','840','1200','raya-dress'],
  ['Pearl Dress','630','900','pearl-dress'],['Thea Dress','700','1000','thea-dress'],
  ['Sybil Classic','770','1100','sybil'],['Whitley Dress','910','1300','whitley-dress'],
  ['Wren Dress','630','900','wren-dress-2'],['Zella Dress','490','700','zella-dress'],
  ['Zoya Dress','980','1400','zoya-dress'],['Zuri Dress','420','600','zuri-dress'],
  ['Zara Dress','800',null,'zara-dress'],['Rhea Dress','1800',null,'rhea-dress-2'],
  ['Demi Dress','1800',null,'demi-dress'],['Denise Dress','2300',null,'denise-dress'],
  ['Trinity Dress','900',null,'trinity-dress'],['Nia Dress','1300',null,'nia-dress'],
  ['Kelsey Dress','1200',null,'kelsey-dress-2'],['Henrietta Dress','1500',null,'henrietta-dress'],
  ['Rosalind Dress','980','1400','rosalind-dress'],['Clementine Dress','1000',null,'clementine-dress'],
  ['Gwen Dress','1000',null,'gwen-dress'],['Clarissa Dress','500',null,'clarissa-dress-2'],
  ['Evangeline Dress','1200',null,'evangeline-dress'],['Imogen Dress','1000',null,'imogen-dress'],
  ['Mercilino Dress','500',null,'mercilino-dress'],['Carol Dress','900',null,'carol-dress'],
  // Page 8
  ['Andrea Dress','1200',null,'andrea-dress'],['Tessa Dress','1300',null,'tessa-dress'],
  ['Jocelyn Dress','500',null,'jocelyn-dress'],['Esme Dress','700',null,'esme-dress-3'],
  ['Eloise Dress','1500',null,'eloise-dress'],['Callie Dress','1000',null,'callie-dress'],
  ['Iris Dress','900',null,'iris-dress'],['Fiora Dress','1300',null,'fiora-dress'],
  ['Nance Dress','700',null,'nance-dress'],['Nola Dress','800',null,'nola-dress'],
  ['Sariah Dress','1200',null,'sariah-dress'],['Alora Dress','1200',null,'alora-dress'],
  ['Talia Dress','1200',null,'talia-dress'],['Orla Dress','1300',null,'orla-dress'],
  ['Fallon Dress','1100',null,'fallon-dress-2'],['Sloane Dress','1000',null,'sloane-dress-2'],
  ['Lennox Dress','700',null,'lennox-dress-2'],['Athena Dress','700',null,'athena-dress'],
  ['Harlow Dress','1300',null,'harlow-dress-2'],['Teal Dress','700',null,'teal-dress'],
  ['Karter Dress','1400',null,'karter-dress'],['Auden Dress','1000',null,'auden-dress'],
  ['Zola Dress','800',null,'zola-dress'],['Wren Dress Classic','1300',null,'wren-dress'],
  ['Veda Dress','1300',null,'veda-dress'],['Hollis Dress','1700',null,'hollis-dress'],
  ['Shay Dress','800',null,'shay-dress-2'],['Josie Dress Classic','1000',null,'josie-dress'],
  ['Landry Dress','900',null,'landry-dress'],['Berkeley Dress Classic','1000',null,'berkeley-dress'],
  ['Ainsley Dress','1200',null,'ainsley-dress'],['Zaria Dress','630','900','zaria-dress'],
  ['Clarissa Dress Classic','900',null,'clarissa-dress'],['Jessamine Dress','700',null,'jessamine-dress'],
  ['Calista Dress Classic','800',null,'calista-dress-4'],['Kaida Dress','1000',null,'kaida-dress'],
  ['Novalie Dress','1000',null,'novalie-dress-2'],['Elysia Dress','1300',null,'elysia-dress-2'],
  ['Lunara Dress','420','600','lunara-dress'],
  // Page 9
  ['Rejoice Dress','700','1000','novalie-dress'],['Gloria Dress','1000',null,'gloria-dress'],
  ['Amaryllis Dress','1000',null,'amaryllis-dress'],['Elodie Dress','700',null,'elodie-deess'],
  ['Solene Dress','1000',null,'solene-dress'],['Nyx Dress','450',null,'nyx-dress'],
  ['Zephyra Dress','900',null,'zephyra-dress'],['Soraya Dress','980','1400','soraya-dress'],
  ['Iskra Dress','1120','1600','iskra-dress'],['Ysabel Dress','840','1200','ysabel-dress'],
  ['Vee Dress','630','900','vee-dress'],['Phoenix Dress','840','1200','phoenix-dress'],
  ['Capri Dress','700','1000','capri-dress'],['Ember Dress','840','1200','ember-dress'],
  ['Halo Dress','840','1200','halo-dress'],['Indie Dress','840','1200','indie-dress'],
  ['Bristol Dress','560','800','bristol-dress'],['Dakota Dress','840','1200','dakota-dress'],
  ['Bellamy Dress','700','1000','bellamy-dress'],['Sutton Dress','630','900','sutton-dress'],
  ['Monroe Dress','1610','2300','monroe-dress'],['Lennox Dress Classic','840','1200','lennox-dress'],
  ['Presley Dress','1050','1500','presley-dress'],['Oakley Dress','910','1300','oakley-dress'],
  ['Harlow Dress Classic','700','1000','harlow-dress'],['Blakely Dress','1050','1500','blakely-dress'],
  ['Lyric Dress','1050','1500','lyric-dress'],['Odessa Dress','700','1000','odessa-dress'],
  ['Xanthe Dress','840','1200','xanthe-dress'],['Lone Dress','1050','1500','lone-dress'],
  ['Briony Dress','1050','1500','briony-dress'],['Zadie Dress','840','1200','zadie-dress'],
  ['Cosima Dress','1400','2000','cosima-dress'],['Tallulah Dress','840','1200','tallulah-dress'],
  ['Pandora Dress','700','1000','pandora-dress'],
  // Page 10
  ['Lyla Dress','840','1200','lyla-dress'],['Teagan Dress','560','800','teagan-dress'],
  ['Rylee Dress','910','1300','rylee-dress'],['Addison Dress','700','1000','addison-dress'],
  ['Lucille Dress','910','1300','lucille-dress'],['Hope Dress','490','700','hope-dress'],
  ['Kelsey Dress Classic','910','1300','kelsey-dress'],['Cora Dress','490','700','cora-dress'],
  ['Genesis Dress','910','1300','genesis-dress'],['Cala Dress','700','1000','cala-dress'],
  ['Grace Dress','420','600','grace-dress'],['Layla Dress','910','1300','layla-dress'],
  ['Mercy Dress','1400','2000','mercy-dress'],['Nadia Dress','910','1300','nadia-dress'],
  ['Nana Dress','980','1400','nana-dress'],['Willa Dress','630','900','willa-dress'],
  ['Daphne Dress','630','900','daphne-dress'],['Gemma Dress','630','900','gemma-dress'],
  ['Xenia Dress','840','1200','xenia-dress'],['Beatrice Dress','700','1000','beatrice-dress'],
  ['Esme Dress Classic','630','900','esme-dress-2'],['Matilda Dress','560','800','matilda-dress'],
  ['Peyton Dress','770','1100','peyton-dress'],['Parker Dress','350','500','parker-dress'],
  ['Reagan Dress','700','1000','reagan-dress'],['Morgan Dress','700','1000','morgan-dress'],
  ['Isla Dress','700','1000','isla-dress'],['Brielle Dress','700','1000','brielle-dress'],
  ['Isadora Dress','910','1300','isadora-dress'],['Luciana Dress','700','1000','luciana-dress'],
  ['Regina Dress','910','1300','regina-dress'],
  // Page 11
  ['Maxine Dress','280','400','maxine-dress'],['Antonia Dress','700','1000','antonia-dress'],
  ['Octavia Dress','420','600','octavia-dress'],['Valeria Dress','840','1200','valeria-dress'],
  ['Blair Dress','840','1200','blair-dress'],['Scarlett Dress','980','1400','scarlett-dress'],
  ['Payton Dress Classic','490','700','payton-dress'],['Eliana Dress','700','1000','eliana-dress'],
  ['Ophelia Dress','840','1200','ophelia-dress-2'],['Esme Dress Premium','1050','1500','esme-dress'],
  ['Kiara Dress','700','1000','kiara-dress'],['Simea Dress','840','1200','simea-dress'],
  ['Shirah Dress','560','800','shirah-dress'],['Ladia Dress','700','1000','ladia-dress'],
  ['Lyra Dress','560','800','lyra-dress'],['Bianca Dress','490','700','bianca-dress'],
  ['Adriana Dress','700','1000','adriana-dress'],['Sienna Dress','700','1000','sienna-dress'],
  ['Elara Dress','1050','1500','elara-dress-2'],['Aubrey Dress','560','800','aubrey-dress'],
  ['Pene Dress','700','1000','penelope-dress'],['Riley Dress','700','1000','riley-dress'],
  ['Chloe Dress','560','800','chloe-dress'],['Skylar Dress','490','700','skylar-dress'],
  ['Charlotte Dress','700','1000','charlotte-dress'],['Willow Dress','490','700','willow-dress'],
  ['Avaloe Dress','630','900','avaloe-dress'],['Isabell Dress','700','1000','isabell-dress'],
  ['Isabella Dress','630','900','isabella-dress'],['Luna Dress Classic','350','500','luna-dress'],
  ['Arabella Dress','350','500','arabella-dress'],['Ava Dress','630','900','ava-dress'],
  // Page 12
  ['Anastasia Dress Classic','560','800','anastasia-dress'],['Mia Dress','1050','1500','mia-dress'],
  ['Leban Dress','630','900','leban-dress'],['Leaven Dress','350','500','leaven-dress'],
  ['Jalyn Dress','560','800','jalyn-dress'],['Drinne Dress','910','1300','drinne-dress'],
  ['Essien Dress','420','600','essien-dress'],['Sister Dress','1050','1500','sister-dress'],
  ['Quiner Dress','840','1200','quiner-dress'],['Maria Dress','490','700','maria-dress'],
  ['Rina Dress','630','900','rina-dress'],['Audrey Dress','700','1000','audrey-dress'],
  ['Marceta Dress','630','900','marceta-dress'],['Liona Dress Classic','700','1000','liona-dress'],
  ['Niteria Dress','560','800','niteria-dress-copy'],['Cherrie Dress','910','1300','cherrie-dress'],
  ['Lauriee Dress Red','630','900','lauriee-dress-red'],['Naveah Dress Gold','910','1300','naveah-dress-gold'],
  ['Marey Dress','630','900','marey-dress'],['Elsa Dress','1400','2000','elsa-dress'],
  ['Dorah Sequin Evening Dress','490','700','dorah-sequin-evening-dress'],
  ['Ladie Sequin Evening Dress','490','700','ladie-sequin-evening-dress'],
  ['Tina Beaded Prom Dress','910','1300','tina-beaded-prom-dress'],
  ['Liana Dress','1260','1800','liana-dress'],['Reelah Dress','1050','1500','reelah-dress'],
  ['Cindie Dress Gold','560','800','cindie-dress-gold'],
  // Page 13
  ['Ivan Dress','630','900','ivan-dress-2'],['Ashine Dress','700','1000','ashine-dress'],
  ['Lolly Dress','840','1200','lolly-dress'],['Ayesha Dress','560','800','ayesha-dress'],
  ['Eden Dress Dark Gold','560','800','eden-dress-dark-gold'],['Mila Dress Mini','245','350','mila-dress-2'],
  ['Lisa Dress Pink','700','1000','lisa-dress-pink'],['Niyaeeh Dress Purple','350','500','niyaeeh-dress-purple'],
  ['Mensieba Dress Grey','840','1200','mensieba-dress-grey'],['Helen Dress','770','1100','helen-dress-copy'],
  ['Victorine Dress','490','700','victorine-dress'],['Emerly Dress Gold','350','500','emerly-dress-gold'],
  ['Mensieba Dress Yellow','700','1000','mensieba-dress-yellow'],['Mensieba Dress Gold','700','1000','mensieba-dress-gold'],
  ['Tamara Dress','315','450','tamara-dress'],['Eva Dress Gold','700','1000','eva-dress-gold'],
  ['Blossom Dress Classic','420','600','blossom-dress'],['Cindie Dress Black','560','800','cindie-dress-black'],
  ['Violleta Dress Grey','420','600','violleta-dress-grey'],['Niyaeeh Dress Black','350','500','niyaeeh-dress-black'],
  ['Cindie Dress Pink','560','800','cindie-dress-peach'],['Cindie Dress Purple','560','800','cindie-dress-purple'],
  ['Miame Dress Black','280','400','miame-dress-black'],['Tei Dress','840','1200','tei-dress'],
  ['Monica Sequin Dress','245','350','monica-sequin-dress-2'],['Majesty Dress Classic','700','1000','majesty-dress'],
  ['Peace Dress','1120','1600','peace-dress'],['Goddess Dress','1050','1500','goddess-dress-2'],
  ['Cassie Prom Dress','630','900','cassie-prom-dress'],['Wanneta Dress','700','1000','wanneta-dress'],
  ['Talise Sequin Evening Dress','350','500','talise-sequin-evening-dress'],
  ['Neema Prom Dress','560','800','neema-prom-dress'],
  // Page 14
  ['Neemah Dress','245','350','neemah-dress'],['Lisa Dress Purple','700','1000','lisa-dress'],
  ['Ruth Dress','630','900','ruth-dress-2'],['Suzie Dress','910','1300','suzie-dress-2'],
  ['Marie Dress','980','1400','marie-dress-2'],['Lily Tulle Dress','1400','2000','lily-tulle-dress-2'],
  ['Amie Dress','700','1000','amie-dress-3'],['Mira Dress Classic','490','700','mira-dress'],
  ['Marieh Dress','350','500','marieh-dress'],['Paparazzi Celeste','1050','1500','paparazzi-celeste'],
  ['Valentina Dress','700','1000','valentina-dress-2'],
  ['Chanel Luxury Dress Burnt Orange','910','1300','chanel-luxury-dress-2'],
  ['Eva Dress Silver','700','1000','eva-dress-2'],['Florida Dress','560','800','prom-dinner-red-carpet-event-dress'],
  ['Lizzorah Dress','630','900','prom-lace-black-corset-red-carpet-gown'],
  ['ShimmerLuxe Gown','224','320','dinner-holiday-mesh-rhinestone-gown'],
  ['Starlight Mesh Gown','245','350','rhinestone-mesh-evening-and-dinner-gown'],
  ['Reeina Stone Dress','175','250','reeina-stone-dress'],
  ['Rheana Dress','910','1300','prom-dress-dinner-outings-dress-wedding-dress-red-carpet-gowns-ruffle-dress-tulle-dress'],
  ['Crystal Rogue Dress','910','1300','crystal-rogue-dress'],
  ['Ivory Elegance','2000',null,'ivory-elegance'],['Enchanted Bloom','1500',null,'enchanted-bloom'],
  ['Eternal Embrace','1500',null,'luxury-wedding-dress-with-exquisite-beaded-lace'],
  ['Curetta Dress','700','1000','curetta-dress-copy'],['Eden Dress Light Gold','560','800','prom-dress-3'],
  // Page 15
  ['Jumal Dress Classic','560','800','jumal-dress'],['Halen Dress','980','1400','halen-dress'],
  ['Davina Dress Classic','245','350','davina-dress'],['Naija Elan','910','1300','naija-elan'],
  ['Royal Dress','420','600','royal-dress'],['Shalyn Dress','560','800','shalyn-dress'],
  ['Iren Dress','420','600','iren-dress'],['Ugo Di Ya Dress Classic','1260','1800','ugo-di-ya-dress'],
  ['Ivie Dress','700','1000','ivie-dress'],['Iyawo Alayo Classic','1400','2000','lade-dress'],
  ['Loona Dress Classic','420','600','loona-dress'],['Ladrina Dress','840','1200','ladrina-dress'],
  ['Joey Dress','630','900','joey-dress'],['Briana Dress','490','700','briana-dress'],
  ['Ever Dress','420','600','ever-dress'],['Sheila Dress','560','800','sheila-dress'],
  ['Hershley Dress','350','500','hershley-dress'],['Phareeda Dress','420','600','phareeda-dress'],
  ['Rever Dress','560','800','rever-dress'],['Elyna Dress','350','500','elyna-dress'],
  ['Lovelyn Dress','490','700','lovelyn-dress'],['Meenah Dress','420','600','meenah-dress'],
  ['Ginna Dress','350','500','ginna-dress'],['Breny Dress','350','500','breny-dress'],
  ['Phiona Dress','490','700','phiona-dress'],['Phine Dress','560','800','phine-dress'],
  ['Sephina Dress','630','900','sephina-dress'],['Dina Dress','700','1000','dina-dress'],
  ['Danny Dress','630','900','danny-dress'],['Meedah Dress','420','600','meedah-dress'],
  ['Sema Dress','560','800','sema-dress'],
  // Page 16
  ['Christine Dress','350','500','christine-dress'],['Jacquette Dress','280','400','jacquette-dress'],
  ['Oliver Dress','350','500','oliver-dress'],['Maliyah Dress','280','400','maliyah-dress'],
  ['Kimmy Dress Luxury','910','1300','kimmy-dress'],['Rena Dress','560','800','rena-dress'],
  ['Alicia Beaded Dress','400',null,'alicia-beaded-dress'],['Desire Beaded Top','100',null,'desire-beaded-top'],
  // Page 17
  ['Bever Dress','910','1300','bever-dress'],['Andy Dress','1000',null,'andy-dress'],
  ['Rhoda Dress','1500',null,'rhoda-dress'],['Wanni Dress','2500',null,'wanni-dress'],
  ['Amira Dress','1500',null,'amira-dress'],['Phina Dress','1400','2000','phina-dress'],
  ['Heny Dress','2100','3000','heny-dress'],['Leena Dress','350','500','leena-dress'],
  ['Phareda Dress','350','500','phareda-dress'],['Pheva Dress','840','1200','pheva-dress'],
  ['Binjo Dress','840','1200','binjo-dress'],['Yisha Dress','490','700','yisha-dress'],
  ['Quinns Dress','560','800','quinns-dress'],['Tisa Dress','315','450','tisa-dress'],
  ['Bina Dress','400',null,'bina-dress'],['Rybenna Dress','500',null,'rybenna-dress'],
  ['Ridina Dress','250',null,'ridina-dress'],['Indih Dress','350',null,'indih-dress'],
  ['Banny Dress','400',null,'banny-dress'],['Ima Dress','490','700','ima-dress'],
  ['Lolade Dress','490','700','lolade-dress'],['Lola Dress Classic','560','800','lola-dress'],
  ['Ayisha Dress','420','600','ayisha-dress'],['Lenard Dress','280','400','lenard-dress'],
  ['Demar Dress','280','400','demar-dress'],['Rheada Dress','700','1000','rheada-dress'],
  ['Tabitha Dress','700','1000','tabitha-dress'],
  // Page 18
  ['Zuny Dress','840','1200','zuny-dress'],['Dreyla Dress Classic','560','800','dreyla-dress'],
  ['Keyla Dress','280','400','keyla-dress'],['Annila Dress','420','600','annila-dress'],
  ['Kemi Dress','560','800','kemi-dress'],['Dinar Dress Classic','700','1000','dinar-dress'],
  ['Zima Dress Classic','700','1000','zima-dress'],['Mina Dress','840','1200','mina-dress'],
  ['Kila Classic','490','700','kila'],['Ryna Dress','245','350','ryna-dress'],
  ['Kath Dress','490','700','kath-dress'],['Neila Dress','1050','1500','neila-dress'],
  ['Lima Dress','630','900','lima-dress'],['Rom Dress','910','1300','rom-dress'],
  ['Cheche Dress','700','1000','cheche-dress'],['Mimi Dress','840','1200','mimi-dress'],
  ['Era Dress','840','1200','era-dress'],['Kemal Dress','700','1000','kemal-dress'],
  ['Quinn Dress','420','600','quinn-dress'],['Demmy Dress','420','600','demmy-dress'],
  ['Ron Dress','595','850','ron-dress'],['Hekma Dress','700','1000','hekma-dress'],
  ['Haqeema Dress','1050','1500','haqeema-dress'],['Winslow Dress','560','800','winslow-dress'],
  ['Banie Dress','630','900','banie-dress'],['Eureka Dress','560','800','eureka-dress'],
  ['Myria Dress Classic','630','900','myria-dress'],['Aduni Dress','350','500','aduni-dress'],
  ['Simi Dress','350','500','simi-dress'],['Kire Dress','700','1000','kire-dress'],
  ['Abike Dress','420','600','abike-dress'],['Sarah Dress','1400','2000','sarah-dress'],
  // Page 19
  ['Olivia Dress','490','700','olivia-dress'],['Anifat Dress','490','700','anifat-dress'],
  ['Daniella Dress','490','700','daniella-dress'],['Joyce Dress','315','450','joyce-dress'],
  ['Layo Dress','910','1300','layo-dress'],['Anet Dress','490','700','anet-dress'],
  ['Jane Dress','280','400','jane-dress'],['Dinah Dress','560','800','dinah-dress'],
  ['Shayo Dress','350','500','shayo-dress'],['Samie Dress','630','900','samie-dress'],
  ['Kora Dress Classic','420','600','kora-dress'],['Zora Dress','980','1400','zora-dress'],
  ['Haven Dress','910','1300','haven-dress'],['Celyn Dress','700','1000','celyn-dress'],
  ['Zema Dress','420','600','zema-dress'],['Lennon Dress','700','1000','lennon-dress'],
  ['Keziah Dress','350','500','keziah-dress'],['Kelyn Dress','490','700','kelyn-dress'],
  ['Sima Dress','630','900','sima-dress'],['Rowan Dress','280','400','rowan-dress'],
  ['Maven Dress','420','600','maven-dress'],['Isley Dress','910','1300','isley-dress'],
  ['Kathlyn Dress','315','450','kathlyn-dress'],['Kairo Dress','280','400','kairo-dress'],
  ['Kehlani Dress','630','900','kehlani-dress'],['Nyra Dress','700','1000','nyra-dress'],
  ['Rhea Dress Classic','700','1000','rhea-dress'],['Amara Dress','700','1000','amara-dress'],
  ['Shania Dress','350','500','shania-dress'],['Jade Dress','840','1200','jade-dress'],
  ['Ayla Dress','560','800','ayla-dress'],['Juno Dress','350','500','juno-dress'],
  ['Sloane Dress Classic','700','1000','sloane-dress'],['Briar Dress','910','1300','briar-dress'],
  ['Kaia Dress Classic','560','800','kaia-dress'],['Camillea Dress','630','900','camillea-dress'],
  ['Tenish Dress','630','900','tenish-dress'],
  // Page 20
  ['Sophie Dress','350','500','sophie-dress'],['Mika Dress','700','1000','mika-dress'],
  ['Ivan Dress Classic','770','1100','ivan-dress'],['Ange Dress','910','1300','ange-dress'],
  ['Amanda Dress','560','800','amanda-dress'],['Shanemos Dress','420','600','shanemos-dress'],
  ['Kayla Dress','455','650','kayla-dress'],['Lauriee Dress Classic','630','900','lauriee-dress'],
  ['Sancia Dress','910','1300','sancia-dress'],['Pillay Dress','560','800','pillay-dress'],
  ['Rulani Dress','910','1300','rulani-dress'],['Zarah Dress','980','1400','zarah-dress'],
  ['Zukula Dress','350','500','zukula-dress'],['Juliana Dress','420','600','juliana-dress'],
  ['Maggie Dress','560','800','maggie-dress'],['Kaneisha Dress','560','800','kaneisha-dress'],
  ['Betty Dress','280','400','betty-dress'],['Kamal Dress','980','1400','kamal-dress'],
  ['Muriel Dress','420','600','muriel-dress'],['Tebrie Dress','490','700','tebrie-dress'],
  ['Tanaa Dress','700','1000','tanaa-dress'],['Kanoel Dress','245','350','kanoel-dress'],
  ['Maniibi Dress','420','600','maniibi-dress'],['Calbrielle Dress','840','1200','calbrielle-dress'],
  ['Tayzaa Dress','350','500','tayzaa-dress'],['Chelly Dress','210','300','chelly-dress'],
  ['Slimie Dress','490','700','slimie-dress'],['Monay Dress','560','800','monay-dress'],
  ['Zii Dress','245','350','zii-dress'],['Neenah Dress','910','1300','neenah-dress'],
  ['Monikk Dress','630','900','monikk-dress'],['Otiem Dress','560','800','otiem-dress'],
  ['Aggie Dress','490','700','aggie-dress'],['Renee Dress','560','800','renee-dress'],
  ['Howell Dress','490','700','howell-dress'],['Ceecili Dress','910','1300','ceecili-dress'],
  ['Juzhu Dress','910','1300','juzhu-dress'],['Levaya Dress','560','800','levaya-dress'],
  // Page 21
  ['Symone Dress','840','1200','symone-dress'],['Cladiie Dress','700','1000','cladiie-dress'],
  ['Jimez Dress','350','500','jimez-dress'],['Dinatee Dress','490','700','dinatee-dress'],
  ['Akerae Dress','490','700','akerae-dress'],['Gaysha Dress','420','600','gaysha-dress'],
  ['Lasya Dress','490','700','lasya-dress'],['Oxyz Dress','840','1200','oxyz-dress'],
  ['Tarbeny Dress','560','800','tarbeny-dress'],['Mareema Dress','700','1000','mareema-dress'],
  ['Bertha Dress Classic','350','500','bertha-dress'],['Naria Dress','840','1200','naria-dress'],
  ['Mavita Dress','280','400','mavita-dress'],['Cindie Dress Green','560','800','cindie-dress'],
  ['Kiham Dress','350','500','kiham-dress'],['Turpentina Dress','700','1000','turpentina-dress-2'],
  ['Adrianee Dress','350','500','adrianee-dress'],['Jolade Dress','210','300','jolade-dress'],
  ['Raphie Dress','595','850','raphie-dress'],['Culzie Dress','840','1200','culzie-dress'],
  ['Wonsieda Dress','280','400','wonsieda-dress'],['Baetrivia Dress','980','1400','baetrivia-dress'],
  ['Chalina Dress','490','700','chalina-dress'],['Lundae Dress','700','1000','lundae-dress'],
  ['Chritiee Dress','560','800','chritiee-dress'],['Janieeve Dress','350','500','janieeve-dress'],
  ['Kokoe Dress','385','550','kokoe-dress'],['Amarh Dress','420','600','amarh-dress'],
  ['Buileh Dress','700','1000','buileh-dress'],['Alesita Dress','560','800','alesita-dress'],
  ['Dolapor Dress','770','1100','dolapor-dress'],['Jiliyah Dress','910','1300','jiliyah-dress'],
  ['Emorie Dress Classic','350','500','emorie-dress'],['Denys Dress','560','800','denys-dress'],
  ['Lumiere Dress','385','550','lumiere-dress'],['Eyla Dress','560','800','eyla-dress'],
  ['Naylor Dress','280','400','naylor-dress'],['Mikyka Dress','490','700','mikyka-dress'],
  // Page 22
  ['Chantilie Dress','700','1000','chantilie-dress'],['Lorier Dress','910','1300','lorier-dress'],
  ['Toniette Dress','490','700','toniette-dress'],['Magdy Dress','490','700','magdy-dress'],
  ['Niyma Dress','350','500','niyma-dress'],['Neeyar Dress','840','1200','neeyar-dress'],
  ['Noyah Dress','700','1000','noyah-dress'],['Deniyary Dress','350','500','deniyary-dress'],
  ['Niecey Dress','630','900','deniyarh-dress'],['Zeniya Dress','560','800','cheryl-dress-copy'],
  ['Jaediam Dress','350','500','jaediam-dress'],['Shay Classic','595','850','shay'],
  ['Shay Dress Classic','700','1000','shay-dress'],['Shauna Dress','700','1000','shauna-dress'],
  ['Cheryl Dress','350','500','cheryl-dress'],['Gereuna Dress','910','1300','gereuna-dress'],
  ['Beminda Dress','490','700','beminda-dress'],['Malians Dress','560','800','malians-dress'],
  ['Miami Dress','210','300','miami-dress'],['Miniha Dress','350','500','miniha-dress'],
  ['Abidemi Dress','175','250','abidemi-dress'],['Makayla Dress','700','1000','makayla-dress'],
  ['Adriena Dress','910','1300','adriena-dress'],['Darshini Dress','630','900','darshini-dress'],
  ['Trasie Rhinestone Dress','700','1000','trasie-luxury-rhinestone-dress'],
  ['Briquette Dress','700','1000','briquette-dress'],['Aeja Dress','350','500','aeja-dress'],
  ['Casey Dress','700','1000','casey-dress'],['Tabor Dress','980','1400','tabor-dress'],
  ['Lashonda Dress','700','1000','lashonda-dress'],['Glitz Dress','315','450','glitz-dress'],
  ['Kaminen Dress','490','700','kaminen-dress'],['Lorie Dress','700','1000','lorie-dress'],
  ['Patrice Dress','560','800','patrice-dress'],['Velinta Dress','700','1000','velinta-dress'],
  ['Shaminia Dress','700','1000','shaminia-dress'],['Patrihia Dress','910','1300','patrihia-dress'],
  // Page 23
  ['Tiamar Dress','280','400','tiamar-dress'],['Yalieu Dress','630','900','yalieu-dress'],
  ['Irna Dress','560','800','irna-dress'],['Zonayah Dress','630','900','zonayah-dress'],
  ['Caith Dress','910','1300','caith-dress'],['Damina Dress','350','500','damina-dress'],
  ['Racquel Dress','490','700','racquel-dress'],['Nicky Dress Classic','840','1200','nicky-dress'],
  ['Aveline Dress Classic','700','1000','aveline-dress'],['Pine Dress','420','600','pine-dress'],
  ['Zriah Dress','420','600','zriah-dress'],['Liore Dress','910','1300','liore-dress'],
  ['Vesper Dress','280','400','vesper-dress'],['Damaris Dress','630','900','damaris-dress'],
  ['Thalina Dress','420','600','thalina-dress'],['Juniper Dress Classic','420','600','juniper-dress'],
  ['Calliope Dress','490','700','calliope-dress'],['Azura Dress','350','500','azura-dress'],
  ['Marigold Dress','560','800','marigold-dress'],['Selene Dress','700','1000','selene-dress'],
  ['Indira Dress','700','1000','indira-dress'],['Saffy Dress','560','800','saffy-dress'],
  ['Brionny Dress','490','700','brionny-dress'],['Mireille Dress','700','1000','mireille-dress'],
  ['Eira Dress','560','800','eira-dress'],['Zephee Dress','630','900','zephee-dress'],
  ['Odalys Dress','315','450','odalys-dress'],['Tahlia Dress','700','1000','tahlia-dress'],
  ['Evadne Dress','560','800','evadne-dress'],['Ondine Dress','980','1400','ondine-dress'],
  ['Maelis Dress','700','1000','maelis-dress'],['Rhiannon Dress','490','700','rhiannon-dress'],
  ['Zinnia Dress','910','1300','zinnia-dress'],['Nerys Dress','700','1000','nerys-dress'],
  // Page 24
  ['Athea Dress','700','1000','athea-dress'],['Inara Dress','560','800','inara-dress'],
  ['Lina Dress Classic','490','700','lina-dress'],['Cressida Dress','840','1200','cressida-dress'],
  ['Leandrea Dress','490','700','leandrea-dress'],['Zephrya Dress','490','700','zephrya-dress'],
  ['Elysia Dress Classic','700','1000','elysia-dress'],['Sunniva Dress','490','700','sunniva-dress'],
  ['Seraphina Dress','280','400','seraphina-dress'],['Isolde Dress','350','500','isolde-dress'],
  ['Vespera Dress','490','700','vespera-dress'],['Calista Dress Classic','490','700','calista-dress'],
  ['Elara Dress Classic','280','400','elara-dress'],['Roxanndra Dress','350','500','roxanndra-dress'],
  ['Lysandra Dress','700','1000','lysandra-dress'],['Sylvan Dress','700','1000','sylvan-dress'],
  ['Tryphena Dress','490','700','tryphena-dress'],['Linnet Dress','700','1000','linnet-dress'],
  ['Amabel Dress','1190','1700','amabel-dress'],['Maire Dress','490','700','maire-dress'],
  ['Aisling Dress','595','850','aisling-dress'],['Orlaith Dress','700','1000','orlaith-dress'],
  ['Ciara Dress Classic','350','500','ciara-dress'],['Eimear Dress','700','1000','eimear-dress'],
  ['Roison Dress','700','1000','roison-dress'],['Sio Dress','700','1000','sio-dress'],
  ['Saoirse Dress','840','1200','saoirse-dress'],['Neev Dress','560','800','neev-dress'],
  ['Spice Dress','350','500','spice-dress'],['Violleta Dress Grey','420','600','pari-dress'],
  ['Ishita Dress','700','1000','ishita-dress'],['Kavya Dress','280','400','kavya-dress'],
  ['Anika Dress','910','1300','anika-dress'],['Aara Dress','350','500','aara-dress'],
  ['Rekiya Dress','350','500','rekiya-dress'],['Maya Dress','490','700','maya-dress-2'],
  ['Hadas Dress','350','500','hadas-dress'],['Einat Dress','630','900','einat-dress'],
  ['Rivka Dress','630','900','rivka-dress'],
  // Page 25
  ['Arielle Dress','840','1200','arielle-dress'],['Alexis Dress','700','1000','alexis-dress'],
  ['Trisha Dress','840','1200','trisha-dress'],['Tatiana Dress','490','700','tatiana-dress'],
  ['Olly Dress','420','600','olly-dress'],['Bloom Dress','560','800','bloom-dress'],
  ['Georgia Dress','700','1000','georgia-dress'],['Didi Dress','350','500','didi-dress'],
  ['Evana Dress','490','700','evana-dress'],['Amaris Dress','350','500','amaris-dress'],
  ['Eva Dress Classic','700','1000','eva-dress'],['Iva Dress','630','900','iva'],
  ['Aelia Dress Classic','840','1200','aelia'],['Emily Dress','280','400','emily'],
  ['Cira Dress','350','500','cira'],['Soleil Dress','490','700','soleil'],
  ['Denisa Dress','630','900','denisa-dress'],['Esmeralda Dress','840','1200','esmeralda-dress'],
  ['Desire Dress','560','800','desire-dress'],['Magnolia Dress','560','800','magnolia-dress'],
  ['Dorothy Dress','700','1000','dorothy-dress'],['Shayla Dress','560','800','shayla-dress'],
  ['Tori Dress','350','500','tori-dress'],['Violleta Dress Red','420','600','violleta-dress'],
  ['Astrid Dress','350','500','astrid-dress'],['Indi Dress','560','800','indi-dress'],
  ['Marlowe Dress','840','1200','marlowe-dress'],['Malory Dress','490','700','malory-dress'],
  ['Ameria Dress','1050','1500','amelia-dress'],['Naveah Dress Classic','910','1300','naveah-dress'],
  ['Mini Raven Classic','175','250','mini-raven'],['Mini Sasha Classic','280','400','mini-sasha'],
  ['Mini Ava Classic','210','300','mini-ava'],['Mini Ruby Classic','280','400','mini-ruby'],
  ['Mini Onyx Classic','350','500','mini-onyx'],
  // Page 26
  ['Nhila Wedding Dress','1500',null,'nhila-wedding-dress'],["Sophia's Elegance",'2500',null,'sophias-elegance'],
  ['Talia Romance','1500',null,'lunas-kiss-copy'],['Luna Kiss Bridal','3000',null,'lunas-kiss'],
  ['Starlights Serenade','1500',null,'starlights-serenade'],['Odyssey Dress','350','500','dress-odyssey'],
  ['Lux Dress','1050','1500','lux-dress-2'],['Nikol Dress','910','1300','fash-dress-copy'],
  ['Lanaz Dress','315','450','edema-dress-copy'],
  // Page 27
  ['Ramorah Dress','350','500','ramorah-dress'],['Aleimah Dress','420','600','aleimah-dress'],
  ['Serilla Lace Dress','560','800','serilla-lace-dress'],['Maya Dress Classic','280','400','maya-dress'],
  ['Belladonna Midi Dress','350','500','belladonna-midi-dress'],
  ['Eliana Midi Dress','350','500','eliana-midi-dress'],['Flare Midi Dress','490','700','flare-dress'],
  ['La Vie Chic Dress','280','400','la-vie-chic'],['Ophelia Dress Classic','280','400','ophelia-dress'],
  ['Elysian Evening Dress','315','450','elysian-evening-dress'],['Lyra Midi Dress','350','500','lyra-midi-dress'],
  ['Suilah Midi Dress','490','700','suilah-midi-dress'],['Paparazzi Lumiere','560','800','lumiere'],
  ['Paparazzi Auriel','910','1300','audrey'],['Paparazzi Sky','560','800','sky'],
  ['Paparazzi Charlotte Classic','840','1200','charlotte'],['The Nadia Dress Classic','1400','2000','multicolor'],
  ['Paparazzi Celeste Classic','1050','1500','black-beaded-celeste'],
  ['Paparazzi Dazzle Classic','840','1200','silver-with-white-scarf-dazzle'],
  ['Alicee Dress','700','1000','khiks-dress-copy-copy'],
  // Page 28
  ['Juan Sequin Dress','350','500','khiks-dress-copy'],['Dennah Dress','420','600','leonna-dress-copy'],
  ['Shanice Wedding Dress','700','1000','allison-civil-wedding-midi-dress-copy-2'],
  ['Taonna Embellished Tulle Dress','1400','2000','rariema-dress-copy'],
  ['Dubai Sequin Dress','490','700','samura-sequin-dress-copy'],['Barbie Dress','350','500','pauline-dress-copy-3'],
  ['Deissa Dress','700','1000','pauline-dress'],['Striorra Dress','700','1000','pauline-dress-copy'],
  ['Pauline Dress','350','500','rashie-dress-3'],['Rariema Dress','560','800','rashie-dress-2'],
  ['Rashie Dress','245','350','rashie-dress'],['Jazmin Dress','315','450','miame-dress'],
  ['Julz Dress','490','700','miame-dress-2'],
  // Page 29
  ['Rediva Dress','700','1000','rediva-dress'],['Melinda Dress','560','800','melinda-dress'],
  ['Deirdre Dress','350','500','nessa-luxury-dress-2'],['Miolae Dress','490','700','nessa-luxury-dress'],
  ['Nessa Luxury Dress','1050','1500','nessa-luxury-dress-3'],['Amie Dress Classic','630','900','amie-dress-2'],
  ['Lione Beaded Dress','1050','1500','mira-dress-copy'],['Tehilah Lace Evening Dress','1050','1500','tehilah-lace-evening-dress'],
  ['Daviva Beaded Dress','840','1200','daviva'],['Amieka Dress','280','400','amie-dress'],
  ['Ayie Dress','700','1000','ayie-dress'],['Melis Dress Classic','280','400','melis-dress'],
  ['Deeja Dress','350','500','deeja-dress'],['Kelina Prom Dress','700','1000','kelina-prom-dress'],
  ['Dianee Tulle Dress','630','900','dianee-tulle-dress'],['Miame Dress Gold','350','500','miame-sequin-evening-gown'],
  ['Ayal Dress','700','1000','ayal-dress'],['Edema Dress','350','500','edema-dress'],
  ['Cindy Dress','700','1000','cindy-dress'],['Pelie Lace Dress','280','400','pelie-lace-dress'],
  ['Amia Embellished Velvet Prom Dress','350','500','amia-embellished-velvet-prom-dress'],
  ['Nels Dress','700','1000','nels-dress'],['Katty Dress','315','450','katty-dress'],
  ['Emmy Dress','490','700','emmy-dress'],['Melz Dress','350','500','melz-dress'],
  ['Suzy Dress','490','700','suzy-dress'],['Evelyn Dress','280','400','evelyn-dress'],
  ['Cynthia Dress','350','500','cynthia-dress'],
  // Page 30
  ['Fash Dress','560','800','fash-dress'],['Bella Sequin Prom Dress','280','400','bella-sequin-prom-dress-2'],
  ['Lydia Tulle Dress','840','1200','lydia-tulle-dress-2'],['Fashy Dress','560','800','fashy-dress'],
  ['Bena Dress','350','500','bena-dress'],['Saraline Dress','700','1000','sara-dress'],
  ['Celina Dress','560','800','celina-dress'],['Aramie Dress','700','1000','aramie-dress'],
  ['Bella Dress','700','1000','bella-dress'],['Ria Dress','560','800','ria-dress'],
  ['Yettie Dress','490','700','yettie-dress'],['Lucia Dress','350','500','lucia-dress'],
  ['Roma Dress','560','800','roma-dress'],['Annie Dress','350','500','annie-dress'],
  ['Dianna Dress','1050','1500','dianna-dress'],['Beila Sequin Dress','385','550','beila-sequin-dress'],
  ['Keisha Luxury Evening Dress','700','1000','neeymart-lace-dress'],
  ['Zara Sequin Dress with Gloves','350','500','zara-sequin-dress'],
  ['Toniea Evening Prom Dress','630','900','lilly-evening-prom-dress'],
  ['Ellin Beaded Dress','770','1100','neema-prom-dress-copy'],
  ['Murlae Evening Dress','420','600','obie-sequin-evening-dress-copy-copy'],
  ['Derin Sequin Evening Dress','315','450','derin-sequin-evening-dress'],
  ['Luna Tulle Dress','560','800','luna-tulle-dress'],['Neelah Beaded Dress','840','1200','anu-beaded-dress'],
  ['Elohar Sequin Evening Dress','455','650','elina-sequin-evening-dress'],
  ['Caroline Sequin Evening Dress','700','1000','caroline-sequin-evening-dress'],
  ['Veila Dress','350','500','ashly-sequin-evening-dress'],
  ['Porah Lace Mermaid Dress','315','450','yarie-sequin-evening-dress-l-copy-copy-copy-copy-copy-copy'],
  // Gilded Reign (already in seed-demo but ensuring they're here)
  ['The Empress Echo','2100','3000','the-empress-echo'],
  ['The Featherington Flora','1400','2000','the-featherington-flora'],
  ['The Sterling Schism','700','1000','the-sterling-schism'],
  ["The Daphne's Desire",'1400','2000','the-daphnes-desire'],
  ['The Eloise Defiant','1750','2500','the-eloise-defiant'],
  // More bridal
  ['Allison Civil Wedding Midi','500',null,'allison-civil-wedding-midi'],
  ['Petronella Bridal Dress','1400',null,'petronella-dress'],
  ['Omah Rhinestone Tulle Wedding Dress','2000',null,'omah-rhinestone-tulle-wedding-dress'],
  ['Victorian Grace Bridal','1300',null,'victorian-dress'],
]

// Deduplicate by slug
const seen = new Set()
const PRODUCTS = RAW_PRODUCTS.filter(([,,,slug]) => {
  if (!slug || !isValidSlug(slug) || seen.has(slug)) return false
  seen.add(slug)
  return true
})

async function seed() {
  // ── Users ──────────────────────────────────────────────────────────────
  const adminHash = await bcrypt.hash('Admin@123', 12)
  await prisma.user.upsert({
    where: { email: 'admin@bykeerah.com' },
    update: { password: adminHash, role: 'SUPER_ADMIN' },
    create: { email: 'admin@bykeerah.com', name: 'ByKeerah Admin', password: adminHash, role: 'SUPER_ADMIN', loyaltyPoints: { create: { balance: 0, lifetime: 0 } } },
  })
  const staffHash = await bcrypt.hash('Staff@123', 12)
  await prisma.user.upsert({
    where: { email: 'sarah@bykeerah.com' },
    update: {},
    create: { email: 'sarah@bykeerah.com', name: 'Sarah Adeyemi', password: staffHash, phone: '+2348012345678', role: 'STAFF', staffId: 'BK-STAFF-001' },
  })
  const custHash = await bcrypt.hash('Customer@123', 12)
  await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: { email: 'demo@example.com', name: 'Demo Customer', password: custHash, phone: '+2348099999999', role: 'CUSTOMER', loyaltyPoints: { create: { balance: 0, lifetime: 0 } } },
  })
  console.log('Users seeded')

  // ── Categories ─────────────────────────────────────────────────────────
  const cats = [
    { name: 'Gilded Reign', slug: 'gilded-reign' },
    { name: 'Prom & Evening', slug: 'prom-evening' },
    { name: 'Bridal', slug: 'bridal' },
    { name: 'Midi Dresses', slug: 'midi' },
    { name: 'Mini Dresses', slug: 'mini' },
    { name: 'Accessories', slug: 'accessories' },
  ]
  for (const c of cats) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c })
  }
  const catMap = {}
  for (const c of cats) {
    catMap[c.slug] = await prisma.category.findUnique({ where: { slug: c.slug } })
  }
  console.log('Categories seeded')

  // ── Products ───────────────────────────────────────────────────────────
  let count = 0
  for (const [name, price, originalPrice, slug] of PRODUCTS) {
    const catSlug = guessCategory(name, slug)
    const cat = catMap[catSlug]
    if (!cat) continue
    const pool = imgPool(catSlug)
    const img = nextImg(pool)

    try {
      await prisma.product.upsert({
        where: { slug },
        update: { price: parseFloat(price), originalPrice: originalPrice ? parseFloat(originalPrice) : null },
        create: {
          slug,
          name,
          description: `Luxurious ByKeerah creation. Available in all sizes (UK 4–26 / US 0–22+) with custom colour options. Contact us for measurements and bespoke requests.`,
          categoryId: cat.id,
          price: parseFloat(price),
          originalPrice: originalPrice ? parseFloat(originalPrice) : null,
          images: [img],
          sizes: SIZES,
          colors: COLORS,
          stock: Math.floor(Math.random() * 15) + 5,
          sku: `BK-${slug.slice(0,8).toUpperCase()}`,
          isFeatured: parseFloat(price) >= 1000,
          isNew: false,
          isTrending: false,
          rating: +(4.3 + Math.random() * 0.7).toFixed(1),
          reviewCount: Math.floor(Math.random() * 40) + 2,
        },
      })
      count++
      if (count % 100 === 0) console.log(`  ${count} products seeded...`)
    } catch (e) {
      // skip duplicates silently
    }
  }
  console.log(`Products seeded: ${count}`)

  // ── Coupon ──────────────────────────────────────────────────────────────
  await prisma.coupon.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10', description: '10% off welcome gift',
      discountType: 'PERCENTAGE', discountValue: 10, maxDiscount: 500,
      minPurchase: 300, usageLimit: 100,
      validFrom: new Date(), validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  })

  await prisma.$disconnect()
  console.log('\n=== DEMO LOGINS ===')
  console.log('Admin:    admin@bykeerah.com  /  Admin@123')
  console.log('Staff:    sarah@bykeerah.com  /  Staff@123')
  console.log('Customer: demo@example.com    /  Customer@123')
  console.log(`Total products inserted: ${count}`)
}

seed().catch((e) => { console.error(e); process.exit(1) })
