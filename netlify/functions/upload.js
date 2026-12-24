// Chuyển tiếp yêu cầu từ app tới Google Apps Script (máy chủ tới máy chủ, không bị trình duyệt chặn CORS)
exports.handler = async (event) => {
  const json = (code, obj) => ({statusCode: code, headers: {"Content-Type": "application/json"}, body: JSON.stringify(obj)});
  if (event.httpMethod !== "POST") return json(405, {ok: false, message: "Chỉ nhận POST"});
  let b;
  try { b = JSON.parse(event.body || "{}"); } catch (e) { return json(400, {ok: false, message: "Dữ liệu không hợp lệ"}); }
  if (!b.url || !/^https:\/\/script\.google\.com\//.test(b.url)) return json(400, {ok: false, message: "Địa chỉ Apps Script không hợp lệ"});
  try {
    const r = await fetch(b.url, {
      method: "POST",
      headers: {"Content-Type": "text/plain;charset=utf-8"},
      body: JSON.stringify(b.payload || {}),
      redirect: "follow"
    });
    const txt = await r.text();
    try { JSON.parse(txt); return {statusCode: 200, headers: {"Content-Type": "application/json"}, body: txt}; }
    catch (e) { return json(502, {ok: false, message: "Apps Script trả về không phải JSON: " + txt.slice(0, 150)}); }
  } catch (e) {
    return json(502, {ok: false, message: "Máy chủ không gọi được Apps Script: " + String(e.message || e)});
  }
};
