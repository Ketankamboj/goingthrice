const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Product = require('./models/Product');
const AdminWallet = require('./models/AdminWallet');

const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/goingthrice';

// Category-specific images from Unsplash (real antique/collectible images)
const categoryImages = {
  'Coins & Currency': [
    'https://images.unsplash.com/photo-1621155346337-1d19476ba7d6?w=600', // Old coins
    'https://images.unsplash.com/photo-1610375461249-25405cb4a832?w=600', // Gold coins
    'https://images.unsplash.com/photo-1624365169364-f0a8b0c7a0e0?w=600', // Ancient coins
    'https://images.unsplash.com/photo-1607292803062-5b8e9f9a9f9c?w=600', // Silver coins
    'https://images.unsplash.com/photo-1618761714954-0b8cd0026356?w=600', // Coin collection
    'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=600', // Vintage coins
    'https://images.unsplash.com/photo-1621155346337-1d19476ba7d6?w=600', // Antique coins
    'https://images.unsplash.com/photo-1610375461249-25405cb4a832?w=600', // Rare coins
    'https://images.unsplash.com/photo-1624365169364-f0a8b0c7a0e0?w=600', // Historical coins
    'https://images.unsplash.com/photo-1607292803062-5b8e9f9a9f9c?w=600', // Old currency
  ],
  'Paintings & Art': [
    'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600', // Art painting
    'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=600', // Classical art
    'https://images.unsplash.com/photo-1544967082-d9d25d867d66?w=600', // Indian art
    'https://images.unsplash.com/photo-1582201942988-13e60e4556ee?w=600', // Traditional painting
    'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=600', // Art frame
    'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=600', // Canvas art
    'https://images.unsplash.com/photo-1549490349-8643362247b5?w=600', // Portrait painting
    'https://images.unsplash.com/photo-1577720643272-265f09367456?w=600', // Miniature art
    'https://images.unsplash.com/photo-1580136579312-94651dfd596d?w=600', // Cultural painting
    'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?w=600', // Modern art
  ],
  'Jewelry & Gems': [
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600', // Gold necklace
    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600', // Ruby earrings
    'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=600', // Gold jewelry
    'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600', // Emerald ring
    'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600', // Pearl necklace
    'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=600', // Vintage jewelry
    'https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?w=600', // Gold chain
    'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=600', // Sapphire jewelry
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600', // Traditional jewelry
    'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?w=600', // Silver anklets
  ],
  'Furniture': [
    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600', // Antique furniture
    'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=600', // Wooden swing
    'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=600', // Vintage wardrobe
    'https://images.unsplash.com/photo-1550581190-9c1c48d21d6c?w=600', // Chaise longue
    'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=600', // Antique chest
    'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=600', // Colonial chair
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600', // Traditional bed
    'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=600', // Display cabinet
    'https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=600', // Coffee table
    'https://images.unsplash.com/photo-1551298370-9d3d53b4-da3e?w=600', // Side table
  ],
  'Books & Manuscripts': [
    'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600', // Old books
    'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600', // Ancient manuscript
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600', // Palm leaf manuscript
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600', // Rare book
    'https://images.unsplash.com/photo-1491841550275-ad7854e35ca6?w=600', // Royal decree
    'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=600', // Antique travelogue
    'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=600', // Sanskrit texts
    'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=600', // Song books
    'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600', // Old maps
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600', // Signed book
  ],
  'Watches & Clocks': [
    'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600', // Vintage watch
    'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600', // Grandfather clock
    'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?w=600', // Pocket watch
    'https://images.unsplash.com/photo-1415604934674-561df9abf539?w=600', // Mantel clock
    'https://images.unsplash.com/photo-1434056886845-dbd39c1cc727?w=600', // Watch collection
    'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=600', // Rolex watch
    'https://images.unsplash.com/photo-1495856458515-0637185db551?w=600', // Station clock
    'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=600', // Dress watch
    'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=600', // Cuckoo clock
    'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600', // Quartz watch
  ],
  'Pottery & Ceramics': [
    'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=600', // Blue pottery
    'https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=600', // Chinese porcelain
    'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=600', // Dinner set
    'https://images.unsplash.com/photo-1610701596061-2ecf227e85b2?w=600', // Terracotta horse
    'https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?w=600', // Enamel bowl
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', // Bidriware
    'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=600', // Japanese vase
    'https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=600', // Ceramic tiles
    'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=600', // Studio pottery
    'https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?w=600', // Mirror frame
  ],
  'Weapons & Armor': [
    'https://images.unsplash.com/photo-1551361415-69c87624334f?w=600', // Sword
    'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=600', // Shield
    'https://images.unsplash.com/photo-1605723517503-3cadb5818a0c?w=600', // Antique rifle
    'https://images.unsplash.com/photo-1582495999383-c50ebf84c6b4?w=600', // Steel weapons
    'https://images.unsplash.com/photo-1551361415-69c87624334f?w=600', // Dagger
    'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=600', // Chainmail
    'https://images.unsplash.com/photo-1605723517503-3cadb5818a0c?w=600', // Kukri
    'https://images.unsplash.com/photo-1582495999383-c50ebf84c6b4?w=600', // Cannon model
    'https://images.unsplash.com/photo-1551361415-69c87624334f?w=600', // Rocket replica
    'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=600', // Persian sword
  ],
  'Vintage Electronics': [
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', // Vintage radio
    'https://images.unsplash.com/photo-1558089687-f282ffcbc126?w=600', // Gramophone
    'https://images.unsplash.com/photo-1578268303873-b39a67a64e6e?w=600', // Transistor radio
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', // Rotary phone
    'https://images.unsplash.com/photo-1452802447250-470a88ac82bc?w=600', // Vintage camera
    'https://images.unsplash.com/photo-1558089687-f282ffcbc126?w=600', // Tape recorder
    'https://images.unsplash.com/photo-1578268303873-b39a67a64e6e?w=600', // Valve amplifier
    'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600', // Calculator
    'https://images.unsplash.com/photo-1452802447250-470a88ac82bc?w=600', // Polaroid camera
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', // Oscilloscope
  ],
  'Collectibles & Memorabilia': [
    'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=600', // Cricket bat
    'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=600', // Movie posters
    'https://images.unsplash.com/photo-1621155346337-1d19476ba7d6?w=600', // Commemorative medals
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', // Matchbox collection
    'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=600', // Air India figurine
    'https://images.unsplash.com/photo-1618761714954-0b8cd0026356?w=600', // Stamp collection
    'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=600', // Tin toys
    'https://images.unsplash.com/photo-1461896836934- voices-of-silence?w=600', // Olympic torch
    'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?w=600', // Trade beads
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', // Vintage sign
  ],
};

