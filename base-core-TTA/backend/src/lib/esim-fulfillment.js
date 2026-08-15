const crypto = require("crypto");
const QRCode = require("qrcode");

// Simulated eSIM provisioning — there is no real carrier connection behind
// this. ICCID/SM-DP+/activation code follow the real LPA QR format shape so
// the UI and QR payload look authentic, but scanning it will not activate a
// real eSIM. Swap this module for a real carrier API integration later.
const SMDP_ADDRESS = "smdp.airlink-esim.example";

const randomDigits = (length) =>
  Array.from({ length }, () => crypto.randomInt(0, 10)).join("");

async function issueEsim({ userId, orderId, item }) {
  const iccid = `89${randomDigits(17)}`;
  const activationCode = crypto.randomBytes(8).toString("hex").toUpperCase();
  const lpaString = `LPA:1$${SMDP_ADDRESS}$${activationCode}`;
  const qrCodeData = await QRCode.toDataURL(lpaString, { margin: 1, width: 320 });

  const validityDays = item.validityDays || 7;
  const expiryDate = new Date(Date.now() + validityDays * 24 * 60 * 60 * 1000);

  return {
    userId,
    orderId,
    simPlanId: item.simPlanId,
    planTitle: item.planTitle,
    country: item.country,
    flag: item.flag,
    iccid,
    smdpAddress: SMDP_ADDRESS,
    activationCode: lpaString,
    qrCodeData,
    status: "pending",
    expiryDate,
    dataTotalGb: item.dataTotalGb || 0,
    totalDays: validityDays,
    carrier: (item.carriers && item.carriers[0]) || undefined,
  };
}

module.exports = { issueEsim };
