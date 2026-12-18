import {deliver} from './mail.mjs'
import {createServer} from 'node:http'
import {readFile,appendFile} from 'node:fs/promises'
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css',webp:'image/webp'}
export async function handle(req,res,save=entry=>appendFile(new URL('./enquiries.jsonl',import.meta.url),JSON.stringify(entry)+'\n')){
 const path=req.url.split('?')[0]
 const fail=status=>{res.writeHead(status);res.end()}
 try{
  if(req.method==='POST'&&['/api/footwear','/api/metals'].includes(path)){
   if(req.headers['sec-fetch-site']==='cross-site')return fail(403)
   let body=''
   req.setEncoding('utf8')
   for await(const chunk of req){body+=chunk;if(body.length>65536)return fail(413)}
   const data=Object.fromEntries(new URLSearchParams(body))
   if(data.website||!data.name?.trim()||!data.message?.trim()||!/^\S+@\S+\.\S+$/.test(data.email)||path.endsWith('footwear')&&!data.country?.trim())return fail(400)
   await save({received:new Date(),division:path.slice(5),data})
   const status=data.channel==='email'?await deliver(path.slice(5),data):{}
   res.writeHead(201,{'Content-Type':'application/json'})
   return res.end(JSON.stringify({saved:true,...status}))
  }
  const file=path==='/'?'index.html':path.slice(1)
  if(req.method!=='GET'||! /^(index\.html|styles\.css|react(-dom)?\.js|app\.js|images\/shoe-\d+\.webp)$/.test(file))return fail(404)
  const content=await readFile(new URL(file,import.meta.url))
  res.writeHead(200,{'Content-Type':types[file.split('.').pop()]})
  res.end(content)
 }catch{fail(500)}
}
if(import.meta.main){
 const server=createServer(handle)
 server.on('error',err=>{
  if(err.code!=='EADDRINUSE')throw err
  console.log('Port 8770 is already in use. Check http://127.0.0.1:8770 before starting another copy.')
  process.exitCode=1
 })
 server.listen(8770,'127.0.0.1',()=>console.log('Open http://127.0.0.1:8770 | Press Ctrl+C to stop.'))
}

