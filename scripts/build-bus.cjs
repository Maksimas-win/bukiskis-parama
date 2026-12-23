// Render the first route in each language even when JavaScript is unavailable.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const dir=path.join(__dirname,'../src/bus')
const script=fs.readFileSync(path.join(dir,'timetable.js'),'utf8')
const rows=vm.runInNewContext(script+'\nlangs.map((lang,l)=>[lang,tr[l][0],view(l,0)])')
for(const [lang,title,body] of rows){
 const name=lang==='ru'?'index':lang
 fs.writeFileSync(path.join(dir,name+'.html'),`<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Bukiškis</title>
<link rel="stylesheet" href="page.css">
<script defer src="timetable.js"></script></head>
<body>${body}</body></html>
`)
}
