// Dữ liệu demo TẠM THỜI cho môi trường dev — không dùng ở production.
//
//   node src/scripts/seed-demo.js          # tạo / cập nhật dữ liệu demo
//   node src/scripts/seed-demo.js --purge  # xoá sạch dữ liệu demo
//
// Mọi bản ghi demo đều mang dấu nhận biết để xoá lại được chính xác mà
// không đụng dữ liệu thật:
//   - SimPlan._id  bắt đầu bằng DEMO_PREFIX ("demo-")
//   - User.email   kết thúc bằng DEMO_EMAIL_DOMAIN ("@demo.airlink.vn")
//   - Order / PurchasedEsim thuộc về các user demo ở trên
// Khi không cần nữa: chạy --purge rồi xoá file này + 2 dòng script trong
// package.json là sạch, không còn vết trong schema.
const bcrypt = require("bcryptjs");
const QRCode = require("qrcode");
const { connectDb } = require("../lib/db");
const User = require("../models/user.model");
const SimPlan = require("../models/sim-plan.model");
const Order = require("../models/order.model");
const PurchasedEsim = require("../models/purchased-esim.model");

const DEMO_PREFIX = "demo-";
const DEMO_EMAIL_DOMAIN = "@demo.airlink.vn";
const DEMO_PASSWORD = "Demo@12345";

const days = (n) => n * 24 * 60 * 60 * 1000;
const daysAgo = (n) => new Date(Date.now() - days(n));
const daysAhead = (n) => new Date(Date.now() + days(n));

