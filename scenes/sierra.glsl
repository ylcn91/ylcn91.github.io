uniform sampler2D paint;
uniform float clock;
varying vec2 st;
float hash(vec2 p) {
  vec3 q=fract(p.xyx*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
  vec2 i=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),
    mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);
}
float mist(vec2 p){
  return noise(p)*.55+noise(p*2.26+2.)*.29+noise(p*4.8)*.12+noise(p*9.1)*.04;
}
float glow(vec2 p, vec2 pos, vec2 w){
  vec2 d=(p-pos)/w;
  return exp(-dot(d,d));
}
float falls(vec2 p,vec2 top,vec2 foot,float width){
  float u=(p.y-top.y)/(foot.y-top.y);
  float d=abs(p.x-mix(top.x,foot.x,pow(max(u,0.),.8)));
  float n=noise(vec2(p.x*2.4, p.y*.16-clock*6.));
  return smoothstep(0.,.12,u)*(1.-smoothstep(.88,1.,u))*
    (1.-smoothstep(0.,width*(.35+u),d))*(n*n+.14);
}
void main(){
  vec2 p=st*vec2(800.,478.);
  float t=clock;
  vec2 q=p;
  // Reflect the local sky in horizontal ripples bounded by the shoreline.
  float water=smoothstep(370.,378.,p.y)*(1.-smoothstep(424.,450.,p.y))*
    smoothstep(92.,234.,p.x)*(1.-smoothstep(385.,480.,p.x+.68*(p.y-378.)));
  float sparkle=0.;
  if(water>0.){
    float swell=noise(vec2(p.x*.051-t*.77,p.y*1.1-t*1.3))-.5;
    float ripples=sin(p.y*3.+swell*5.+t*2.)*.6+swell;
    q+=water*vec2(1.35*swell,1.64*ripples);
    sparkle=pow(abs(swell)*2.,9.)*water;
  }
  vec3 col=texture2D(paint,q/vec2(800.,478.)).rgb;
  float light=dot(col,vec3(.299,.587,.114));
  vec3 sun=vec3(1.,.76,.42);
  col+=sun*(sparkle*.38);
  if(p.y<340.){
    // Shadow bands in drifting clouds, sunbeams spreading down the canyon.
    float sky=1.-smoothstep(10.,180.,p.y);
    float wind=mist(p*vec2(.011,.02)-vec2(t*.027,t*.005));
    col*=1.+(wind-.5)*sky*.48;
    float theta=atan(p.x-354.,p.y+87.);
    float ray=noise(vec2(16.*theta+.28*t,.08*t));
    float hair=noise(vec2(73.*theta-.18*t,.21*t));
    float lightCone=(.28+ray*ray+.34*hair)*glow(p,vec2(389.,132.),vec2(210.,192.));
    col+=sun*.15*(1.-smoothstep(250.,339.,p.y))*lightCone*(.76+.24*sin(.46*t));
    float haze=glow(p,vec2(490.,193.),vec2(202.,39.))+
      glow(p,vec2(325.,122.),vec2(164.,37.))*.53;
    float billow=mist(vec2(p.x*.016-t*.067,p.y*.046+.05*t));
    col=mix(col,vec3(1.,.865,.63),min(.58,haze*smoothstep(.22,.75,billow)*.6));
  }
  if(p.y>115. && p.y<379. && p.x<400.){
    float flow=falls(p,vec2(160.,131.),vec2(189.,291.),4.9)
      +falls(p,vec2(185.,307.),vec2(190.,360.),6.)
      +falls(p,vec2(369.,336.),vec2(369.,369.),4.8)
      +falls(p,vec2(321.,280.),vec2(325.,343.),3.4);
    col+=vec3(.82,.9,.97)*.48*flow;
  }
  float spray=glow(p,vec2(296.,362.),vec2(117.,13.));
  col+=vec3(.95,.86,.72)*spray*.43*noise(vec2(p.x*.074+.3*t,p.y*.1+t*.8));
  // Wind in the foreground canopy. Only the reflected light changes.
  if(p.x>533. && p.y>118.){
    float leaves=glow(p,vec2(686.,238.),vec2(117.,90.));
    col+=sun*leaves*.19*noise(p*.18+t*.29)*smoothstep(.06,.32,light);
  }
  gl_FragColor=vec4(col,1.);
}
