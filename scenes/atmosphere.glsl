uniform bool mobile;
uniform sampler2D noiseMap;
uniform float clock;
uniform vec2 pointer;
varying vec2 screen;

float vaporNoise(vec3 q) {
  vec3 i=floor(q);
  vec3 f=fract(q);
  f=f*f*(3.-2.*f);
  vec2 st=i.xy+vec2(37.,19.)*i.z+f.xy+.5;
  return mix(texture2D(noiseMap,st/256.).r,
    texture2D(noiseMap,(st+vec2(37.,19.))/256.).r,f.z);
}

// Integrate the illuminated vapor over a narrow column above the tea.
float steam(vec2 uv,float t) {
  float h=(mobile?(.376-uv.y)/.096:(.659-uv.y)/.171);
  float x=(uv.x-(mobile?.247:.498))*(mobile?26.:45.);
  if(h<0. || h>1. || abs(x)>3.)return 0.;
  float puff=h*5.-t*1.22;
  float drift=h*(.6*sin(puff)+.58*sin(h*9.-t*1.87)-.56+pointer.x*.75);
  float radius=.59+.72*h;
  float a=0.;
  for(int i=0;i<8;i++){
    float z=(float(i)-3.5)*.36;
    vec3 p=vec3(x-drift,puff,z);
    float swirl=vaporNoise(p*1.23+vec3(0.,0.,t*.18));
    float eddy=vaporNoise(p*2.21+swirl*1.7);
    float u=p.x+(swirl-.5)*1.78;
    float density=exp(-(u*u+z*z)*2.75/(radius*radius));
    a+=density*smoothstep(.11,.85,eddy*.55+swirl*.45);
  }
  return min(.32,a*.135)*smoothstep(0.,.09,h)*(1.-smoothstep(.22,1.,h));
}
void main(){
  vec2 uv=screen;

  vec2 sunOffset=(uv-(mobile?vec2(.351,.041):vec2(.531,.057)))*vec2(mobile?.75:2.35,1.);
  float sun=exp(-4.5*length(sunOffset));
  float opening=.5+.28*sin(clock*.57)+.22*sin(clock*.86+.45);
  vec2 focus=(uv-(mobile?vec2(.278,.48):vec2(.514,.845)))*vec2(mobile?32.:54.,mobile?76.:48.);
  float caustic=exp(-dot(focus,focus))*.18*opening;
  float haze=opening*sun*.085;
  float vapor=steam(uv,clock);
  vec3 light=vec3(1.,.86,.61)*haze+vec3(1.,.39,.06)*caustic;
  float coverage=caustic+haze;
  gl_FragColor=vec4(mix(light,vec3(1.,.952,.85),vapor),mix(coverage,1.,vapor));
}
