import fs from 'fs';
import path from 'path';
import { Db, MongoClient } from 'mongodb';

export interface UserRecord {
  id: string;
  name: string;
  enrollment: string;
  email?: string;
  password: string;
  role: 'Student' | 'Faculty' | 'Cook' | 'Admin';
  createdAt: string;
}

export interface MenuItemRecord {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  isAvailable: boolean;
  image?: string;
}

export interface OrderItem {
  id: number;
  name: string;
  price: number;
  qty: number;
}

export interface OrderRecord {
  token: string;
  userId: string;
  userEnrollment: string;
  userName: string;
  userRole: string;
  items: OrderItem[];
  orderType: 'Pickup' | 'Dining' | 'Delivery';
  serviceTier: 'Standard' | 'Faculty Priority' | string;
  isFacultyPriority?: boolean;
  status: number | 'cancelled';
  deliveryAddress?: string;
  specialInstructions?: string;
  placedTime: string;
  confirmedTime?: string | null;
  preparingTime?: string | null;
  readyTime?: string | null;
  pickedUpTime?: string | null;
  outForDeliveryTime?: string | null;
  deliveredTime?: string | null;
  estimatedReadyTime: string;
  subtotal: number;
  serviceCharge: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: 'Cash' | 'Online';
  onlineProvider?: 'Easypaisa' | 'Bank' | null;
  senderAccount?: string | null;
  amountSent?: number | null;
  paymentVerified: boolean;
  deliveryConfirmed: boolean;
  pickupConfirmed: boolean;
  cancelled: boolean;
  cancelledReason?: string;
  createdAt: string;
}

