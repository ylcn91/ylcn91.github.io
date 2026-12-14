uniform bool mobile;
uniform float clock;
varying vec3 world;
varying vec3 slope;
varying vec2 sourceUV;

vec3 swell(vec2 p,vec2 k,float height,float offset){
  float wave=dot(k,p)+clock*sqrt(9.81*length(k))*.62+offset;
  return height*vec3(sin(wave),k*cos(wave));
}
void main(){
  // Limit the grid to the portion of the window facing the sea.
  float horizon=mobile?.190:.339;
  float focal=mobile?.7:1.16;
  float y=mix(horizon+.0005,mobile?.323:.563,1.-uv.y);
  float x=mobile?mix(.122,.510,uv.x):mix(.395,.685,uv.x);
  float z=3.8*focal/(y-horizon);
  vec2 p=vec2((x-(mobile?.36:.511))*z*(mobile?.75:2.35)/focal,z);
  vec3 h=swell(p,vec2(.52,1.82),.065,0.)+swell(p,vec2(-1.54,2.69),.035,2.1)
     +swell(p,vec2(1.52,4.43),.021,1.7)+swell(p,vec2(2.32,7.65),.009,3.6);
  h*=1.-smoothstep(60.,170.,z);
  h+=swell(p,vec2(-.23,.8),.091,1.2)*(1.-smoothstep(80.,230.,z));
  slope=h;
  world=vec3(p.x,h.x-3.8,z);
  sourceUV=vec2(x,horizon-world.y*focal/z);
  gl_Position=vec4((sourceUV.x*2.-1.)*z,(1.-sourceUV.y*2.)*z,z-.4,z);
}
