export const font = "'Sarabun','Noto Sans Thai',sans-serif";

export const C = {
  bg: "linear-gradient(135deg, #4a4e8a 0%, #3d4070 50%, #353761 100%)",
bgAlt: "linear-gradient(135deg, #6b72b5 0%, #4a4e8a 60%, #6f7088 100%)",
  card: "rgba(255,255,255,0.08)",
  cardBorder: "rgba(255,255,255,0.15)",
  accent: "#6d6fff",
  accentDark: "#5558e0",
  white: "#fff",
  muted: "rgba(255,255,255,0.55)",
  inputBg: "rgba(255,255,255,0.1)",
};

export const S = {
  page: {
    minHeight: "calc(100vh - 72px)",
    background: C.bg,
    padding: "40px 60px",
    fontFamily: font,
    color: "#fff",
  },
  card: {
    background: C.card,
    border: `1px solid ${C.cardBorder}`,
    borderRadius: 14,
    padding: 20,
  },
  input: {
    background: C.inputBg,
    border: `1px solid ${C.cardBorder}`,
    borderRadius: 10,
    color: "#fff",
    padding: "10px 14px",
    fontSize: 14,
    fontFamily: font,
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  },
  primaryBtn: {
    background: C.accent,
    border: "none",
    borderRadius: 10,
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
    padding: "12px 24px",
    fontSize: 14,
    fontFamily: font,
  },
  outlineBtn: {
    background: "transparent",
    border: `1px solid ${C.cardBorder}`,
    borderRadius: 10,
    color: "#fff",
    fontWeight: 500,
    cursor: "pointer",
    padding: "12px 20px",
    fontSize: 14,
    fontFamily: font,
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
};

export const BANKS = [
  {
    id: "kasikorn",
    short: "KBANK",
    name: "ธนาคารกสิกรไทย",
    color: "#00A950",
    accountName: "นายมาร์ค ลี",
    accountNo: "012-3-45678-9",
    iconUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQOGRnj4YOhy7rScma_PVH7lp0G2b92Lvy4XA&s"
  },
  {
    id: "scb",
    short: "SCB",
    name: "ธนาคารไทยพาณิชย์",
    color: "#4E2A84",
    accountName: "นายมาร์ค ลี",
    accountNo: "987-6-54321-0",
    iconUrl: "https://i.pinimg.com/736x/02/31/87/023187a2f2dc47bbdc809b43c7667b3a.jpg"
  },
  {
    id: "bbl",
    short: "BBL",
    name: "ธนาคารกรุงเทพ",
    color: "#1E4598",
    accountName: "นายมาร์ค ลี",
    accountNo: "111-2-33344-5",
    iconUrl: "https://f.ptcdn.info/801/022/000/1409170288-b60f8c1e0e-o.png"
  },
  {
    id: "ktb",
    short: "KTB",
    name: "ธนาคารกรุงไทย",
    color: "#00AEEF",
    accountName: "นายมาร์ค ลี",
    accountNo: "222-3-44455-6",
    iconUrl: "https://i.pinimg.com/564x/b0/00/4d/b0004d7dd5cdad9d628e681c703b2b8f.jpg"
  },
  {
    id: "promptpay",
    short: "PromptPay",
    name: "พร้อมเพย์",
    color: "#113566",
    accountName: "นายมาร์ค ลี",
    accountNo: "081-271-2712",
    iconUrl: "https://www.bot.or.th/content/dam/bot/icons/icon-thaiqr.png"
  }
];