export interface DatabaseSchema {
  users: UserRecord[];
  menu: MenuItemRecord[];
  orders: OrderRecord[];
  meta: {
    lastUpdated: string;
    version: string;
  };
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

const INITIAL_MENU: MenuItemRecord[] = [
  { id: 1, name: 'Chicken Biryani', category: 'Pakistani', price: 350, stock: 18, description: 'Aromatic basmati rice cooked with tender spiced chicken and fragrant saffron notes.', isAvailable: true, image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80' },
  { id: 2, name: 'Mutton Biryani', category: 'Pakistani', price: 550, stock: 8, description: 'Traditional Karachi style layered mutton biryani with caramelized onions.', isAvailable: true, image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80' },
  { id: 3, name: 'Beef Karahi', category: 'Pakistani', price: 480, stock: 6, description: 'Slow cooked beef cubes in a rich wok tomato and ginger gravy.', isAvailable: true, image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80' },
  { id: 4, name: 'Daal Chawal', category: 'Pakistani', price: 180, stock: 25, description: 'Homestyle yellow lentil tarka served with steamed basmati rice and pickle.', isAvailable: true, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80' },
  { id: 5, name: 'Chicken Pulao', category: 'Pakistani', price: 320, stock: 12, description: 'Light yakhni pulao with tender bone-in chicken thighs and whole spices.', isAvailable: true, image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=800&q=80' },
  { id: 6, name: 'Special Haleem', category: 'Pakistani', price: 280, stock: 10, description: 'Slow-simmered blend of grains, pulses, and shredded beef topped with fried onions.', isAvailable: true, image: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=800&q=80' },
  { id: 8, name: 'Royal Nihari', category: 'Pakistani', price: 400, stock: 8, description: 'Tender beef shank stew simmered overnight with warming ground spices.', isAvailable: true, image: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=800&q=80' },
  { id: 9, name: 'Chicken Tikka Boti', category: 'Pakistani', price: 300, stock: 14, description: 'Charcoal-grilled yogurt marinated chicken skewers with mint raita.', isAvailable: true, image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80' },
  { id: 10, name: 'Seekh Kebab Platter', category: 'Pakistani', price: 250, stock: 18, description: 'Fresh minced beef skewers seasoned with coriander, cumin, and green chilies.', isAvailable: true, image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80' },
  { id: 11, name: 'Crispy Zinger Burger', category: 'Burgers', price: 450, stock: 16, description: 'Crunchy battered chicken breast with garlic mayo and shredded iceberg lettuce.', isAvailable: true, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80' },
  { id: 12, name: 'Grilled Chicken Burger', category: 'Burgers', price: 380, stock: 15, description: 'Charbroiled chicken patty served on toasted sesame bun with secret relish.', isAvailable: true, image: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=800&q=80' },
  { id: 13, name: 'Classic Beef Burger', category: 'Burgers', price: 420, stock: 10, description: 'Juicy 150g ground beef smash patty with melted cheddar and caramelized onions.', isAvailable: true, image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80' },
  { id: 14, name: 'Double Cheese Burger', category: 'Burgers', price: 400, stock: 10, description: 'Double slice cheddar, grilled patty, gherkins, and smoked tomato barbecue sauce.', isAvailable: true, image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80' },
  { id: 15, name: 'Campus Club Sandwich', category: 'Snacks', price: 320, stock: 14, description: 'Triple decker sandwich with chicken breast, fried egg, cheese, and french fries.', isAvailable: true, image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80' },
  { id: 16, name: 'Toasted Chicken Sandwich', category: 'Snacks', price: 280, stock: 16, description: 'Warm pressed sandwich stuffed with shredded spicy chicken and herb mayonnaise.', isAvailable: true, image: 'https://images.unsplash.com/photo-1553909489-cd47e0907980?auto=format&fit=crop&w=800&q=80' },
  { id: 17, name: 'Salted French Fries', category: 'Snacks', price: 180, stock: 30, description: 'Crisp golden potato batons with chef signature seasoning salt.', isAvailable: true, image: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=800&q=80' },
  { id: 18, name: 'Cheesy Loaded Fries', category: 'Snacks', price: 280, stock: 20, description: 'Hot fries drenched in warm cheese sauce, jalapenos, and minced chicken.', isAvailable: true, image: 'https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=800&q=80' },
  { id: 19, name: 'Crispy Chicken Nuggets (6 pcs)', category: 'Snacks', price: 250, stock: 18, description: 'Breaded tender chicken bites served with hot garlic dipping sauce.', isAvailable: true, image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80' },
  { id: 20, name: 'Crispy Vegetable Spring Rolls', category: 'Chinese', price: 220, stock: 20, description: 'Crisp wonton skins wrapped around cabbage, carrots, and sweet chili dip.', isAvailable: true, image: 'https://images.unsplash.com/photo-1548865177-3e85a6a68f00?auto=format&fit=crop&w=800&q=80' },
  { id: 21, name: 'Chicken Hakka Chowmein', category: 'Chinese', price: 300, stock: 15, description: 'Wok tossed egg noodles with chicken strips, capsicum, and dark soy glaze.', isAvailable: true, image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80' },
  { id: 22, name: 'Beef Szechuan Chowmein', category: 'Chinese', price: 320, stock: 12, description: 'Spicy wok tossed wheat noodles with marinated beef and crushed Sichuan pepper.', isAvailable: true, image: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=800&q=80' },
  { id: 23, name: 'Chicken Manchurian & Rice', category: 'Chinese', price: 350, stock: 10, description: 'Tangy red glaze chicken with garlic spring onions paired with egg fried rice.', isAvailable: true, image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80' },
  { id: 24, name: 'Vegetable Fried Rice', category: 'Chinese', price: 280, stock: 18, description: 'Wok-charred long-grain rice with sweet peas, scallions, and scrambled egg.', isAvailable: true, image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80' },
  { id: 25, name: 'Hot & Sour Soup Bowl', category: 'Chinese', price: 200, stock: 15, description: 'Classic thickened peppery broth with chicken ribbons, black mushrooms, and vinegar.', isAvailable: true, image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80' },
  { id: 26, name: 'Chilled Cold Coffee', category: 'Drinks', price: 250, stock: 22, description: 'Creamy blended iced espresso milk drink with chocolate drizzle.', isAvailable: true, image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80' },
  { id: 27, name: 'Traditional Karak Chai', category: 'Drinks', price: 80, stock: 35, description: 'Strong brewed black tea cooked with condensed milk and crushed green cardamom.', isAvailable: true, image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80' },
  { id: 28, name: 'Cardamom Green Tea', category: 'Drinks', price: 90, stock: 25, description: 'Peshawari kahwa infused with whole pods and served with lemon slice.', isAvailable: true, image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80' },
  { id: 29, name: 'Fresh Mint & Lime Cooler', category: 'Drinks', price: 120, stock: 20, description: 'Sparkling lemon beverage with crushed mountain mint and pink salt.', isAvailable: true, image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80' },
  { id: 30, name: 'Fresh Mango Milkshake', category: 'Drinks', price: 220, stock: 18, description: 'Thick seasonal mango pulp blended with rich chilled milk.', isAvailable: true, image: 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=800&q=80' },
  { id: 31, name: 'Chilled Soft Drink Can', category: 'Drinks', price: 100, stock: 40, description: '330ml ice-cold cola, lemon-lime, or orange fizzy beverage.', isAvailable: true, image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=800&q=80' },
  { id: 32, name: 'Sweet / Salted Lassi', category: 'Drinks', price: 150, stock: 20, description: 'Traditional churned fresh yogurt drink topped with a dollop of cream.', isAvailable: true, image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80' },
  { id: 33, name: 'Shawarma Chicken Roll', category: 'Fast Food', price: 250, stock: 20, description: 'Spiced rotisserie roasted chicken in warm pita with tahini and pickled gherkins.', isAvailable: true, image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80' },
  { id: 34, name: 'Beef Shawarma Roll', category: 'Fast Food', price: 280, stock: 15, description: 'Thinly sliced seasoned beef steak wrapped in soft flatbread with garlic sauce.', isAvailable: true, image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80' },
  { id: 35, name: 'Artisan Pizza Slice', category: 'Fast Food', price: 200, stock: 25, description: 'Stone-baked crispy crust slice with mozzarella, basil sauce, and pepperoni.', isAvailable: true, image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80' },
  { id: 36, name: 'Chicken Fajita Pizza (Personal 7")', category: 'Fast Food', price: 650, stock: 8, description: 'Fresh pan pizza topped with spiced chicken, bell peppers, onions, and gouda cheese.', isAvailable: true, image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80' },
  { id: 37, name: 'Beef Supreme Pizza (Personal 7")', category: 'Fast Food', price: 700, stock: 6, description: 'Loaded minced beef, black olives, sauteed mushrooms, and double mozzarella.', isAvailable: true, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80' },
  { id: 38, name: 'Peshawari Chapli Kebab (2 pcs)', category: 'Pakistani', price: 300, stock: 12, description: 'Crispy fried ground beef patties spiced with dried pomegranate seeds.', isAvailable: true, image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80' },
  { id: 39, name: 'Desi Aloo Paratha with Raita', category: 'Breakfast', price: 120, stock: 20, description: 'Crispy flaky flatbread stuffed with spiced crushed potato filling and butter.', isAvailable: true, image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80' },
  { id: 40, name: 'Spicy Chana Chaat', category: 'Snacks', price: 150, stock: 18, description: 'Tangy chickpea salad tossed with potatoes, diced tomatoes, onions, and tamarind.', isAvailable: true, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80' },
  { id: 41, name: 'Crispy Potato Samosa (2 pcs)', category: 'Snacks', price: 100, stock: 30, description: 'Golden triangle pastries stuffed with cumin spiced potato mash.', isAvailable: true, image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80' },
  { id: 42, name: 'Assorted Pakora Platter', category: 'Snacks', price: 150, stock: 22, description: 'Crispy gram-flour battered onion and potato fritters with coriander chutney.', isAvailable: true, image: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=80' },
  { id: 43, name: 'Crispy Chicken Paratha Roll', category: 'Snacks', price: 200, stock: 20, description: 'Layered flaky paratha rolled with grilled chicken chunks and garlic mint dip.', isAvailable: true, image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80' },
  { id: 44, name: 'Beef Boti Paratha Roll', category: 'Snacks', price: 220, stock: 15, description: 'Charbroiled beef boti wrapped inside freshly made hot golden paratha.', isAvailable: true, image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80' },
  { id: 45, name: 'Warm Gulab Jamun (2 pcs)', category: 'Desserts', price: 100, stock: 25, description: 'Golden fried milk dough balls soaked in warm rose water cardamom syrup.', isAvailable: true, image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80' },
  { id: 46, name: 'Royal Zafrani Kheer', category: 'Desserts', price: 150, stock: 15, description: 'Slow cooked creamy rice pudding infused with saffron, milk, and crushed pistachios.', isAvailable: true, image: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=800&q=80' },
  { id: 47, name: 'Gourmet Ice Cream Cup', category: 'Desserts', price: 180, stock: 20, description: 'Scoop of premium vanilla bean, Belgian chocolate, or mango delight ice cream.', isAvailable: true, image: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?auto=format&fit=crop&w=800&q=80' },
  { id: 48, name: 'Fresh Seasonal Fruit Chaat', category: 'Desserts', price: 200, stock: 15, description: 'Diced seasonal apples, bananas, melon, and pomegranate tossed in citrus chaat spice.', isAvailable: true, image: 'https://images.unsplash.com/photo-1490818387583-1baba5e638af?auto=format&fit=crop&w=800&q=80' },
  { id: 49, name: 'Boneless Chicken Handi', category: 'Pakistani', price: 420, stock: 8, description: 'Clay pot cooked creamy chicken cubes in velvety cashew and tomato butter gravy.', isAvailable: true, image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80' },
  { id: 50, name: 'Sindhi Spicy Dum Biryani', category: 'Pakistani', price: 380, stock: 10, description: 'Zesty layered rice dish featuring dried plums, potatoes, and marinated chicken.', isAvailable: true, image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80' },
];

const INITIAL_USERS: UserRecord[] = [
  {
    id: 'user_cook_1',
    name: 'Chef Tariq Khan',
    enrollment: '02-100001-001',
    email: 'chef.tariq@campus.edu.pk',
    password: 'password123',
    role: 'Cook',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user_admin_1',
    name: 'Manager Farhan Siddiqui',
    enrollment: '02-999999-001',
    email: 'admin.cafeteria@campus.edu.pk',
    password: 'password123',
    role: 'Admin',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user_faculty_1',
    name: 'Dr. Ayesha Malik',
    enrollment: '02-888888-001',
    email: 'ayesha.malik@faculty.edu.pk',
    password: 'password123',
    role: 'Faculty',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user_student_1',
    name: 'Zain Ahmed',
    enrollment: '02-123456-789',
    email: 'zain.ahmed@student.edu.pk',
    password: 'password123',
    role: 'Student',
    createdAt: new Date().toISOString(),
  },
];

class CampusDatabase {
  private data: DatabaseSchema;
  private mongoClient: MongoClient | null = null;
  private mongoDb: Db | null = null;

  constructor() {
    this.data = this.loadDatabase();
  }

  public async initialize(): Promise<void> {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      console.warn('MONGODB_URI is not configured; using the local JSON database.');
      return;
    }

    try {
      this.mongoClient = new MongoClient(uri, {
        connectTimeoutMS: 10000,
        serverSelectionTimeoutMS: 10000,
      });
      await this.mongoClient.connect();
      this.mongoDb = this.mongoClient.db(process.env.MONGODB_DB || 'bahria_table');

      const [users, menu, orders, meta] = await Promise.all([
        this.mongoDb.collection<UserRecord>('users').find({}, { projection: { _id: 0 } }).toArray(),
        this.mongoDb.collection<MenuItemRecord>('menu').find({}, { projection: { _id: 0 } }).toArray(),
        this.mongoDb.collection<OrderRecord>('orders').find({}, { projection: { _id: 0 } }).toArray(),
        this.mongoDb.collection<DatabaseSchema['meta']>('meta').findOne({ _id: 'state' } as any, { projection: { _id: 0 } }),
      ]);

      if (users.length || menu.length || orders.length) {
        this.data = {
          users,
          menu,
          orders,
          meta: meta || { lastUpdated: new Date().toISOString(), version: '1.0.0' },
        };
        return;
      }

      await this.persistMongo();
    } catch (error) {
      console.error('MongoDB initialization failed; continuing with local JSON fallback:', error);
      await this.mongoClient?.close().catch(() => undefined);
      this.mongoClient = null;
      this.mongoDb = null;
    }
  }

  public getStorageType(): 'mongodb' | 'json-fallback' {
    return this.mongoDb ? 'mongodb' : 'json-fallback';
  }

  public getDatabaseName(): string {
    return this.mongoDb?.databaseName || 'data/db.json';
  }

  private async persistMongo(): Promise<void> {
    if (!this.mongoDb) return;
    const collections = {
      users: this.mongoDb.collection<UserRecord>('users'),
      menu: this.mongoDb.collection<MenuItemRecord>('menu'),
      orders: this.mongoDb.collection<OrderRecord>('orders'),
      meta: this.mongoDb.collection<DatabaseSchema['meta']>('meta'),
    };
    await Promise.all([
      collections.users.deleteMany({}),
      collections.menu.deleteMany({}),
      collections.orders.deleteMany({}),
      collections.meta.deleteMany({}),
    ]);
    await Promise.all([
      this.data.users.length ? collections.users.insertMany(this.data.users) : Promise.resolve(),
      this.data.menu.length ? collections.menu.insertMany(this.data.menu) : Promise.resolve(),
      this.data.orders.length ? collections.orders.insertMany(this.data.orders) : Promise.resolve(),
      collections.meta.insertOne({ ...this.data.meta, _id: 'state' } as any),
    ]);
  }

  private loadDatabase(): DatabaseSchema {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(fileContent);
        if (parsed.users && parsed.menu) {
          // Hydrate authentic non-AI food photography if missing or empty
          let updated = false;
          parsed.menu = parsed.menu.map((item: any) => {
            if (!item.image || item.image.trim() === '') {
              const matched = INITIAL_MENU.find((m) => m.name.toLowerCase() === item.name.toLowerCase() || m.id === item.id);
              if (matched && matched.image) {
                updated = true;
                return { ...item, image: matched.image };
              }
            }
            return item;
          });
          if (updated) {
            fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2), 'utf-8');
          }
          return parsed;
        }
      }
    } catch (err) {
      console.warn('Database file read/parse issue, initializing fallback data:', err);
    }

    const defaultData: DatabaseSchema = {
      users: INITIAL_USERS,
      menu: INITIAL_MENU,
      orders: [
        {
          token: 'CB-101',
          userId: 'user_student_1',
          userEnrollment: '02-123456-789',
          userName: 'Zain Ahmed',
          userRole: 'Student',
          items: [
            { id: 1, name: 'Chicken Biryani', price: 350, qty: 1 },
            { id: 27, name: 'Traditional Karak Chai', price: 80, qty: 1 },
          ],
          orderType: 'Pickup',
          serviceTier: 'Standard',
          status: 2, // Preparing
          placedTime: new Date(Date.now() - 10 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          confirmedTime: new Date(Date.now() - 8 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          preparingTime: new Date(Date.now() - 4 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          estimatedReadyTime: new Date(Date.now() + 5 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          subtotal: 430,
          serviceCharge: 0,
          deliveryCharge: 0,
          total: 430,
          paymentMethod: 'Cash',
          paymentVerified: true,
          deliveryConfirmed: false,
          pickupConfirmed: false,
          cancelled: false,
          createdAt: new Date(Date.now() - 10 * 60000).toISOString(),
        },
        {
          token: 'CB-102',
          userId: 'user_faculty_1',
          userEnrollment: '02-888888-001',
          userName: 'Dr. Ayesha Malik',
          userRole: 'Faculty',
          items: [
            { id: 11, name: 'Crispy Zinger Burger', price: 450, qty: 1 },
            { id: 26, name: 'Chilled Cold Coffee', price: 250, qty: 1 },
          ],
          orderType: 'Delivery',
          serviceTier: 'Faculty Priority',
          isFacultyPriority: true,
          status: 1, // Order Confirmed
          deliveryAddress: 'Faculty Block B, Room 304',
          placedTime: new Date(Date.now() - 5 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          confirmedTime: new Date(Date.now() - 3 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          estimatedReadyTime: new Date(Date.now() + 4 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          subtotal: 700,
          serviceCharge: 0,
          deliveryCharge: 100,
          total: 800,
          paymentMethod: 'Online',
          onlineProvider: 'Easypaisa',
          senderAccount: '0301-9876543',
          amountSent: 800,
          paymentVerified: true,
          deliveryConfirmed: false,
          pickupConfirmed: false,
          cancelled: false,
          createdAt: new Date(Date.now() - 5 * 60000).toISOString(),
        }
      ],
      meta: {
        lastUpdated: new Date().toISOString(),
        version: '1.0.0',
      },
    };

    this.persist(defaultData);
    return defaultData;
  }

  private persist(dataToSave?: DatabaseSchema) {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      const payload = dataToSave || this.data;
      payload.meta.lastUpdated = new Date().toISOString();
      fs.writeFileSync(DB_FILE, JSON.stringify(payload, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to write database file:', err);
    }
  }

  public async save(): Promise<void> {
    this.persist();
    await this.persistMongo();
  }

  // Users
  public getUsers(): UserRecord[] {
    return this.data.users;
  }

  public findUserById(id: string): UserRecord | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  public findUserByEnrollment(enrollment: string): UserRecord | undefined {
    return this.data.users.find((u) => u.enrollment.trim().toLowerCase() === enrollment.trim().toLowerCase());
  }

  public async addUser(user: UserRecord): Promise<void> {
    this.data.users.push(user);
    await this.save();
  }

  // Menu items
  public getMenu(): MenuItemRecord[] {
    return this.data.menu;
  }

  public findMenuItem(id: number): MenuItemRecord | undefined {
    return this.data.menu.find((item) => item.id === id);
  }

  public async addMenuItem(item: MenuItemRecord): Promise<void> {
    this.data.menu.unshift(item);
    await this.save();
  }

  public async updateMenuItem(id: number, updates: Partial<MenuItemRecord>): Promise<MenuItemRecord | null> {
    const idx = this.data.menu.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    this.data.menu[idx] = { ...this.data.menu[idx], ...updates };
    await this.save();
    return this.data.menu[idx];
  }

  public async deleteMenuItem(id: number): Promise<boolean> {
    const originalLen = this.data.menu.length;
    this.data.menu = this.data.menu.filter((m) => m.id !== id);
    if (this.data.menu.length !== originalLen) {
      await this.save();
      return true;
    }
    return false;
  }

  public async adjustStock(id: number, delta: number): Promise<number | null> {
    const item = this.findMenuItem(id);
    if (!item) return null;
    item.stock = Math.max(0, item.stock + delta);
    await this.save();
    return item.stock;
  }

  // Orders
  public getOrders(): OrderRecord[] {
    return this.data.orders;
  }

  public findOrderByToken(token: string): OrderRecord | undefined {
    return this.data.orders.find((o) => o.token.toUpperCase() === token.toUpperCase());
  }

  public async addOrder(order: OrderRecord): Promise<void> {
    this.data.orders.unshift(order);
    await this.save();
  }

  public async updateOrder(token: string, updates: Partial<OrderRecord>): Promise<OrderRecord | null> {
    const idx = this.data.orders.findIndex((o) => o.token.toUpperCase() === token.toUpperCase());
    if (idx === -1) return null;
    this.data.orders[idx] = { ...this.data.orders[idx], ...updates };
    await this.save();
    return this.data.orders[idx];
  }
}

export const db = new CampusDatabase();
