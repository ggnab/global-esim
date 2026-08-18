// SINH TỰ ĐỘNG từ backend/src/scripts/seed-demo.js — đừng sửa tay.
//
// Dùng cho bản demo tĩnh trên Vercel (NEXT_PUBLIC_DEMO_MODE=1): frontend
// chạy một mình, không có backend và không có database.
//
// Xoá bản demo: xoá cả thư mục src/mocks/, gỡ khối "DEMO_MODE" trong
// apis/client.ts và bỏ biến NEXT_PUBLIC_DEMO_MODE. Không còn vết nào khác.
import type { SimPlan } from "@/types/sim-plan";

export const DEMO_PLANS: SimPlan[] = [
  {
    "id": "demo-esim-nhat-ban-10gb",
    "country": "Nhật Bản",
    "countryCode": "JP",
    "flag": "🇯🇵",
    "region": "ASIA",
    "title": "Japan 10GB · 15 ngày",
    "dataAmount": "10 GB",
    "dataAmountGb": 10,
    "validityDays": 15,
    "networkSpeed": "5G",
    "carriers": [
      "NTT Docomo",
      "SoftBank"
    ],
    "priceVnd": 390000,
    "originalPriceVnd": 445000,
    "features": [
      "Kích hoạt tức thì qua QR",
      "Chia sẻ hotspot",
      "Không cần đăng ký thông tin"
    ],
    "coverageDetails": "Phủ sóng toàn Nhật Bản, tự động chọn nhà mạng khoẻ nhất.",
    "isBestSeller": true,
    "rating": 4.9,
    "reviewsCount": 3284,
    "createdById": "demo-admin",
    "createdByName": "AirLink Demo",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "demo-esim-han-quoc-5gb",
    "country": "Hàn Quốc",
    "countryCode": "KR",
    "flag": "🇰🇷",
    "region": "ASIA",
    "title": "Korea 5GB · 10 ngày",
    "dataAmount": "5 GB",
    "dataAmountGb": 5,
    "validityDays": 10,
    "networkSpeed": "5G",
    "carriers": [
      "SK Telecom"
    ],
    "priceVnd": 229000,
    "originalPriceVnd": 245000,
    "features": [
      "Kích hoạt tức thì qua QR",
      "Chia sẻ hotspot",
      "Gia hạn ngay trong tài khoản"
    ],
    "coverageDetails": "Seoul, Busan, Jeju và toàn bộ tuyến KTX.",
    "isBestSeller": false,
    "rating": 4.8,
    "reviewsCount": 1902,
    "createdById": "demo-admin",
    "createdByName": "AirLink Demo",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "demo-esim-thai-lan-8gb",
    "country": "Thái Lan",
    "countryCode": "TH",
    "flag": "🇹🇭",
    "region": "ASIA",
    "title": "Thailand 8GB · 15 ngày",
    "dataAmount": "8 GB",
    "dataAmountGb": 8,
    "validityDays": 15,
    "networkSpeed": "4G/5G",
    "carriers": [
      "AIS"
    ],
    "priceVnd": 340000,
    "originalPriceVnd": 340000,
    "features": [
      "Kích hoạt tức thì qua QR",
      "Chia sẻ hotspot",
      "Hỗ trợ tiếng Việt 24/7"
    ],
    "coverageDetails": "Bangkok, Chiang Mai, Phuket, Pattaya.",
    "isBestSeller": false,
    "rating": 4.7,
    "reviewsCount": 1143,
    "createdById": "demo-admin",
    "createdByName": "AirLink Demo",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "demo-esim-singapore-3gb",
    "country": "Singapore",
    "countryCode": "SG",
    "flag": "🇸🇬",
    "region": "ASIA",
    "title": "Singapore 3GB · 7 ngày",
    "dataAmount": "3 GB",
    "dataAmountGb": 3,
    "validityDays": 7,
    "networkSpeed": "5G",
    "carriers": [
      "Singtel"
    ],
    "priceVnd": 180000,
    "originalPriceVnd": 195000,
    "features": [
      "Kích hoạt tức thì qua QR",
      "Chia sẻ hotspot"
    ],
    "coverageDetails": "Phủ sóng toàn đảo, gồm sân bay Changi.",
    "isBestSeller": false,
    "rating": 4.8,
    "reviewsCount": 764,
    "createdById": "demo-admin",
    "createdByName": "AirLink Demo",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "demo-esim-chau-au-20gb",
    "country": "Châu Âu (39 nước)",
    "countryCode": "EU",
    "flag": "🇪🇺",
    "region": "EUROPE",
    "title": "Europe 20GB · 30 ngày",
    "dataAmount": "20 GB",
    "dataAmountGb": 20,
    "validityDays": 30,
    "networkSpeed": "4G/5G",
    "carriers": [
      "Vodafone",
      "Orange"
    ],
    "priceVnd": 1190000,
    "originalPriceVnd": 1290000,
    "features": [
      "Dùng chung cho 39 quốc gia",
      "Chia sẻ hotspot",
      "Tự động chuyển mạng khi qua biên giới"
    ],
    "coverageDetails": "Toàn bộ khối Schengen + Anh, Thuỵ Sĩ, Na Uy.",
    "isBestSeller": true,
    "rating": 4.9,
    "reviewsCount": 2571,
    "createdById": "demo-admin",
    "createdByName": "AirLink Demo",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "demo-esim-hoa-ky-unlimited",
    "country": "Hoa Kỳ",
    "countryCode": "US",
    "flag": "🇺🇸",
    "region": "AMERICAS",
    "title": "USA Unlimited · 30 ngày",
    "dataAmount": "Không giới hạn",
    "dataAmountGb": 50,
    "validityDays": 30,
    "networkSpeed": "5G",
    "carriers": [
      "T-Mobile"
    ],
    "priceVnd": 1450000,
    "originalPriceVnd": 1590000,
    "features": [
      "Data không giới hạn 30 ngày",
      "Gọi thoại 100 phút",
      "Hotspot 10GB"
    ],
    "coverageDetails": "48 bang lục địa, Alaska và Hawaii.",
    "isBestSeller": false,
    "rating": 4.6,
    "reviewsCount": 588,
    "createdById": "demo-admin",
    "createdByName": "AirLink Demo",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "demo-esim-toan-cau-10gb",
    "country": "Toàn cầu (120 nước)",
    "countryCode": "GL",
    "flag": "🌐",
    "region": "GLOBAL",
    "title": "Global 10GB · 30 ngày",
    "dataAmount": "10 GB",
    "dataAmountGb": 10,
    "validityDays": 30,
    "networkSpeed": "4G",
    "carriers": [
      "Đa nhà mạng"
    ],
    "priceVnd": 1690000,
    "originalPriceVnd": 1690000,
    "features": [
      "Dùng được ở 120 quốc gia",
      "Một mã QR cho cả hành trình",
      "Chia sẻ hotspot"
    ],
    "coverageDetails": "Phù hợp chuyến đi nhiều chặng, nhiều châu lục.",
    "isBestSeller": false,
    "rating": 4.5,
    "reviewsCount": 341,
    "createdById": "demo-admin",
    "createdByName": "AirLink Demo",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "demo-esim-uc-15gb",
    "country": "Úc (Australia)",
    "countryCode": "AU",
    "flag": "🇦🇺",
    "region": "GLOBAL",
    "title": "eSIM Úc Telstra 5G High Speed",
    "dataAmount": "15 GB Tốc Độ Cao",
    "dataAmountGb": 15,
    "validityDays": 15,
    "networkSpeed": "5G High Speed",
    "carriers": [
      "Telstra",
      "Optus"
    ],
    "priceVnd": 450000,
    "originalPriceVnd": 580000,
    "features": [
      "Sóng Telstra phủ rộng nhất nước Úc",
      "Tốc độ 5G lên tới 300Mbps",
      "Dùng cho Sydney, Melbourne, Brisbane"
    ],
    "coverageDetails": "Phủ sóng toàn Úc, mạnh nhất ở các bang ven biển.",
    "isBestSeller": false,
    "rating": 4.82,
    "reviewsCount": 430,
    "createdById": "demo-admin",
    "createdByName": "AirLink Demo",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "demo-esim-trung-quoc-10gb",
    "country": "Trung Quốc & Hồng Kông",
    "countryCode": "CN",
    "flag": "🇨🇳",
    "region": "ASIA",
    "title": "eSIM Trung Quốc - HK - Macau (Vượt Firewall)",
    "dataAmount": "10 GB Tốc Độ Cao",
    "dataAmountGb": 10,
    "validityDays": 10,
    "networkSpeed": "5G/4G Dual",
    "carriers": [
      "China Unicom",
      "HK3"
    ],
    "priceVnd": 380000,
    "originalPriceVnd": 490000,
    "features": [
      "Truy cập Facebook, Zalo, Google KHÔNG CẦN VPN",
      "Roaming Hồng Kông hợp pháp",
      "Kích hoạt ngay tại Thượng Hải, Bắc Kinh"
    ],
    "coverageDetails": "Đại lục, Hồng Kông và Macau, định tuyến ngoài đại lục.",
    "isBestSeller": false,
    "rating": 4.96,
    "reviewsCount": 1890,
    "createdById": "demo-admin",
    "createdByName": "AirLink Demo",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "demo-esim-chau-au-33-nuoc",
    "country": "Châu Âu (33 quốc gia)",
    "countryCode": "EU",
    "flag": "🇪🇺",
    "region": "EUROPE",
    "title": "eSIM Châu Âu Roaming 33 Quốc Gia",
    "dataAmount": "12 GB 4G/5G",
    "dataAmountGb": 12,
    "validityDays": 14,
    "networkSpeed": "5G/4G Dual",
    "carriers": [
      "Vodafone",
      "Orange",
      "Deutsche Telekom"
    ],
    "priceVnd": 520000,
    "originalPriceVnd": 650000,
    "features": [
      "Tự động chuyển vùng qua Pháp, Đức, Ý, TBN…",
      "Hỗ trợ Hotspot phát WiFi",
      "Giữ nguyên SIM chính nhận OTP"
    ],
    "coverageDetails": "33 quốc gia châu Âu, tự chuyển mạng khi qua biên giới.",
    "isBestSeller": false,
    "rating": 4.88,
    "reviewsCount": 1560,
    "createdById": "demo-admin",
    "createdByName": "AirLink Demo",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "demo-esim-phap-20gb",
    "country": "Pháp",
    "countryCode": "FR",
    "flag": "🇫🇷",
    "region": "EUROPE",
    "title": "eSIM Pháp Orange 5G + Số điện thoại EU",
    "dataAmount": "20 GB Data + 30p Gọi Quốc Tế",
    "dataAmountGb": 20,
    "validityDays": 14,
    "networkSpeed": "5G High Speed",
    "carriers": [
      "Orange France"
    ],
    "priceVnd": 610000,
    "originalPriceVnd": 720000,
    "features": [
      "Có sẵn số điện thoại đầu +33",
      "Miễn phí nghe gọi nội khối EU",
      "Phủ sóng Paris, Nice, Lyon"
    ],
    "coverageDetails": "Toàn nước Pháp và các nước EU lân cận.",
    "isBestSeller": false,
    "rating": 4.79,
    "reviewsCount": 612,
    "createdById": "demo-admin",
    "createdByName": "AirLink Demo",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "demo-esim-global-130-nuoc",
    "country": "Toàn cầu (130+ quốc gia)",
    "countryCode": "GL",
    "flag": "🌐",
    "region": "GLOBAL",
    "title": "eSIM Global Pass 130+ Nước",
    "dataAmount": "20 GB Data Toàn Cầu",
    "dataAmountGb": 20,
    "validityDays": 30,
    "networkSpeed": "5G/4G Dual",
    "carriers": [
      "Vodafone",
      "AT&T",
      "SoftBank",
      "Singtel"
    ],
    "priceVnd": 1780000,
    "originalPriceVnd": 2100000,
    "features": [
      "Phủ sóng 130+ quốc gia & vùng lãnh thổ",
      "Dành cho doanh nhân & phi công, tiếp viên",
      "Một mã QR cho cả hành trình"
    ],
    "coverageDetails": "Phù hợp lịch trình nhiều chặng, nhiều châu lục.",
    "isBestSeller": false,
    "rating": 4.91,
    "reviewsCount": 2240,
    "createdById": "demo-admin",
    "createdByName": "AirLink Demo",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "demo-esim-dai-loan-8gb",
    "country": "Đài Loan",
    "countryCode": "TW",
    "flag": "🇹🇼",
    "region": "ASIA",
    "title": "eSIM Đài Loan Chunghwa 5G",
    "dataAmount": "8 GB Tốc Độ Cao",
    "dataAmountGb": 8,
    "validityDays": 8,
    "networkSpeed": "5G",
    "carriers": [
      "Chunghwa Telecom"
    ],
    "priceVnd": 265000,
    "originalPriceVnd": 320000,
    "features": [
      "Nhà mạng số 1 Đài Loan",
      "Phủ sóng Đài Bắc, Cao Hùng, Đài Trung",
      "Chia sẻ hotspot thoải mái"
    ],
    "coverageDetails": "Toàn đảo Đài Loan gồm cả vùng núi Alishan.",
    "isBestSeller": false,
    "rating": 4.85,
    "reviewsCount": 934,
    "createdById": "demo-admin",
    "createdByName": "AirLink Demo",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "demo-esim-canada-12gb",
    "country": "Canada",
    "countryCode": "CA",
    "flag": "🇨🇦",
    "region": "AMERICAS",
    "title": "eSIM Canada Rogers 12GB",
    "dataAmount": "12 GB Tốc Độ Cao",
    "dataAmountGb": 12,
    "validityDays": 21,
    "networkSpeed": "5G",
    "carriers": [
      "Rogers",
      "Bell"
    ],
    "priceVnd": 720000,
    "originalPriceVnd": 880000,
    "features": [
      "Dùng chung được cho cả Mỹ",
      "Phủ sóng Toronto, Vancouver, Montreal",
      "Hỗ trợ tiếng Việt 24/7"
    ],
    "coverageDetails": "Toàn Canada, roaming sang Hoa Kỳ không phụ phí.",
    "isBestSeller": false,
    "rating": 4.74,
    "reviewsCount": 388,
    "createdById": "demo-admin",
    "createdByName": "AirLink Demo",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  }
];
