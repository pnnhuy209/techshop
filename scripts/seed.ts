import bcrypt from "bcryptjs";
import { db } from "../src/lib/db";
import {
  createCategory,
  createProduct,
  createUser,
  createOrder,
  createReview,
  getCategories,
  getUserByEmail,
} from "../src/lib/repo";

async function main() {
  console.log("Seeding database...");

  // Reset tables for a clean demo (idempotent re-runs).
  db.exec(`DELETE FROM reviews; DELETE FROM order_items; DELETE FROM orders; DELETE FROM products; DELETE FROM categories; DELETE FROM users;`);

  const laptop = createCategory({ name: "Laptop", slug: "laptop" });
  const phone = createCategory({ name: "Điện thoại", slug: "dien-thoai" });
  const accessory = createCategory({ name: "Phụ kiện", slug: "phu-kien" });
  const audio = createCategory({ name: "Âm thanh", slug: "am-thanh" });

  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = createUser({ name: "Quản trị viên", email: "admin@techshop.vn", password: adminPassword, role: "ADMIN" });

  const demoPassword = await bcrypt.hash("demo123", 10);
  const demoUser = createUser({ name: "Nguyễn Văn A", email: "demo@techshop.vn", password: demoPassword, role: "USER" });

  const products = [
    {
      name: "MacBook Air M3 13 inch",
      slug: "macbook-air-m3-13",
      description: "MacBook Air M3 mỏng nhẹ, hiệu năng mạnh mẽ, pin 18 giờ, màn hình Liquid Retina 13.6 inch.",
      price: 27990000,
      imageUrl: "/products/macbook-air-m3-13.jpg",
      stock: 15,
      brand: "Apple",
      specs: JSON.stringify({ CPU: "Apple M3", RAM: "8GB", "Ổ cứng": "256GB SSD", "Màn hình": "13.6 inch Retina" }),
      categoryId: laptop.id,
    },
    {
      name: "Dell XPS 13 Plus",
      slug: "dell-xps-13-plus",
      description: "Dell XPS 13 Plus thiết kế cao cấp, màn hình InfinityEdge, hiệu năng vượt trội cho công việc.",
      price: 32990000,
      imageUrl: "/products/dell-xps-13-plus.jpg",
      stock: 8,
      brand: "Dell",
      specs: JSON.stringify({ CPU: "Intel Core i7-1360P", RAM: "16GB", "Ổ cứng": "512GB SSD", "Màn hình": "13.4 inch OLED" }),
      categoryId: laptop.id,
    },
    {
      name: "ASUS ROG Zephyrus G14",
      slug: "asus-rog-zephyrus-g14",
      description: "Laptop gaming mạnh mẽ, card đồ họa RTX, thiết kế mỏng nhẹ, tản nhiệt tối ưu.",
      price: 38990000,
      imageUrl: "/products/asus-rog-zephyrus-g14.jpg",
      stock: 6,
      brand: "ASUS",
      specs: JSON.stringify({ CPU: "AMD Ryzen 9", GPU: "RTX 4060", RAM: "16GB", "Màn hình": "14 inch QHD 165Hz" }),
      categoryId: laptop.id,
    },
    {
      name: "iPhone 16 Pro Max 256GB",
      slug: "iphone-16-pro-max-256gb",
      description: "iPhone 16 Pro Max với chip A18 Pro, camera 48MP, khung Titan bền bỉ.",
      price: 34990000,
      imageUrl: "/products/iphone-16-pro-max.png",
      stock: 20,
      brand: "Apple",
      specs: JSON.stringify({ CPU: "Apple A18 Pro", RAM: "8GB", "Bộ nhớ": "256GB", Camera: "48MP" }),
      categoryId: phone.id,
    },
    {
      name: "Samsung Galaxy S25 Ultra",
      slug: "samsung-galaxy-s25-ultra",
      description: "Galaxy S25 Ultra bút S Pen tích hợp, camera 200MP, hiệu năng đầu bảng Android.",
      price: 31990000,
      imageUrl: "/products/samsung-galaxy-s25-ultra.jpg",
      stock: 18,
      brand: "Samsung",
      specs: JSON.stringify({ CPU: "Snapdragon 8 Gen 4", RAM: "12GB", "Bộ nhớ": "256GB", Camera: "200MP" }),
      categoryId: phone.id,
    },
    {
      name: "Xiaomi 14T Pro",
      slug: "xiaomi-14t-pro",
      description: "Xiaomi 14T Pro sạc siêu nhanh 120W, camera Leica, hiệu năng ổn định tầm giá.",
      price: 14990000,
      imageUrl: "/products/xiaomi-14t-pro.jpg",
      stock: 25,
      brand: "Xiaomi",
      specs: JSON.stringify({ CPU: "Dimensity 8300 Ultra", RAM: "12GB", "Bộ nhớ": "256GB" }),
      categoryId: phone.id,
    },
    {
      name: "Tai nghe Sony WH-1000XM5",
      slug: "sony-wh-1000xm5",
      description: "Tai nghe chống ồn hàng đầu, âm thanh Hi-Res, pin 30 giờ.",
      price: 7990000,
      imageUrl: "/products/sony-wh-1000xm5.jpg",
      stock: 30,
      brand: "Sony",
      specs: JSON.stringify({ "Chống ồn": "Có", Pin: "30 giờ", "Kết nối": "Bluetooth 5.2" }),
      categoryId: audio.id,
    },
    {
      name: "Chuột Logitech MX Master 3S",
      slug: "logitech-mx-master-3s",
      description: "Chuột không dây cao cấp cho dân văn phòng và thiết kế, cảm biến 8000 DPI.",
      price: 2490000,
      imageUrl: "/products/logitech-mx-master-3s.jpg",
      stock: 40,
      brand: "Logitech",
      specs: JSON.stringify({ DPI: "8000", "Kết nối": "Bluetooth / USB Receiver", Pin: "70 ngày" }),
      categoryId: accessory.id,
    },
    {
      name: "Bàn phím cơ Keychron K8 Pro",
      slug: "keychron-k8-pro",
      description: "Bàn phím cơ không dây, hotswap switch, kết nối đa thiết bị.",
      price: 2290000,
      imageUrl: "/products/keychron-k8-pro.png",
      stock: 22,
      brand: "Keychron",
      specs: JSON.stringify({ Switch: "Hotswap", "Kết nối": "Bluetooth 5.1 / USB-C", Layout: "TKL" }),
      categoryId: accessory.id,
    },
    {
      name: "Sạc nhanh Anker 65W GaN",
      slug: "anker-65w-gan",
      description: "Củ sạc nhanh GaN 65W, nhỏ gọn, hỗ trợ sạc nhanh cho laptop và điện thoại.",
      price: 890000,
      imageUrl: "/products/anker-65w-gan.jpg",
      stock: 60,
      brand: "Anker",
      specs: JSON.stringify({ "Công suất": "65W", "Cổng": "2x USB-C, 1x USB-A" }),
      categoryId: accessory.id,
    },
    {
      name: "Loa Bluetooth JBL Flip 6",
      slug: "jbl-flip-6",
      description: "Loa Bluetooth chống nước IP67, âm bass mạnh mẽ, pin 12 giờ.",
      price: 2990000,
      imageUrl: "/products/jbl-flip-6.jpg",
      stock: 35,
      brand: "JBL",
      specs: JSON.stringify({ "Chống nước": "IP67", Pin: "12 giờ", "Kết nối": "Bluetooth 5.1" }),
      categoryId: audio.id,
    },
    {
      name: "Màn hình LG UltraGear 27 inch",
      slug: "lg-ultragear-27",
      description: "Màn hình gaming 27 inch, tần số quét 165Hz, tấm nền IPS, độ trễ thấp.",
      price: 6990000,
      imageUrl: "/products/lg-ultragear-27.jpg",
      stock: 12,
      brand: "LG",
      specs: JSON.stringify({ "Kích thước": "27 inch", "Tần số quét": "165Hz", "Tấm nền": "IPS QHD" }),
      categoryId: laptop.id,
    },
    {
      name: "MacBook Pro 14 inch M3 Pro",
      slug: "macbook-pro-14-m3-pro",
      description: "MacBook Pro 14 inch chip M3 Pro, hiệu năng vượt trội cho dựng phim, lập trình, màn hình Liquid Retina XDR sáng 1600 nits.",
      price: 52990000,
      imageUrl: "/products/macbook-pro-14-m3-pro.jpg",
      stock: 10,
      brand: "Apple",
      specs: JSON.stringify({ CPU: "Apple M3 Pro", RAM: "18GB", "Ổ cứng": "512GB SSD", "Màn hình": "14.2 inch Liquid Retina XDR" }),
      categoryId: laptop.id,
    },
    {
      name: "Lenovo Legion 5 Pro",
      slug: "lenovo-legion-5-pro",
      description: "Laptop gaming Lenovo Legion 5 Pro, CPU Ultra 9, card RTX 5070, tản nhiệt kép, màn hình 16 inch tần số quét cao.",
      price: 47990000,
      imageUrl: "/products/lenovo-legion-5-pro.jpg",
      stock: 7,
      brand: "Lenovo",
      specs: JSON.stringify({ CPU: "Intel Ultra 9 275HX", GPU: "RTX 5070", RAM: "32GB", "Màn hình": "16 inch WQXGA 165Hz" }),
      categoryId: laptop.id,
    },
    {
      name: "OPPO Find X8 Pro",
      slug: "oppo-find-x8-pro",
      description: "OPPO Find X8 Pro camera Hasselblad 4 ống kính, chip Dimensity flagship, pin 5910mAh sạc nhanh 80W.",
      price: 24990000,
      imageUrl: "/products/oppo-find-x8-pro.jpg",
      stock: 16,
      brand: "OPPO",
      specs: JSON.stringify({ CPU: "Dimensity 9400", RAM: "16GB", "Bộ nhớ": "512GB", Camera: "50MP Hasselblad" }),
      categoryId: phone.id,
    },
    {
      name: "iPhone 15 128GB",
      slug: "iphone-15",
      description: "iPhone 15 với Dynamic Island, camera 48MP, cổng USB-C, hiệu năng ổn định từ chip A16 Bionic.",
      price: 17990000,
      imageUrl: "/products/iphone-15.jpg",
      stock: 22,
      brand: "Apple",
      specs: JSON.stringify({ CPU: "Apple A16 Bionic", RAM: "6GB", "Bộ nhớ": "128GB", Camera: "48MP" }),
      categoryId: phone.id,
    },
    {
      name: "Loa Marshall Emberton II",
      slug: "marshall-emberton-2",
      description: "Loa Bluetooth Marshall Emberton II thiết kế cổ điển, âm thanh Hi-Res, chống nước bụi IP67, pin 30 giờ.",
      price: 3290000,
      imageUrl: "/products/marshall-emberton-2.jpg",
      stock: 20,
      brand: "Marshall",
      specs: JSON.stringify({ "Công suất": "20W", "Chống nước": "IP67", Pin: "30 giờ", "Kết nối": "Bluetooth 5.1" }),
      categoryId: audio.id,
    },
    {
      name: "Chuột Razer DeathAdder V3",
      slug: "razer-deathadder-v3",
      description: "Chuột gaming Razer DeathAdder V3 dáng công thái học huyền thoại, cảm biến 30000 DPI, siêu nhẹ.",
      price: 1190000,
      imageUrl: "/products/razer-deathadder-v3.jpg",
      stock: 28,
      brand: "Razer",
      specs: JSON.stringify({ DPI: "30000", "Kết nối": "USB có dây", "Trọng lượng": "59g" }),
      categoryId: accessory.id,
    },
    {
      name: "Ổ cứng di động SSD Samsung T7 1TB",
      slug: "samsung-t7-1tb",
      description: "Ổ cứng SSD di động Samsung T7 1TB, tốc độ đọc 1050MB/s, nhỏ gọn, bền bỉ, chuẩn USB-C.",
      price: 2390000,
      imageUrl: "/products/samsung-t7-1tb.jpg",
      stock: 25,
      brand: "Samsung",
      specs: JSON.stringify({ "Dung lượng": "1TB", "Tốc độ đọc": "1050MB/s", "Kết nối": "USB-C" }),
      categoryId: accessory.id,
    },
    {
      name: "Tai nghe AirPods Pro 2 USB-C",
      slug: "airpods-pro-2",
      description: "AirPods Pro 2 chip H2, chống ồn chủ động gấp đôi thế hệ trước, cổng sạc USB-C, chống nước IPX4.",
      price: 5990000,
      imageUrl: "/products/airpods-pro-2.jpg",
      stock: 30,
      brand: "Apple",
      specs: JSON.stringify({ Chip: "Apple H2", "Chống ồn": "Chủ động", Pin: "6h (30h với hộp sạc)", "Kết nối": "USB-C" }),
      categoryId: audio.id,
    },
  ];

  const created = products.map((p) => createProduct(p));

  // Simulate a completed order for the demo user so reviews can be posted.
  const orderProducts = [created[0], created[3], created[6]];
  const order = createOrder({
    userId: demoUser.id,
    total: orderProducts.reduce((s, p) => s + p.price, 0),
    fullName: demoUser.name,
    phone: "0901234567",
    address: "123 Đường Lê Lợi, Quận 1, TP.HCM",
    paymentMethod: "COD",
    items: orderProducts.map((p) => ({ productId: p.id, quantity: 1, price: p.price })),
  });

  createReview({ userId: demoUser.id, productId: created[0].id, rating: 5, comment: "Máy đẹp, chạy mượt, pin trâu!" });
  createReview({ userId: demoUser.id, productId: created[3].id, rating: 4, comment: "Camera chụp đẹp, hơi nặng tay." });
  createReview({ userId: demoUser.id, productId: created[6].id, rating: 5, comment: "Chống ồn cực tốt, đáng tiền." });

  console.log(`Seeded ${getCategories().length} categories, ${created.length} products.`);
  console.log(`Admin login: admin@techshop.vn / admin123`);
  console.log(`Demo user login: demo@techshop.vn / demo123`);
  console.log(`Demo order created: ${order.id}`);
}

main().then(() => process.exit(0)).catch((e) => {
  console.error(e);
  process.exit(1);
});
