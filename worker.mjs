function json(data, status = 200) {
  return Response.json(data, { status, headers: {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'} });
}
const digest = async value => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
async function save(request, db) {
  if (request.method !== 'POST') return json({error:'请使用 POST'},405);
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return json({error:'需要 JSON'},415);
  if (Number(request.headers.get('Content-Length')) > 2048) return json({error:'内容过长'},413);
  let data;
  try {
    const body=await request.text();
    if(body.length>2048) return json({error:'内容过长'},413);
    data=JSON.parse(body);
  } catch {return json({error:'格式错误'},400)}
  const guest=typeof data?.guest==='string'?data.guest.trim():'';
  if (!guest || guest.length>40 || /[\u0000-\u001f\u007f]/.test(guest) ||
      !['bride','groom','both'].includes(data.side) || !Number.isInteger(data.count) ||
      data.count<1 || data.count>99 || typeof data.token!=='string' || !/^[a-f0-9]{48}$/.test(data.token)) {
    return json({error:'请检查姓名、宴席和人数'},400);
  }
  const key=Array.from(await digest(data.token), byte=>byte.toString(16).padStart(2,'0')).join('');
  await db.prepare(`INSERT INTO receipts(guest_key,guest,side,count) VALUES (?,?,?,?)
    ON CONFLICT(guest_key) DO UPDATE SET guest=excluded.guest,side=excluded.side,count=excluded.count,
    updated=strftime('%Y-%m-%dT%H:%M:%fZ','now')`).bind(key,guest,data.side,data.count).run();
  return json({saved:true});
}
const application = {
  async fetch(request, env) {
    const url=new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS ? env.ASSETS.fetch(request) : json({error:'找不到此接口'},404);
    try {
      if (url.pathname==='/api/rsvp') return await save(request, env.DB);
      if (url.pathname==='/api/admin/receipts' && request.method==='GET') {
        const supplied=request.headers.get('Authorization')||'';
        if (!env.ADMIN_KEY || !supplied.startsWith('Bearer ') || supplied.length>260) return json({error:'请输入管理口令'},401);
        const [actual,expected]=await Promise.all([digest(supplied.slice(7)),digest(env.ADMIN_KEY)]);
        if (!crypto.subtle.timingSafeEqual(actual,expected)) return json({error:'管理口令不正确'},401);
        const {results}=await env.DB.prepare('SELECT guest,side,count,updated FROM receipts ORDER BY updated DESC,guest ASC').all();
        return json({rows:results});
      }
      return json({error:'找不到此接口'},404);
    } catch {
      return json({error:'暂时无法访问回执，请稍后重试'},503);
    }
  }
};

// GitHub Pages 与回执服务分域部署，只允许指定网页来源调用。
export default {
  async fetch(request, env) {
    const origin=request.headers.get('Origin');
    const allowed=(env.ALLOWED_ORIGINS||'').split(',').filter(Boolean);
    if(origin && allowed.length && !allowed.includes(origin)){
      return json({error:'来源不可用'},403);
    }
    let response;
    if(request.method==='OPTIONS'){
      response=new Response(null,{status:204});
    }else{
      response=await application.fetch(request,env);
    }
    const headers=new Headers(response.headers);
    if(origin && allowed.includes(origin)){
      headers.set('Access-Control-Allow-Origin',origin);
      headers.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');
      headers.set('Access-Control-Allow-Headers','Content-Type, Authorization');
      headers.set('Access-Control-Max-Age','600');
      headers.append('Vary','Origin');
    }
    return new Response(response.body,{status:response.status,headers});
  }
};
