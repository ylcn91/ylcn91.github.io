// A raster mountain sunset, drawn directly into the phosphor texture.
// Motion runs at a lower cadence than the camera, like an old display.
import { CanvasTexture, SRGBColorSpace, LinearFilter } from 'three'
export function monitor() {
  const canvas=document.createElement('canvas')
  canvas.width=640;canvas.height=460
  const ctx=canvas.getContext('2d',{alpha:false})
  const texture=new CanvasTexture(canvas)
  texture.colorSpace=SRGBColorSpace
  texture.minFilter=LinearFilter
  texture.generateMipmaps=false
  const ridge = (x,y,amount) => y+amount*(Math.sin(x*.03)+.4*Math.cos(x*.08)+.27*Math.sin(x*.17)+.16*Math.cos(x*.41)+.08*Math.sin(x*.8))
  let old=-1, previousArticle
  function show(time,article) {
    const frame=Math.floor(time*18)
    if(frame===old&&article===previousArticle)return
    previousArticle=article
    old=frame
    ctx.save()
    ctx.scale(2,2)
    const gradient=ctx.createLinearGradient(0,0,0,230)
    for(const [k,c] of [[0,'#14262b'],[.19,'#315559'],[.35,'#eba66b'],[.52,'#fe713b'],[.66,'#573532'],[1,'#081515']])gradient.addColorStop(k,c)
    ctx.fillStyle=gradient
    ctx.fillRect(0,0,320,230)
    for(let i=0;i<48;i++){
      ctx.fillStyle='rgba(255,238,188,'+(.5+.48*Math.sin(time*1.6+i*21))+')'
      ctx.fillRect(9+(i*133)%303,(i*37)%65,1,1)
    }
    const sy=91+Math.sin(.28*time)*4
    ctx.fillStyle='#fff7bb'
    for(let j=-34;j<34;j++){
      const w=Math.round(Math.sqrt(1156-j*j))
      if(j<9 || j%5!==0)ctx.fillRect(184-w,Math.floor(sy)+j,w*2,1)
    }
    for(let i=0;i<25;i++){
      ctx.fillStyle='rgba(255,223,155,.28)'
      ctx.fillRect(Math.round((i*119+time*(2+i%3))%420)-65,48+i*7%55,10+i*13%48,1+(i%2))
    }
    for(let n=0;n<4;n++){
      ctx.fillStyle=['#b64e32','#753530','#3a2928','#122022'][n]
      for(let x=0;x<320;x++){
        const y=ridge(x+n*64,135+n*10,6+n*1.6)-Math.abs(x-180)*.25-40*Math.exp(-(((x-[96,80,294,5][n])/40)**2))
        ctx.fillRect(x,Math.floor(y),1,200)
      }
    }
    for(let y=157;y<230;y++){
      const r=(y-155)*1.55+24+ridge(y*2,0,6)
      ctx.fillStyle=y<184?'#cc6236':'#894732'
      ctx.fillRect(176-r,y,2*r,1)
      const a=Math.sin(time*1.75+y*1.6)+.4*Math.sin(time*2.8-y*4.1)
      ctx.fillStyle='#ffb64f'
      ctx.fillRect(176+a*9,y,(5+a)*(2+(y-157)/24),1)
      ctx.fillStyle='#532f2a'
      ctx.fillRect(170-r,y,r*.85+a*8,1)
      if(y%3===0)ctx.fillRect(176+r*.43+a*12,y,r*.65,1)
    }
    for(let i=0;i<120;i++){
      const x=(i*79)%320
      if(Math.abs(x-169)<55)continue
      const floor=163+Math.abs(x-169)*.37
      const h=(Math.abs(x-169)-54)*.58*(.5+.5*Math.sin(i*13))+6
      ctx.fillStyle='#0b1718'
      ctx.fillRect(x-1,floor-h,2,h+60);ctx.fillRect(x-2,floor,5,70)
      for(let y=0;y<h;y+=2) {
        const r=Math.round(y*(.05+.14*Math.abs(Math.sin(y*29+i))))
        ctx.fillRect(x-r,Math.floor(floor-h+y),1+r*2,3)
      }
    }
    if(article){
      ctx.fillStyle='rgba(6,20,17,.84)';ctx.fillRect(0,0,320,230)
      ctx.fillStyle='#fb7b3c';ctx.font='bold 12px monospace';ctx.fillText('> SELECTED WRITING / '+article.index,25,48)
      ctx.font='bold 21px monospace';ctx.fillStyle='#fff5d5'
      let line='',y=91
      for(const word of article.title.split(' ')){
        if((line+word).length>20){ctx.fillText(line,25,y);line='';y+=25}
        line+=word+' '
      }
      ctx.fillText(line,25,y)
      ctx.font='13px monospace';ctx.fillText('ENTER  Read essay',25,190)
    } else {
      ctx.fillStyle='rgba(3,13,13,.74)';ctx.fillRect(0,198,320,32)
      ctx.fillStyle='#f4eeda';ctx.font='bold 13px monospace'
      const prompt='> run alp'
      ctx.fillText(prompt,22,217)
      if(time%1.2<.72)ctx.fillRect(99,207,7,11)
    }
    ctx.restore()
    ctx.fillStyle='rgba(5,18,12,.09)'
    for(let y=0;y<460;y+=3)ctx.fillRect(0,y,640,1)
    const glow=ctx.createRadialGradient(305,202,142,320,240,388)
    glow.addColorStop(0,'rgba(0,0,0,0)');glow.addColorStop(1,'rgba(0,0,0,.72)')
    ctx.fillStyle=glow;ctx.fillRect(0,0,640,460)
    const glass=ctx.createLinearGradient(0,0,540,160)
    glass.addColorStop(0,'rgba(255,255,245,.20)');glass.addColorStop(.48,'rgba(255,255,245,0)')
    ctx.fillStyle=glass;ctx.fillRect(0,0,640,460)
    texture.needsUpdate=true
  }
  return {texture,show}
}
