import {loadEnvFile} from 'node:process'
import {fileURLToPath} from 'node:url'
try{loadEnvFile(fileURLToPath(new URL('./.env',import.meta.url)))}catch(error){if(error.code!=='ENOENT')throw error}
let sent=[]
export async function deliver(division,data,env=process.env,request=fetch){
 if(!env.RESEND_API_KEY||!env.MAIL_FROM)return {}
 const metals=division==='metals'
 const now=Date.now()
 sent=sent.filter(t=>now-t<3600000)
 if(sent.length>=30)return {mailError:true}
 sent.push(now)
 const labels={name:'Name',company:'Company',country:'Country',email:'Email',phone:'Phone',enquiry_type:'Enquiry',product:'Product',material:'Material',message:'Message'}
 const text=Object.entries(labels).filter(([k])=>data[k]).map(([k,label])=>label+': '+data[k]).join('\n')
 try{
  const response=await request('https://api.resend.com/emails',{
   method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
   body:JSON.stringify({from:env.MAIL_FROM,to:[metals?'Prateek@shemrockglobal.com':'prateek.shemrockglobal@gmail.com'],reply_to:data.email,subject:metals?'Metal import enquiry':'Safety footwear enquiry',text}),
   signal:AbortSignal.timeout(10000)
  })
  if(response.ok&&(await response.json()).id)return {mailed:true}
 }catch{}
 return {mailError:true}
}