const PLANS = [
  {
    _id: `${DEMO_PREFIX}esim-nhat-ban-10gb`,
    country: "Nhật Bản",
    countryCode: "JP",
    flag: "🇯🇵",
    region: "ASIA",
    title: "Japan 10GB · 15 ngày",
    dataAmount: "10 GB",
    dataAmountGb: 10,
    validityDays: 15,
    networkSpeed: "5G",
    carriers: ["NTT Docomo", "SoftBank"],
    priceVnd: 390000,
    originalPriceVnd: 445000,
    features: ["Kích hoạt tức thì qua QR", "Chia sẻ hotspot", "Không cần đăng ký thông tin"],
    coverageDetails: "Phủ sóng toàn Nhật Bản, tự động chọn nhà mạng khoẻ nhất.",
    isBestSeller: true,
    rating: 4.9,
    reviewsCount: 3284,
  },
  {
    _id: `${DEMO_PREFIX}esim-han-quoc-5gb`,
    country: "Hàn Quốc",
    countryCode: "KR",
    flag: "🇰🇷",
    region: "ASIA",
    title: "Korea 5GB · 10 ngày",
    dataAmount: "5 GB",
    dataAmountGb: 5,
    validityDays: 10,
    networkSpeed: "5G",
    carriers: ["SK Telecom"],
    priceVnd: 229000,
    originalPriceVnd: 245000,
    features: ["Kích hoạt tức thì qua QR", "Chia sẻ hotspot", "Gia hạn ngay trong tài khoản"],
    coverageDetails: "Seoul, Busan, Jeju và toàn bộ tuyến KTX.",
    isBestSeller: false,
    rating: 4.8,
    reviewsCount: 1902,
  },
  {
    _id: `${DEMO_PREFIX}esim-thai-lan-8gb`,
    country: "Thái Lan",
    countryCode: "TH",
    flag: "🇹🇭",
    region: "ASIA",
    title: "Thailand 8GB · 15 ngày",
    dataAmount: "8 GB",
    dataAmountGb: 8,
    validityDays: 15,
    networkSpeed: "4G/5G",
    carriers: ["AIS"],
    priceVnd: 340000,
    originalPriceVnd: 340000,
    features: ["Kích hoạt tức thì qua QR", "Chia sẻ hotspot", "Hỗ trợ tiếng Việt 24/7"],
    coverageDetails: "Bangkok, Chiang Mai, Phuket, Pattaya.",
    isBestSeller: false,
    rating: 4.7,
    reviewsCount: 1143,
  },
  {
    _id: `${DEMO_PREFIX}esim-singapore-3gb`,
    country: "Singapore",
    countryCode: "SG",
    flag: "🇸🇬",
    region: "ASIA",
    title: "Singapore 3GB · 7 ngày",
    dataAmount: "3 GB",
    dataAmountGb: 3,
    validityDays: 7,
    networkSpeed: "5G",
    carriers: ["Singtel"],
    priceVnd: 180000,
    originalPriceVnd: 195000,
    features: ["Kích hoạt tức thì qua QR", "Chia sẻ hotspot"],
    coverageDetails: "Phủ sóng toàn đảo, gồm sân bay Changi.",
    isBestSeller: false,
    rating: 4.8,
    reviewsCount: 764,
  },
  {
    _id: `${DEMO_PREFIX}esim-chau-au-20gb`,
    country: "Châu Âu (39 nước)",
    countryCode: "EU",
    flag: "🇪🇺",
    region: "EUROPE",
    title: "Europe 20GB · 30 ngày",
    dataAmount: "20 GB",
    dataAmountGb: 20,
    validityDays: 30,
    networkSpeed: "4G/5G",
    carriers: ["Vodafone", "Orange"],
    priceVnd: 1190000,
    originalPriceVnd: 1290000,
    features: ["Dùng chung cho 39 quốc gia", "Chia sẻ hotspot", "Tự động chuyển mạng khi qua biên giới"],
    coverageDetails: "Toàn bộ khối Schengen + Anh, Thuỵ Sĩ, Na Uy.",
    isBestSeller: true,
    rating: 4.9,
    reviewsCount: 2571,
  },
  {
    _id: `${DEMO_PREFIX}esim-hoa-ky-unlimited`,
    country: "Hoa Kỳ",
    countryCode: "US",
    flag: "🇺🇸",
    region: "AMERICAS",
    title: "USA Unlimited · 30 ngày",
    dataAmount: "Không giới hạn",
    dataAmountGb: 50,
    validityDays: 30,
    networkSpeed: "5G",
    carriers: ["T-Mobile"],
    priceVnd: 1450000,
    originalPriceVnd: 1590000,
    features: ["Data không giới hạn 30 ngày", "Gọi thoại 100 phút", "Hotspot 10GB"],
    coverageDetails: "48 bang lục địa, Alaska và Hawaii.",
    isBestSeller: false,
    rating: 4.6,
    reviewsCount: 588,
  },
  {
    _id: `${DEMO_PREFIX}esim-toan-cau-10gb`,
    country: "Toàn cầu (120 nước)",
    countryCode: "GL",
    flag: "🌐",
    region: "GLOBAL",
    title: "Global 10GB · 30 ngày",
    dataAmount: "10 GB",
    dataAmountGb: 10,
    validityDays: 30,
    networkSpeed: "4G",
    carriers: ["Đa nhà mạng"],
    priceVnd: 1690000,
    originalPriceVnd: 1690000,
    features: ["Dùng được ở 120 quốc gia", "Một mã QR cho cả hành trình", "Chia sẻ hotspot"],
    coverageDetails: "Phù hợp chuyến đi nhiều chặng, nhiều châu lục.",
    isBestSeller: false,
    rating: 4.5,
    reviewsCount: 341,
  },
  {
    _id: `${DEMO_PREFIX}esim-uc-15gb`,
    country: "Úc (Australia)",
    countryCode: "AU",
    flag: "🇦🇺",
    region: "GLOBAL",
    title: "eSIM Úc Telstra 5G High Speed",
    dataAmount: "15 GB Tốc Độ Cao",
    dataAmountGb: 15,
    validityDays: 15,
    networkSpeed: "5G High Speed",
    carriers: ["Telstra", "Optus"],
    priceVnd: 450000,
    originalPriceVnd: 580000,
    features: ["Sóng Telstra phủ rộng nhất nước Úc", "Tốc độ 5G lên tới 300Mbps", "Dùng cho Sydney, Melbourne, Brisbane"],
    coverageDetails: "Phủ sóng toàn Úc, mạnh nhất ở các bang ven biển.",
    isBestSeller: false,
    rating: 4.82,
    reviewsCount: 430,
  },
  {
    _id: `${DEMO_PREFIX}esim-trung-quoc-10gb`,
    country: "Trung Quốc & Hồng Kông",
    countryCode: "CN",
    flag: "🇨🇳",
    region: "ASIA",
    title: "eSIM Trung Quốc - HK - Macau (Vượt Firewall)",
    dataAmount: "10 GB Tốc Độ Cao",
    dataAmountGb: 10,
    validityDays: 10,
    networkSpeed: "5G/4G Dual",
    carriers: ["China Unicom", "HK3"],
    priceVnd: 380000,
    originalPriceVnd: 490000,
    features: ["Truy cập Facebook, Zalo, Google KHÔNG CẦN VPN", "Roaming Hồng Kông hợp pháp", "Kích hoạt ngay tại Thượng Hải, Bắc Kinh"],
    coverageDetails: "Đại lục, Hồng Kông và Macau, định tuyến ngoài đại lục.",
    isBestSeller: false,
    rating: 4.96,
    reviewsCount: 1890,
  },
  {
    _id: `${DEMO_PREFIX}esim-chau-au-33-nuoc`,
    country: "Châu Âu (33 quốc gia)",
    countryCode: "EU",
    flag: "🇪🇺",
    region: "EUROPE",
    title: "eSIM Châu Âu Roaming 33 Quốc Gia",
    dataAmount: "12 GB 4G/5G",
    dataAmountGb: 12,
    validityDays: 14,
    networkSpeed: "5G/4G Dual",
    carriers: ["Vodafone", "Orange", "Deutsche Telekom"],
    priceVnd: 520000,
    originalPriceVnd: 650000,
    features: ["Tự động chuyển vùng qua Pháp, Đức, Ý, TBN…", "Hỗ trợ Hotspot phát WiFi", "Giữ nguyên SIM chính nhận OTP"],
    coverageDetails: "33 quốc gia châu Âu, tự chuyển mạng khi qua biên giới.",
    isBestSeller: false,
    rating: 4.88,
    reviewsCount: 1560,
  },
  {
    _id: `${DEMO_PREFIX}esim-phap-20gb`,
    country: "Pháp",
    countryCode: "FR",
    flag: "🇫🇷",
    region: "EUROPE",
    title: "eSIM Pháp Orange 5G + Số điện thoại EU",
    dataAmount: "20 GB Data + 30p Gọi Quốc Tế",
    dataAmountGb: 20,
    validityDays: 14,
    networkSpeed: "5G High Speed",
    carriers: ["Orange France"],
    priceVnd: 610000,
    originalPriceVnd: 720000,
    features: ["Có sẵn số điện thoại đầu +33", "Miễn phí nghe gọi nội khối EU", "Phủ sóng Paris, Nice, Lyon"],
    coverageDetails: "Toàn nước Pháp và các nước EU lân cận.",
    isBestSeller: false,
    rating: 4.79,
    reviewsCount: 612,
  },
  {
    _id: `${DEMO_PREFIX}esim-global-130-nuoc`,
    country: "Toàn cầu (130+ quốc gia)",
    countryCode: "GL",
    flag: "🌐",
    region: "GLOBAL",
    title: "eSIM Global Pass 130+ Nước",
    dataAmount: "20 GB Data Toàn Cầu",
    dataAmountGb: 20,
    validityDays: 30,
    networkSpeed: "5G/4G Dual",
    carriers: ["Vodafone", "AT&T", "SoftBank", "Singtel"],
    priceVnd: 1780000,
    originalPriceVnd: 2100000,
    features: ["Phủ sóng 130+ quốc gia & vùng lãnh thổ", "Dành cho doanh nhân & phi công, tiếp viên", "Một mã QR cho cả hành trình"],
    coverageDetails: "Phù hợp lịch trình nhiều chặng, nhiều châu lục.",
    isBestSeller: false,
    rating: 4.91,
    reviewsCount: 2240,
  },
  {
    _id: `${DEMO_PREFIX}esim-dai-loan-8gb`,
    country: "Đài Loan",
    countryCode: "TW",
    flag: "🇹🇼",
    region: "ASIA",
    title: "eSIM Đài Loan Chunghwa 5G",
    dataAmount: "8 GB Tốc Độ Cao",
    dataAmountGb: 8,
    validityDays: 8,
    networkSpeed: "5G",
    carriers: ["Chunghwa Telecom"],
    priceVnd: 265000,
    originalPriceVnd: 320000,
    features: ["Nhà mạng số 1 Đài Loan", "Phủ sóng Đài Bắc, Cao Hùng, Đài Trung", "Chia sẻ hotspot thoải mái"],
    coverageDetails: "Toàn đảo Đài Loan gồm cả vùng núi Alishan.",
    isBestSeller: false,
    rating: 4.85,
    reviewsCount: 934,
  },
  {
    _id: `${DEMO_PREFIX}esim-canada-12gb`,
    country: "Canada",
    countryCode: "CA",
    flag: "🇨🇦",
    region: "AMERICAS",
    title: "eSIM Canada Rogers 12GB",
    dataAmount: "12 GB Tốc Độ Cao",
    dataAmountGb: 12,
    validityDays: 21,
    networkSpeed: "5G",
    carriers: ["Rogers", "Bell"],
    priceVnd: 720000,
    originalPriceVnd: 880000,
    features: ["Dùng chung được cho cả Mỹ", "Phủ sóng Toronto, Vancouver, Montreal", "Hỗ trợ tiếng Việt 24/7"],
    coverageDetails: "Toàn Canada, roaming sang Hoa Kỳ không phụ phí.",
    isBestSeller: false,
    rating: 4.74,
    reviewsCount: 388,
  },
];

