// Cloudflare Pages Function: đọc/ghi dữ liệu app trong D1 (binding tên DB)
const json = (code, obj) => new Response(JSON.stringify(obj), {status: code, headers: {"Content-Type": "application/json"}});
async function init(db){
  await db.prepare("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, t INTEGER NOT NULL)").run();
}
function allowed(request){ return request.headers.get("X-Massda") === "1"; }
export async function onRequestGet(context) {
  if (!allowed(context.request)) return json(403, {ok: false, message: "Không được phép"});
  if (!context.env.DB) return json(500, {ok: false, message: "Chưa gắn cơ sở dữ liệu D1 (binding DB)"});
  await init(context.env.DB);
  const {results} = await context.env.DB.prepare("SELECT k, v, t FROM kv").all();
  return json(200, {ok: true, rows: results || []});
}
export async function onRequestPost(context) {
  if (!allowed(context.request)) return json(403, {ok: false, message: "Không được phép"});
  if (!context.env.DB) return json(500, {ok: false, message: "Chưa gắn cơ sở dữ liệu D1 (binding DB)"});
  let b; try { b = await context.request.json(); } catch (e) { return json(400, {ok: false, message: "Dữ liệu không hợp lệ"}); }
  if (!b || typeof b.k !== "string" || typeof b.v !== "string" || !b.k) return json(400, {ok: false, message: "Thiếu khoá hoặc giá trị"});
  await init(context.env.DB);
  await context.env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, t) VALUES (?, ?, ?)").bind(b.k, b.v, Date.now()).run();
  return json(200, {ok: true});
}
