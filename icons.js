const $=id=>document.getElementById(id)
const art={
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M19.1 4.9l-1.6 1.6M22 12h-2m-.9 7.1-1.6-1.6M12 22v-2m-7.1-.9 1.6-1.6M2 12h2m.9-7.1 1.6 1.6"/>',
 moon:'<path d="M21 14.5A9.5 9.5 0 0 1 9.5 3 9.5 9.5 0 1 0 21 14.5Z"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="3.3"/>',
 play:'<path d="M7 4l12 8-12 8Z" fill="currentColor"/>',
 home:'<path d="M3 11l9-8 9 8m-2-1v10H5V10m5 10v-6h4v6"/>',
 dive:'<path d="M4 6Q12 3 20 6l1 2v6q0 2-2 2h-4l-3-3-3 3H5q-2 0-2-2V8Zm3 3h2m5 10h4c3 0 4-2 4-4V3"/>',
 surface:'<path d="M3 18q2-3 5 0t5 0q2-3 5 0t4 0M12 14V3l-5 5m5-5 5 5"/>',
 feed:'<path d="M3 7l5 3c3-4 9-5 14 2-5 7-11 6-14 2l-5 3 1-5ZM8 10v4m9-3h.1"/><circle cx="18" cy="5" r=".7"/><circle cx="21" cy="2" r=".5"/>',
 mute:'<path d="M3 9h3l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6"/>',
 sound:'<path d="M3 9h3l5-4v14l-5-4H3Zm12-1q4 4 0 8m3-11q7 7 0 14"/>',
 eye:'<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3.3"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 shrink:'<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 help:'<circle cx="12" cy="12" r="9.3"/><path d="M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01"/>',
 mist:'<path d="M2 7h14M7 12h15M2 17h17"/>',
 blizzard:'<path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4M18 19l-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1"/>',
 arrow:'<path d="M6 10l6 6 6-6"/>'
}
art.clear=art.sun
const cloudy='<path d="M6 15a4 4 0 1 1 0-8 6 6 0 0 1 11 1 3.5 3.5 0 1 1 1 7"/>'
art.snow=cloudy+'<path d="M8 18h.1m4 3h.1m4-3h.1" stroke-width="3"/>'
art.rain=cloudy+'<path d="M8 14l-2 5m7-5-3 7m7-7-2 5"/>'
art.storm=cloudy+'<path d="M13 11l-4 6h5l-3 5"/>'
function icon(name){
 if(name==='maple')return '<svg aria-hidden="true" viewBox="0 0 40 40"><path fill="#ffb86d" d="m20 1 4 8 5-2-2 12 6-6 1 4 6 1-7 8 2 4-14-1-1 9-2-1 1-8-14 1 2-4-7-8 6-1 1-4 6 6-2-12 5 2z"/><path fill="#ff8054" d="M19 29 5 30l2-4-7-8 16 6 4-20 3 19 17-5-7 8 2 4-14-1-1 9-2-1Z"/></svg>'
 return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none">'+art[name]+'</svg>'
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const favicon=document.createElement('link')
favicon.rel='icon';favicon.href='data:image/svg+xml,'+encodeURIComponent(icon('maple').replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'));document.head.append(favicon)