const CUSTOMERS = [
  { name: "Ngọc Bằng", email: `ngocbang${DEMO_EMAIL_DOMAIN}`, phone: "0901234567" },
  { name: "Trần Hà", email: `tranha${DEMO_EMAIL_DOMAIN}`, phone: "0912345678" },
  { name: "Lê Phương", email: `lephuong${DEMO_EMAIL_DOMAIN}`, phone: "0923456789" },
  { name: "Vũ Nguyên", email: `vunguyen${DEMO_EMAIL_DOMAIN}`, phone: "0934567890" },
  { name: "Phạm Thảo", email: `phamthao${DEMO_EMAIL_DOMAIN}`, phone: "0945678901" },
];

const DEMO_ADMIN = { name: "Minh Trần (demo)", email: `admin${DEMO_EMAIL_DOMAIN}`, role: "admin" };

/** Kịch bản đơn hàng: trải đủ 3 trạng thái để mọi bộ lọc trên UI đều có dữ liệu. */
const ORDER_PLAN = [
  { customer: 0, plan: 0, status: "paid", createdDaysAgo: 6, esim: { status: "active", usedRatio: 0.32 } },
  { customer: 0, plan: 1, status: "paid", createdDaysAgo: 12, esim: { status: "active", usedRatio: 0.3 } },
  { customer: 0, plan: 2, status: "paid", createdDaysAgo: 64, esim: { status: "expired", usedRatio: 1 } },
  { customer: 0, plan: 3, status: "pending_payment", createdDaysAgo: 0 },
  { customer: 1, plan: 1, status: "paid", createdDaysAgo: 3, esim: { status: "active", usedRatio: 0.55 } },
  { customer: 1, plan: 5, status: "cancelled", createdDaysAgo: 21 },
  { customer: 2, plan: 0, status: "paid", createdDaysAgo: 1, esim: { status: "active", usedRatio: 0.08 } },
  { customer: 2, plan: 4, status: "pending_payment", createdDaysAgo: 0 },
  { customer: 3, plan: 4, status: "paid", createdDaysAgo: 9, esim: { status: "active", usedRatio: 0.61 } },
  { customer: 3, plan: 6, status: "paid", createdDaysAgo: 30, esim: { status: "expired", usedRatio: 0.94 } },
  { customer: 4, plan: 3, status: "paid", createdDaysAgo: 2, esim: { status: "active", usedRatio: 0.2 } },
  { customer: 4, plan: 5, status: "pending_payment", createdDaysAgo: 1 },
];

