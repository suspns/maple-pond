importScripts('garden.js','render.js')
onmessage=e=>{
 let p=e.data
 ;({hour,weather,under,yaw,pitch,zoom}=p)
 scene(p.w,p.h)
 postMessage({p,bg,Z,water,waterZ},[bg.buffer,Z.buffer,water.buffer,waterZ.buffer])
}
