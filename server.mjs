// Дополнительный локальный обработчик. Публиковать только за HTTPS reverse proxy.
import http from 'node:http';
const { SITE_ORIGIN, BOOKING_WEBHOOK, WEBHOOK_TOKEN, PORT='8787' }=process.env;
if(!SITE_ORIGIN?.startsWith('https://')||!BOOKING_WEBHOOK?.startsWith('https://')||!WEBHOOK_TOKEN)
 throw Error('Заполните SITE_ORIGIN, BOOKING_WEBHOOK и WEBHOOK_TOKEN');
const hits=new Map();
setInterval(()=>{for(const [ip,row] of hits)if(row.until<Date.now())hits.delete(ip)},60000).unref();
const limits={name:60,phone:12,car:90,service:120,promo:120,comment:600};
http.createServer(async(req,res)=>{
 const end=(code)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({ok:code===200}))};
 if(req.method!=='POST'||req.url!=='/api/booking')return end(404);
 if(req.headers.origin!==SITE_ORIGIN||req.headers['content-type']?.split(';')[0]!=='application/json')return end(403);
 const ip=req.headers['x-real-ip']||req.socket.remoteAddress;
 const now=Date.now();
 if(!hits.has(ip)||hits.get(ip).until<=now)hits.set(ip,{count:0,until:now+60000});
 if(++hits.get(ip).count>4)return end(429);
 let data;
 try{
  const chunks=[];let size=0;
  for await(const part of req){size+=part.length;if(size>8192)return end(413);chunks.push(part)}
  data=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if(data?.consent!==true||data.website!==''||Object.entries(limits).some(([k,max])=>typeof data[k]!=='string'||data[k].length>max))return end(400);
  if(!/\p{L}/u.test(data.name)||!/^\+7[3489]\d{9}$/.test(data.phone)||!data.service.trim())return end(400);
 }catch{return end(400)}
 const payload=Object.fromEntries(Object.keys(limits).map(k=>[k,data[k].trim()]));
 try{
  const response=await fetch(BOOKING_WEBHOOK,{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+WEBHOOK_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({...payload,consent:true}),signal:AbortSignal.timeout(8000)});
  return end(response.ok&&(await response.json()).ok===true?200:502);
 }catch{return end(502)}
}).listen(Number(PORT),'127.0.0.1');