// Certificate images (authentication documents)
const certificateImages = [
  'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400', // Certificate
  'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400', // Document
  'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=400', // Official paper
  'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400', // Authentication
  'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400', // Certificate seal
];

const getImage = (category, index) => ({
  url: categoryImages[category]?.[index % 10] || `https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600`,
  publicId: `seed_${category.replace(/\s+/g, '_')}_${index}`
});

const getCertificate = (index) => ({
  url: certificateImages[index % 5],
  publicId: `cert_${index}`
});

// Cities for pickup locations
const cities = [
  { city: 'Mumbai', area: 'Colaba', landmark: 'Near Gateway of India' },
  { city: 'Mumbai', area: 'Bandra West', landmark: 'Near Bandstand' },
  { city: 'Delhi', area: 'Connaught Place', landmark: 'Near Janpath' },
  { city: 'Delhi', area: 'Hauz Khas', landmark: 'Near Deer Park' },
  { city: 'Bangalore', area: 'Indiranagar', landmark: '100 Feet Road' },
  { city: 'Bangalore', area: 'Koramangala', landmark: 'Near Forum Mall' },
  { city: 'Chennai', area: 'T Nagar', landmark: 'Near Pondy Bazaar' },
  { city: 'Kolkata', area: 'Park Street', landmark: 'Near Flurys' },
  { city: 'Hyderabad', area: 'Banjara Hills', landmark: 'Road No. 12' },
  { city: 'Pune', area: 'Koregaon Park', landmark: 'Near Osho Ashram' },
  { city: 'Jaipur', area: 'MI Road', landmark: 'Near Raj Mandir' },
  { city: 'Ahmedabad', area: 'CG Road', landmark: 'Near Parimal Garden' },
];

