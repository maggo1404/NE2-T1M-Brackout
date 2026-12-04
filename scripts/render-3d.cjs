// 3D render of the exported board GLB (three.js in headless Chromium).
// usage: node scripts/render-3d.cjs board.glb out.png usb|front|bottom
const { chromium } = require("playwright"); const fs = require("fs"); const path = require("path")
const [glb, out, view] = process.argv.slice(2)
const html = `<html><body style="margin:0;background:#fff"><script type="importmap">{"imports":{"three":"http://x/three/build/three.module.js","three/addons/":"http://x/three/examples/jsm/"}}</script>
<script type="module">
import * as THREE from "three"; import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js"; import {RoomEnvironment} from "three/addons/environments/RoomEnvironment.js"
const W=1600,H=1200; const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); r.setSize(W,H); r.setClearColor(0xffffff); r.toneMapping=THREE.ACESFilmicToneMapping; document.body.appendChild(r.domElement)
const sc=new THREE.Scene(); const pm=new THREE.PMREMGenerator(r); sc.environment=pm.fromScene(new RoomEnvironment(),0.04).texture
const dl=new THREE.DirectionalLight(0xffffff,1.5); dl.position.set(-40,80,60); sc.add(dl)
new GLTFLoader().load("http://x/board.glb",g=>{ const o=g.scene; sc.add(o)
 const b=new THREE.Box3().setFromObject(o), c=b.getCenter(new THREE.Vector3()), s=b.getSize(new THREE.Vector3()).length()
 const cam=new THREE.PerspectiveCamera(30,W/H,0.1,1000); const v="${view}"
 // export frame: y_out = PCB z (up). PCB +Y (RJ45 front) = z_out
 const d = {usb:new THREE.Vector3(-0.45,1.0,-0.75), front:new THREE.Vector3(0.55,0.9,0.85), bottom:new THREE.Vector3(-0.5,-0.9,-0.8)}[v]
 cam.position.copy(c).add(d.normalize().multiplyScalar(s*1.9)); cam.up.set(0,1,0); cam.lookAt(c)
 r.render(sc,cam)
 // bounding box of non-white pixels -> crop
 const c2=document.createElement("canvas"); c2.width=W; c2.height=H; const x2=c2.getContext("2d"); x2.drawImage(r.domElement,0,0)
 const px=x2.getImageData(0,0,W,H).data; let x0=W,y0=H,x1=0,y1=0
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4; if(px[i]<250||px[i+1]<250||px[i+2]<250){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
 const m=20; window.clip={x:Math.max(0,x0-m),y:Math.max(0,y0-m),width:Math.min(W,x1+m)-Math.max(0,x0-m),height:Math.min(H,y1+m)-Math.max(0,y0-m)}
 window.done=true },undefined,e=>{window.err=String(e)})
</script></body></html>`
;(async()=>{ const br=await chromium.launch({args:["--use-gl=swiftshader","--enable-unsafe-swiftshader"]}); const p=await br.newPage({viewport:{width:1600,height:1200}})
 p.on("console",m=>console.log("console:",m.text()))
 await p.route("http://x/**",async rt=>{ const u=new URL(rt.request().url()); let f=u.pathname==="/board.glb"?glb:path.join(__dirname,"..","node_modules",u.pathname)
  if(u.pathname==="/") return rt.fulfill({contentType:"text/html",body:html})
  rt.fulfill({body:fs.readFileSync(f),contentType:f.endsWith(".js")?"application/javascript":"application/octet-stream"}) })
 await p.goto("http://x/"); await p.waitForFunction("window.done||window.err",{timeout:120000}); const e=await p.evaluate("window.err"); if(e) throw new Error(e)
 await p.screenshot({path:out,clip:await p.evaluate("window.clip")}); await br.close() })()
