// Cloudflare Pages Function: chuyển tiếp yêu cầu từ app tới Google Apps Script
export async function onRequestPost(context) {
  const json = (code, obj) => new Response(JSON.stringify(obj), {status: code, headers: {"Content-Type": "application/json"}});
  let b;
  try { b = await context.request.json(); } catch (e) { return json(400, {ok: false, message: "Dữ liệu không hợp lệ"}); }
  if (!b || !b.url || !/^https:\/\/script\.google\.com\//.test(b.url)) return json(400, {ok: false, message: "Địa chỉ Apps Script không hợp lệ"});
  try {
    const r = await fetch(b.url, {
      method: "POST",
      headers: {"Content-Type": "text/plain;charset=utf-8"},
      body: JSON.stringify(b.payload || {}),
      redirect: "follow"
    });
    const txt = await r.text();
    try { JSON.parse(txt); return new Response(txt, {status: 200, headers: {"Content-Type": "application/json"}}); }
    catch (e) { return json(502, {ok: false, message: "Apps Script trả về không phải JSON: " + txt.slice(0, 150)}); }
  } catch (e) {
    return json(502, {ok: false, message: "Máy chủ không gọi được Apps Script: " + String(e.message || e)});
  }
}
