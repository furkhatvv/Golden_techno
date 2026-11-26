exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { ism, telefon, mahsulot, izoh } = JSON.parse(event.body || "{}");

    if (!ism || !telefon || !mahsulot) {
      return { statusCode: 400, body: JSON.stringify({ error: "Ma'lumot yetarli emas" }) };
    }

    const text =
      `🛒 Yangi zakaz!\n\n` +
      `👤 Ism: ${ism}\n` +
      `📞 Telefon: ${telefon}\n` +
      `📦 Mahsulot: ${mahsulot}\n` +
      `📝 Izoh: ${izoh || "yo'q"}`;

    const res = await fetch(
      `https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: process.env.CHAT_ID, text }),
      }
    );

    const data = await res.json();
    return { statusCode: res.ok ? 200 : 500, body: JSON.stringify(data) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};