const iccidFor = (index) => `8931${String(1000000000000 + index * 7778881).slice(0, 13)}`;

async function purge() {
  const demoUsers = await User.find({ email: new RegExp(`${DEMO_EMAIL_DOMAIN.replace(".", "\\.")}$`, "i") }).select("_id");
  const userIds = demoUsers.map((u) => u._id.toString());

  const [esims, orders, plans, users] = await Promise.all([
    PurchasedEsim.deleteMany({ userId: { $in: userIds } }),
    Order.deleteMany({ userId: { $in: userIds } }),
    SimPlan.deleteMany({ _id: new RegExp(`^${DEMO_PREFIX}`) }),
    User.deleteMany({ _id: { $in: userIds } }),
  ]);

  console.log(
    JSON.stringify({
      purged: true,
      users: users.deletedCount,
      simPlans: plans.deletedCount,
      orders: orders.deletedCount,
      purchasedEsims: esims.deletedCount,
    }),
  );
}

async function seed() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const admin = await User.findOneAndUpdate(
    { email: DEMO_ADMIN.email },
    { $set: { name: DEMO_ADMIN.name, passwordHash, role: DEMO_ADMIN.role, status: "active" } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const customers = [];
  for (const person of CUSTOMERS) {
    const user = await User.findOneAndUpdate(
      { email: person.email },
      {
        $set: {
          name: person.name,
          phone: person.phone,
          passwordHash,
          role: "customer",
          status: "active",
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    customers.push(user);
  }

  for (const plan of PLANS) {
    await SimPlan.findByIdAndUpdate(
      plan._id,
      { $set: { ...plan, createdById: admin._id.toString(), createdByName: admin.name } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }

  // Dựng lại từ đầu để chạy nhiều lần không sinh đơn trùng.
  const customerIds = customers.map((c) => c._id.toString());
  await Order.deleteMany({ userId: { $in: customerIds } });
  await PurchasedEsim.deleteMany({ userId: { $in: customerIds } });

  let esimCount = 0;
  for (const [index, row] of ORDER_PLAN.entries()) {
    const user = customers[row.customer];
    const plan = PLANS[row.plan];
    const createdAt = daysAgo(row.createdDaysAgo);

    const order = await Order.create({
      userId: user._id.toString(),
      items: [
        {
          simPlanId: plan._id,
          planTitle: plan.title,
          country: plan.country,
          flag: plan.flag,
          priceVnd: plan.priceVnd,
          quantity: 1,
          validityDays: plan.validityDays,
          dataTotalGb: plan.dataAmountGb,
          carriers: plan.carriers,
        },
      ],
      totalVnd: plan.priceVnd,
      paymentMethod: index % 2 === 0 ? "bank_transfer" : "cod",
      status: row.status,
      paidAt: row.status === "paid" ? createdAt : undefined,
      cancelledAt: row.status === "cancelled" ? daysAgo(Math.max(0, row.createdDaysAgo - 2)) : undefined,
      createdAt,
      updatedAt: createdAt,
    });

    if (!row.esim) continue;

    const activationCode = `K7-${String(9000 + index)}-M4TZ${index}`;
    const smdpAddress = "rsp.airlink.io";
    const qrCodeData = await QRCode.toDataURL(`LPA:1$${smdpAddress}$${activationCode}`, { margin: 1, width: 320 });
    const expired = row.esim.status === "expired";

    await PurchasedEsim.create({
      userId: user._id.toString(),
      orderId: order._id.toString(),
      simPlanId: plan._id,
      planTitle: plan.title,
      country: plan.country,
      flag: plan.flag,
      iccid: iccidFor(index),
      smdpAddress,
      activationCode,
      qrCodeData,
      status: row.esim.status,
      purchaseDate: createdAt,
      activationDate: createdAt,
      expiryDate: expired ? daysAgo(row.createdDaysAgo - plan.validityDays) : daysAhead(plan.validityDays - row.createdDaysAgo),
      dataTotalGb: plan.dataAmountGb,
      dataUsedGb: Number((plan.dataAmountGb * row.esim.usedRatio).toFixed(1)),
      totalDays: plan.validityDays,
      carrier: plan.carriers[0],
    });
    esimCount += 1;
  }

  console.log(
    JSON.stringify(
      {
        seeded: true,
        adminEmail: DEMO_ADMIN.email,
        customerEmails: CUSTOMERS.map((c) => c.email),
        password: DEMO_PASSWORD,
        simPlans: PLANS.length,
        orders: ORDER_PLAN.length,
        purchasedEsims: esimCount,
      },
      null,
      2,
    ),
  );
}

async function main() {
  await connectDb();
  if (process.argv.includes("--purge")) {
    await purge();
  } else {
    await seed();
  }
  process.exit(0);
}

main().catch((error) => {
  console.error("Seed demo thất bại:", error);
  process.exit(1);
});
