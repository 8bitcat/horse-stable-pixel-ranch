const fs=require('fs'),path=require('path'),http=require('http');const {chromium}=require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT=path.resolve('spel');const T0=Date.now(),t=(m)=>console.log(m,Date.now()-T0);
const TYP={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const srv=http.createServer((q,s)=>{const f=path.join(ROT,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':TYP[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)}).listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch({channel:'msedge'});t('launch');const p=await b.newPage({viewport:{width:1400,height:900}});t('page');
 await p.goto(`http://127.0.0.1:${srv.address().port}/ark.html`);t('goto');await p.waitForFunction(()=>window.__klar);t('klar');
 await p.locator('section').nth(0).screenshot({path:'tools/out/x.png'});t('shot');await b.close();t('close');srv.close();});
