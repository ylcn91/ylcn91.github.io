uniform bool mobile;
uniform sampler2D noiseMap;
uniform float clock;
uniform vec2 pointer;
varying vec3 world;
varying vec3 slope;
varying vec2 sourceUV;

void main(){
  vec2 uv=sourceUV;
  // Keep highlights between the far shore, the headland and the windowsill.
  float x=mobile?(uv.x-.134)/.357:(uv.x-.399)/.274;
  float y=mobile?(uv.y-.190)/.129:(uv.y-.34)/.216;
  float shore=.986-.32*smoothstep(.08,.77,x)-.33*smoothstep(.56,1.,x);
  float edge=smoothstep(0.,.018,x)*(1.-smoothstep(.944,1.,x));
  edge*=smoothstep(.01,.06,y)*(1.-smoothstep(shore-.077,shore,y));
  if(edge<=.001)discard;
  vec2 wind=world.xz*vec2(.62,2.4)+vec2(.69,2.8)*clock;
  float windA=texture2D(noiseMap,wind/256.).r-.5;
  float windB=texture2D(noiseMap,(wind.yx+37.)/256.).r-.5;
  vec3 N=normalize(vec3(-slope.y+.14*windA,1.,-slope.z+.32*windB));
  vec3 R=reflect(normalize(world),N);
  vec3 L=normalize(vec3(-.102+.012*pointer.x,.107,1.));
  float sparkle=pow(max(dot(L,R),0.),730.);
  float lit=exp(-abs(uv.x-(mobile?.248:.468))*19.);
  float shimmer=max(0.,windB*.36+windA*.17+N.z*.51)*(.24+lit);
  float shine=clamp((.58*sparkle+shimmer)*1.24,0.,.85)*edge;
  // The canvas uses premultiplied alpha, including at the edge of the bay.
  gl_FragColor=vec4(vec3(1.,.936,.769)*shine,shine);
}