// Seed data for each category
const seedData = {
  'Coins & Currency': [
    { title: 'British India One Rupee 1862', description: 'Rare Queen Victoria silver rupee from 1862. Excellent condition with clear portrait and denomination. A prized possession for colonial coin collectors.', startingPrice: 15000, minimumIncrement: 500 },
    { title: 'Mughal Empire Gold Mohur 1628', description: 'Authentic gold mohur from Shah Jahan era. Weight 10.9g, 96% gold purity. Museum-quality piece with Persian inscriptions clearly visible.', startingPrice: 250000, minimumIncrement: 10000 },
    { title: 'Ancient Gupta Dynasty Gold Coin', description: '5th century gold dinar featuring King Kumaragupta. Rare archaeological find with horse and rider motif. Certified by Archaeological Survey.', startingPrice: 180000, minimumIncrement: 5000 },
    { title: 'Hyderabad Nizam Silver Rupee Set', description: 'Complete set of 5 silver rupees from different Nizams (1724-1948). Each coin in VF condition. Comes with velvet display case.', startingPrice: 45000, minimumIncrement: 2000 },
    { title: 'East India Company Half Anna 1835', description: 'Copper half anna with Company Bahadur inscription. William IV era. Nice patina, minor wear consistent with age.', startingPrice: 8000, minimumIncrement: 300 },
    { title: 'Republic India Proof Set 1950', description: 'First commemorative proof set of Independent India. Complete 6-coin set in original mint packaging. Extremely rare.', startingPrice: 120000, minimumIncrement: 5000 },
    { title: 'Maratha Confederacy Copper Paisa', description: 'Late 18th century copper paisa from Maratha Empire. Features Shivaji emblem. Well-preserved with readable legends.', startingPrice: 12000, minimumIncrement: 500 },
    { title: 'Portuguese Goa Silver Xerafim 1780', description: 'Colonial Portuguese silver coin from Goan mint. Maria I portrait. Scarce denomination in excellent condition.', startingPrice: 35000, minimumIncrement: 1500 },
    { title: 'Mysore Kingdom Pagoda Gold Coin', description: 'Tipu Sultan era gold pagoda featuring elephant motif. Weight 3.4g. Authenticated by numismatic society.', startingPrice: 95000, minimumIncrement: 3000 },
    { title: 'Travancore Fanam Silver Collection', description: 'Set of 12 different fanam coins from Travancore kingdom spanning 150 years. Excellent study collection.', startingPrice: 28000, minimumIncrement: 1000 },
  ],
  'Paintings & Art': [
    { title: 'Raja Ravi Varma Oleograph - Shakuntala', description: 'Original lithograph print from Ravi Varma Press, circa 1900. Depicts Shakuntala looking for King Dushyanta. Framed in period teak frame.', startingPrice: 75000, minimumIncrement: 3000 },
    { title: 'Mughal Miniature - Durbar Scene', description: '18th century gouache on paper depicting Emperor court scene. Gold leaf detailing, intricate brushwork. Size 8x12 inches.', startingPrice: 180000, minimumIncrement: 7000 },
    { title: 'Tanjore Painting - Lord Venkateshwara', description: 'Traditional Tanjore painting with 22K gold foil and semi-precious stones. 100+ years old. Temple provenance.', startingPrice: 95000, minimumIncrement: 4000 },
    { title: 'Bengal School Watercolor - Village Scene', description: 'Attributed to Nandalal Bose school, circa 1930s. Pastoral Bengal village at dawn. Signed with studio mark.', startingPrice: 120000, minimumIncrement: 5000 },
    { title: 'Rajasthani Pichwai - Krishna Leela', description: 'Large cloth painting depicting Shrinathji temple scene. Natural dyes on hand-spun cotton. 19th century Nathdwara work.', startingPrice: 85000, minimumIncrement: 3500 },
    { title: 'Kalighat Pat Painting - Durga', description: 'Original 19th century Kalighat scroll painting of Goddess Durga. Bold lines, vibrant colors. Museum deaccessioned.', startingPrice: 55000, minimumIncrement: 2000 },
    { title: 'Company School Painting - Bird Studies', description: 'Set of 4 natural history paintings by Indian artist for British patron. Watercolor on paper, circa 1820.', startingPrice: 145000, minimumIncrement: 6000 },
    { title: 'Madhubani Painting - Wedding Procession', description: 'Large traditional Madhubani on handmade paper. Created by National Award winner artist. Contemporary but traditional style.', startingPrice: 35000, minimumIncrement: 1500 },
    { title: 'Pahari Miniature - Radha Krishna', description: 'Kangra school miniature painting, late 18th century. Exquisite detailing of divine couple in garden setting.', startingPrice: 220000, minimumIncrement: 8000 },
    { title: 'Modern Indian Art - MF Husain Serigraph', description: 'Limited edition signed serigraph by MF Husain. Horse series, numbered 45/150. With certificate of authenticity.', startingPrice: 165000, minimumIncrement: 7000 },
  ],
  'Jewelry & Gems': [
    { title: 'Victorian Diamond Polki Necklace', description: 'Uncut diamond (polki) necklace set in 22K gold. Total weight 85 grams. Circa 1880, from Rajasthani royal family.', startingPrice: 450000, minimumIncrement: 15000 },
    { title: 'Antique Ruby Kundan Earrings', description: 'Pair of Jaipur kundan earrings with Burmese rubies and pearls. Mughal design, early 20th century. With gemological report.', startingPrice: 180000, minimumIncrement: 7000 },
    { title: 'Temple Jewelry Gold Waist Belt', description: 'Traditional South Indian oddiyanam in 22K gold. Weight 120 grams. Deity motifs with temple craftsmanship.', startingPrice: 650000, minimumIncrement: 20000 },
    { title: 'Art Deco Emerald Ring', description: 'Platinum ring with 3.5 carat Colombian emerald surrounded by old-cut diamonds. 1920s European make.', startingPrice: 320000, minimumIncrement: 12000 },
    { title: 'Basra Pearl Multi-strand Necklace', description: 'Five-strand natural Basra pearl necklace with ruby clasp. Total 250+ pearls. Exceptional luster.', startingPrice: 280000, minimumIncrement: 10000 },
    { title: 'Vintage Jadau Bangles Set', description: 'Pair of traditional Rajasthani jadau bangles. Enamel work (meenakari) with uncut diamonds. Museum quality.', startingPrice: 195000, minimumIncrement: 8000 },
    { title: 'Colonial Era Gold Pocket Watch Chain', description: '18K gold Albert chain with T-bar and seal fob. English hallmarks from 1890. Weight 45 grams.', startingPrice: 85000, minimumIncrement: 3000 },
    { title: 'Antique Sapphire Maang Tikka', description: 'Bridal maang tikka with Ceylon blue sapphire center. Surrounded by rose-cut diamonds in silver-gold.', startingPrice: 145000, minimumIncrement: 5000 },
    { title: 'Nizam Style Seven-row Pearl Choker', description: 'Hyderabadi style pearl satlada with emerald and ruby spacers. Gold clasp with peacock motif.', startingPrice: 220000, minimumIncrement: 8000 },
    { title: 'Tribal Silver Anklets Pair', description: 'Heavy Rajasthani silver anklets (payal) with bells. Weight 400 grams pair. Traditional nomadic design.', startingPrice: 45000, minimumIncrement: 1500 },
  ],
  'Furniture': [
    { title: 'Rosewood Colonial Writing Desk', description: 'British India period partners desk in solid rosewood. Leather top, brass handles. 48x30 inches. Restored.', startingPrice: 185000, minimumIncrement: 7000 },
    { title: 'Sheesham Wood Carved Swing (Jhula)', description: 'Traditional Indian swing with intricate peacock carvings. Complete with brass chains. From Gujarati haveli.', startingPrice: 120000, minimumIncrement: 5000 },
    { title: 'Antique Burmese Teak Almirah', description: 'Four-door wardrobe with mirror and carved panels. Art Deco period, circa 1930. Full brass fittings.', startingPrice: 95000, minimumIncrement: 4000 },
    { title: 'Victorian Chaise Longue', description: 'Mahogany chaise with original horsehair upholstery (needs restoration). Cabriole legs, button tufting.', startingPrice: 75000, minimumIncrement: 3000 },
    { title: 'Rajasthani Painted Chest', description: 'Large dowry chest with traditional folk painting. Iron straps and lock. 18th century, from Jodhpur.', startingPrice: 85000, minimumIncrement: 3500 },
    { title: 'Colonial Planter Chair Pair', description: 'Pair of teak plantation chairs with extending arms. Cane seat and back. Original condition, minor repairs.', startingPrice: 65000, minimumIncrement: 2500 },
    { title: 'Antique Divan Bed with Storage', description: 'Low platform bed with carved headboard and under-storage. Kerala traditional design in jackfruit wood.', startingPrice: 110000, minimumIncrement: 4500 },
    { title: 'Art Nouveau Display Cabinet', description: 'Glass-fronted cabinet with curved lines and brass inlay. European make, circa 1905. Perfect for collectibles.', startingPrice: 145000, minimumIncrement: 6000 },
    { title: 'Temple Chariot Wheel Coffee Table', description: 'Unique coffee table made from antique temple chariot wheel. Teak wood, 200+ years old. Glass top included.', startingPrice: 78000, minimumIncrement: 3000 },
    { title: 'Bone Inlay Moroccan Side Table', description: 'Octagonal side table with intricate bone inlay geometric patterns. Black and white design, very decorative.', startingPrice: 55000, minimumIncrement: 2000 },
  ],
  'Books & Manuscripts': [
    { title: 'First Edition Gitanjali by Tagore', description: 'Macmillan 1913 first English edition of Rabindranath Tagores Nobel Prize winning work. Good condition.', startingPrice: 180000, minimumIncrement: 7000 },
    { title: 'Illuminated Quran Manuscript Page', description: '17th century Persian Quran leaf with gold illumination. Naskh script, floral borders. Framed.', startingPrice: 95000, minimumIncrement: 4000 },
    { title: 'Palm Leaf Manuscript - Bhagavad Gita', description: 'Complete Gita on palm leaves with wooden covers. Odia script, 19th century. 180 leaves.', startingPrice: 65000, minimumIncrement: 2500 },
    { title: 'Hobson-Jobson First Edition 1886', description: 'Anglo-Indian dictionary by Yule and Burnell. First edition, original binding. Cornerstone reference work.', startingPrice: 120000, minimumIncrement: 5000 },
    { title: 'Mughal Farmaan with Imperial Seal', description: 'Original royal decree from Aurangzeb era. Persian text with vermillion seal. Land grant document.', startingPrice: 250000, minimumIncrement: 10000 },
    { title: 'Indian Travels - 18th Century', description: 'Rare travelogue with hand-colored plates of Indian cities. French publication, 1780. Leather bound.', startingPrice: 145000, minimumIncrement: 6000 },
    { title: 'Complete Mahabharata in Sanskrit', description: 'Multi-volume set printed at Nirnaya Sagar Press, 1920s. Scholarly edition with commentary. 18 volumes.', startingPrice: 85000, minimumIncrement: 3500 },
    { title: 'Vintage Hindi Film Song Book Collection', description: 'Set of 50 song booklets from 1950s-60s Hindi cinema. Original cover art, lyrics, photos. Nostalgia collection.', startingPrice: 25000, minimumIncrement: 1000 },
    { title: 'British Survey of India Maps Set', description: 'Collection of 12 large-format survey maps from 1890s. Hand-colored, linen-backed. Historical importance.', startingPrice: 78000, minimumIncrement: 3000 },
    { title: 'Signed Gandhi Autobiography', description: 'Story of My Experiments with Truth signed by Mahatma Gandhi. 1940 edition. Authenticated signature.', startingPrice: 450000, minimumIncrement: 15000 },
  ],
  'Watches & Clocks': [
    { title: 'Omega Seamaster 1960s Vintage', description: 'Automatic Omega Seamaster from 1965. Original dial and hands. Recently serviced, keeping good time.', startingPrice: 125000, minimumIncrement: 5000 },
    { title: 'British Colonial Grandfather Clock', description: 'Eight-day striking clock in mahogany case. Westminster chimes. Made in England, circa 1890. Height 7 feet.', startingPrice: 195000, minimumIncrement: 8000 },
    { title: 'Swiss Musical Pocket Watch', description: 'Gold-filled hunter case pocket watch with musical movement. Plays two tunes. Circa 1900.', startingPrice: 85000, minimumIncrement: 3500 },
    { title: 'Art Deco Mantel Clock', description: 'Marble and bronze clock with geometric design. French movement, working condition. 1930s.', startingPrice: 65000, minimumIncrement: 2500 },
    { title: 'HMT Sona Collection Set', description: 'Complete set of 10 different HMT Sona watches from various years. Includes rare variants. All working.', startingPrice: 45000, minimumIncrement: 2000 },
    { title: 'Rolex Oyster Perpetual 1970s', description: 'Vintage Rolex ref. 1003 with original dial. 14K gold case. Box and papers included. Collectors item.', startingPrice: 350000, minimumIncrement: 12000 },
    { title: 'Indian Railway Station Clock', description: 'Original double-sided platform clock from defunct railway station. Cast iron, working. Historical piece.', startingPrice: 55000, minimumIncrement: 2000 },
    { title: 'Longines Flagship 1955', description: 'Elegant dress watch with original gold dial. Manual wind caliber 30L. Serviced with new crystal.', startingPrice: 95000, minimumIncrement: 4000 },
    { title: 'Cuckoo Clock Black Forest', description: 'Traditional German cuckoo clock with carved oak leaves. Musical movement with dancers. Circa 1960.', startingPrice: 38000, minimumIncrement: 1500 },
    { title: 'Seiko Quartz Astron 1969', description: 'Worlds first quartz watch. Historical significance. Original bracelet. Working condition.', startingPrice: 180000, minimumIncrement: 7000 },
  ],
  'Pottery & Ceramics': [
    { title: 'Blue Pottery Vase Set Jaipur', description: 'Set of 3 traditional Jaipur blue pottery vases. Floral Persian designs. Various sizes. Mint condition.', startingPrice: 28000, minimumIncrement: 1000 },
    { title: 'Antique Chinese Export Plate', description: 'Famille rose porcelain plate made for Indian market. Peacock design, 18th century. Minor chip.', startingPrice: 85000, minimumIncrement: 3500 },
    { title: 'Khurja Pottery Dinner Set', description: 'Vintage 42-piece dinner set in blue-white pattern. 1960s Khurja ceramics. Complete set, good condition.', startingPrice: 35000, minimumIncrement: 1500 },
    { title: 'Terracotta Horse Bankura', description: 'Large traditional Bankura horse (Ghoda). Height 24 inches. Authentic rural Bengal craft. Display piece.', startingPrice: 18000, minimumIncrement: 800 },
    { title: 'Longwy Enamel Bowl French', description: 'Art Deco cloisonne enamel bowl with crackle glaze. Vivid colors, geometric pattern. Signed Longwy.', startingPrice: 55000, minimumIncrement: 2000 },
    { title: 'Bidriware Hookah Base', description: 'Silver inlaid bidriware base for hookah. Geometric and floral patterns. 19th century Bidar work.', startingPrice: 42000, minimumIncrement: 1500 },
    { title: 'Japanese Satsuma Vase', description: 'Meiji period Satsuma vase with warrior scenes. Gilt highlights, signed. Height 18 inches. Excellent.', startingPrice: 120000, minimumIncrement: 5000 },
    { title: 'Colonial Era Ceramic Tiles Set', description: 'Set of 20 decorative tiles from demolished colonial building. Various patterns. Great for restoration.', startingPrice: 25000, minimumIncrement: 1000 },
    { title: 'Studio Pottery by Ray Meeker', description: 'Large stoneware pot by renowned potter Ray Meeker of Golden Bridge. Signed and dated. Collectors piece.', startingPrice: 48000, minimumIncrement: 2000 },
    { title: 'Kutch Clay Work Mirror Frame', description: 'Traditional Kutchi mud and mirror work frame. Vibrant colors, intricate patterns. Ready to hang.', startingPrice: 22000, minimumIncrement: 800 },
  ],
  'Weapons & Armor': [
    { title: 'Mughal Era Damascus Steel Talwar', description: 'Curved sword with watered steel blade and gold koftgari hilt. 18th century. Blade length 32 inches.', startingPrice: 185000, minimumIncrement: 7000 },
    { title: 'Rajput Shield with Boss', description: 'Steel dhal shield with four bosses and painted decoration. Padded interior. Diameter 18 inches.', startingPrice: 75000, minimumIncrement: 3000 },
    { title: 'Antique Matchlock Rifle Toradar', description: 'Decorative matchlock musket with ivory and brass inlay. Non-functional display piece. Length 5 feet.', startingPrice: 95000, minimumIncrement: 4000 },
    { title: 'Sikh Chakram Set of 3', description: 'Steel throwing rings of varying sizes. Traditional Nihang Sikh weapon. Sharp edges, display stand included.', startingPrice: 45000, minimumIncrement: 2000 },
    { title: 'Katar Push Dagger Gold Inlay', description: 'H-shaped punch dagger with reinforced blade. Gold koftgari work on hilt. Maratha period.', startingPrice: 65000, minimumIncrement: 2500 },
    { title: 'Chainmail Armor Shirt', description: 'Medieval style chainmail hauberk. Thousands of riveted rings. Size fits most adults. Heavy construction.', startingPrice: 55000, minimumIncrement: 2000 },
    { title: 'Gurkha Kukri with Scabbard', description: 'Traditional Nepali curved knife. Bone handle, leather scabbard with small knives. Working blade.', startingPrice: 28000, minimumIncrement: 1000 },
    { title: 'Mysore Rocket Replica', description: 'Museum quality replica of Tipu Sultans iron-cased war rocket. Educational display piece. Non-functional.', startingPrice: 35000, minimumIncrement: 1500 },
    { title: 'Antique Brass Cannon Model', description: 'Detailed miniature cannon on wooden carriage. Possibly from princely state arsenal. Length 24 inches.', startingPrice: 48000, minimumIncrement: 2000 },
    { title: 'Persian Shamshir Sword', description: 'Elegant curved cavalry sword with etched blade. Silver-mounted scabbard. 19th century Iranian.', startingPrice: 145000, minimumIncrement: 6000 },
  ],
  'Vintage Electronics': [
    { title: 'Murphy Radio 1950s Valve Set', description: 'British-made valve radio in wooden cabinet. AM/SW bands. Restored and working. Warm vintage sound.', startingPrice: 35000, minimumIncrement: 1500 },
    { title: 'HMV Gramophone His Masters Voice', description: 'Iconic horn gramophone with brass flower horn. Clockwork motor. Plays 78 RPM records. Fully functional.', startingPrice: 85000, minimumIncrement: 3500 },
    { title: 'Philips Transistor Radio 1960s', description: 'Portable transistor radio in leather case. Made in Holland. All original, working condition.', startingPrice: 18000, minimumIncrement: 800 },
    { title: 'Vintage Telephone Rotary Dial', description: 'Black Bakelite telephone from Indian P&T era. Rotary dial, good ring. Can be converted to modern line.', startingPrice: 12000, minimumIncrement: 500 },
    { title: 'Zeiss Ikon Contaflex Camera', description: 'German SLR camera from 1950s with Tessar lens. Leather case. Mechanical shutter works. Collectors item.', startingPrice: 45000, minimumIncrement: 2000 },
    { title: 'Grundig Tape Recorder', description: 'Reel-to-reel tape recorder from 1960s. West German make. Recording and playback functional.', startingPrice: 28000, minimumIncrement: 1000 },
    { title: 'Valve Amplifier DIY Kit', description: 'Vintage valve amplifier with original tubes. Needs restoration. For electronics enthusiast.', startingPrice: 22000, minimumIncrement: 800 },
    { title: 'Early Casio Calculator', description: 'Desktop LED calculator from 1970s. Green display. Battery operated. Working. Historical computing.', startingPrice: 15000, minimumIncrement: 600 },
    { title: 'Polaroid Land Camera Model 95', description: 'First generation instant camera from 1948. Bellows type. Display piece, film not available.', startingPrice: 55000, minimumIncrement: 2000 },
    { title: 'Vintage Oscilloscope Cathode Ray', description: 'Laboratory oscilloscope with phosphor screen. 1960s scientific equipment. Working with minor issues.', startingPrice: 32000, minimumIncrement: 1200 },
  ],
  'Collectibles & Memorabilia': [
    { title: 'Indian Cricket Team Signed Bat 1983', description: 'Cricket bat signed by 1983 World Cup winning team. Includes Kapil Dev signature. COA included. Framed.', startingPrice: 250000, minimumIncrement: 10000 },
    { title: 'Vintage Bollywood Posters Collection', description: 'Set of 25 original movie posters from 1960s-70s. Hand-painted. Various sizes. Rare collection.', startingPrice: 85000, minimumIncrement: 3500 },
    { title: 'Royal Family Commemorative Medals', description: 'Collection of British Raj commemorative medals. Victoria to George VI. 12 pieces with case.', startingPrice: 65000, minimumIncrement: 2500 },
    { title: 'Vintage Matchbox Collection India', description: 'Collection of 500+ vintage Indian matchbox labels. Safety matches to advertising. Well preserved.', startingPrice: 28000, minimumIncrement: 1000 },
    { title: 'Air India Mascot Figurine Set', description: 'Complete set of Air India Maharajah figurines from different eras. 8 pieces. Original paint.', startingPrice: 45000, minimumIncrement: 2000 },
    { title: 'First Day Covers Independence Era', description: 'Collection of 50 FDCs from 1947-1960. Includes 15 August 1947 cover. Philatelic treasure.', startingPrice: 120000, minimumIncrement: 5000 },
    { title: 'Vintage Tin Toy Collection', description: 'Set of 15 mechanical tin toys. Cars, trains, animals. Japanese and German makes. 1950s-60s.', startingPrice: 55000, minimumIncrement: 2000 },
    { title: 'Olympic Games Torch Replica 1996', description: 'Official replica torch from Atlanta Olympics. Limited edition with certificate. Display case.', startingPrice: 75000, minimumIncrement: 3000 },
    { title: 'Antique Trade Beads Collection', description: 'Assortment of Venetian millefiori trade beads. Used in Africa-India trade. 100+ beads.', startingPrice: 38000, minimumIncrement: 1500 },
    { title: 'Vintage Coca-Cola Sign India', description: 'Porcelain enamel advertising sign in Hindi. Original from 1960s. Minor rust. Size 24x36 inches.', startingPrice: 48000, minimumIncrement: 2000 },
  ],
};

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await AdminWallet.deleteMany({});
    console.log('Cleared existing data');

    // Create admin wallet
    await AdminWallet.create({ balance: 0, transactions: [] });

    // Create users - password will be hashed by User model pre-save hook
    const plainPassword = 'password123';
    
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@goingthrice.com',
      password: plainPassword,
      phone: '9876543210',
      isAdmin: true,
      wallet: { available: 100000, locked: 0 }
    });

    // For insertMany, we need to hash passwords manually since pre-save doesn't run
    const hashedPassword = await bcrypt.hash(plainPassword, 10);
    
    const sellers = await User.insertMany([
      { name: 'Rajesh Sharma', email: 'rajesh@example.com', password: hashedPassword, phone: '9876543211', wallet: { available: 50000, locked: 0 } },
      { name: 'Priya Patel', email: 'priya@example.com', password: hashedPassword, phone: '9876543212', wallet: { available: 75000, locked: 0 } },
      { name: 'Amit Singh', email: 'amit@example.com', password: hashedPassword, phone: '9876543213', wallet: { available: 60000, locked: 0 } },
      { name: 'Sunita Reddy', email: 'sunita@example.com', password: hashedPassword, phone: '9876543214', wallet: { available: 45000, locked: 0 } },
      { name: 'Vikram Mehta', email: 'vikram@example.com', password: hashedPassword, phone: '9876543215', wallet: { available: 80000, locked: 0 } },
    ]);

    console.log(`Created ${sellers.length + 1} users`);

    // Create products for each category
    let productCount = 0;
    const now = new Date();
    
    for (const [category, items] of Object.entries(seedData)) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const seller = sellers[Math.floor(Math.random() * sellers.length)];
        const location = cities[Math.floor(Math.random() * cities.length)];
        
        // Randomize auction times - some live, some upcoming, some ended, some pending
        let auctionStart, auctionEnd, status;
        const random = Math.random();
        
        if (random < 0.5) {
          // Live auctions (50%)
          auctionStart = new Date(now.getTime() - Math.random() * 2 * 24 * 60 * 60 * 1000);
          auctionEnd = new Date(now.getTime() + (1 + Math.random() * 5) * 24 * 60 * 60 * 1000);
          status = 'live';
        } else if (random < 0.7) {
          // Upcoming auctions (20%)
          auctionStart = new Date(now.getTime() + (1 + Math.random() * 3) * 24 * 60 * 60 * 1000);
          auctionEnd = new Date(auctionStart.getTime() + (2 + Math.random() * 5) * 24 * 60 * 60 * 1000);
          status = 'approved';
        } else if (random < 0.85) {
          // Pending approvals (15%)
          auctionStart = new Date(now.getTime() + (1 + Math.random() * 3) * 24 * 60 * 60 * 1000);
          auctionEnd = new Date(auctionStart.getTime() + (2 + Math.random() * 5) * 24 * 60 * 60 * 1000);
          status = 'pending';
        } else {
          // Ended auctions (15%)
          auctionEnd = new Date(now.getTime() - Math.random() * 5 * 24 * 60 * 60 * 1000);
          auctionStart = new Date(auctionEnd.getTime() - 3 * 24 * 60 * 60 * 1000);
          status = 'ended';
        }

        const imageId = `${category.replace(/\s/g, '')}_${i}`;
        
        // Calculate increment percentage (between 1-20%)
        const incrementPercentage = Math.round((item.minimumIncrement / item.startingPrice) * 100);
        
        await Product.create({
          title: item.title,
          description: item.description,
          category,
          startingPrice: item.startingPrice,
          currentPrice: item.startingPrice + (status === 'live' ? Math.floor(Math.random() * item.startingPrice * 0.3) : 0),
          minimumIncrement: item.minimumIncrement,
          minimumIncrementPercentage: Math.min(20, Math.max(1, incrementPercentage)),
          images: [
            getImage(category, i),
            getImage(category, (i + 1) % 10),
            getImage(category, (i + 2) % 10),
          ],
          certificate: getCertificate(i),
          seller: seller._id,
          status,
          auctionStart,
          auctionEnd,
          pickupLocation: location,
          totalBids: status === 'live' ? Math.floor(Math.random() * 15) : 0,
        });
        
        productCount++;
      }
    }

    console.log(`Created ${productCount} products across ${Object.keys(seedData).length} categories`);
    console.log('\n✅ Database seeded successfully!\n');
    console.log('Login credentials:');
    console.log('─────────────────────────────────');
    console.log('Admin:  admin@goingthrice.com / password123');
    console.log('User:   rajesh@example.com / password123');
    console.log('User:   priya@example.com / password123');
    console.log('─────────────────────────────────\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
