const fs=require('node:fs')
try{
 const result=require('./babel.cjs').transform(fs.readFileSync('App.jsx','utf8'),{presets:['react']})
 fs.writeFileSync('app.js',result.code)
}catch(e){console.error(e.message.slice(0,350));process.exitCode=1}
