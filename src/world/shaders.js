// Paper, lit by light that was worked out beforehand and folded by hand.
export const JOINTS = 24;

export const paperV = `#version 300 es
precision highp float;
layout(location=0) in vec3 p; layout(location=1) in vec2 lm; layout(location=2) in vec2 flatUv;
layout(location=3) in vec3 n; layout(location=4) in vec3 c; layout(location=5) in vec2 what;
uniform mat4 vp; uniform float x0; uniform vec3 jp[${JOINTS}]; uniform vec4 jd[${JOINTS}]; uniform vec4 jo[${JOINTS}];
out vec2 vL; out vec2 vU; out vec3 vN; out vec3 vC; out vec3 vP; flat out int vK; out float vT;
vec3 spin(vec3 v, vec3 k, float a){ float s=sin(a), q=cos(a); return v*q+cross(k,v)*s+k*dot(k,v)*(1.-q); }
void main(){
  vec3 w=p/3000., m=n; int j=int(what.x+.5); vT=0.;
  if(j>0){ vec4 d=jd[j-1], o=jo[j-1]; vec3 h=jp[j-1]; w=spin((w-h)*o.w,d.xyz,d.w)+h+o.xyz; m=spin(m,d.xyz,d.w); vT=clamp(abs(d.w)*1.1,0.,1.); }
  vL=lm; vU=flatUv/2000.; vN=m; vC=c*c; vP=vec3(w.x+x0,w.y,w.z); vK=int(what.y+.5);
  gl_Position=vp*vec4(vP,1.);
}`;

export const paperF = `#version 300 es
precision highp float;
in vec2 vL; in vec2 vU; in vec3 vN; in vec3 vC; in vec3 vP; flat in int vK; in float vT;
uniform sampler2D light, grain, page; uniform float top, open, bloom, pageOn, rise; uniform vec3 base, baseSky, day, sunDir, tint;
layout(location=0) out vec4 o;
// Keeps paper colours true and only rolls off the brightest light.
vec3 tone(vec3 c){
  float x=min(c.r,min(c.g,c.b)); c-=x<.08?x-6.25*x*x:.04;
  float p=max(c.r,max(c.g,c.b)); if(p<.76) return c;
  float d=.24, q=1.-d*d/(p+d-.76); c*=q/p; float g=1.-1./(.15*(p-q)+1.); return mix(c,vec3(q),g);
}
float tex(vec2 u){ return texture(grain,u).r*.62+texture(grain,u*.27+.4).r*.38; }
void main(){
  if(rise<1.&&vK==4&&vP.z>rise*rise*22.+sin(vP.x*.8)*.12-.13) discard;
  if(vK!=3&&vP.y<-9.4) discard; // the cut front edge of the sheet
  if(bloom<1.&&vK!=3&&vK!=4){ if(length(vP.xy-vec2(0.,1.))/5.6+tex(vP.xy*.22)*.35-.12>bloom*1.25) discard; }
  vec3 l=texture(light,vL).rgb; l=l*l*top; vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
  vec3 c=vC; vec2 u=vU*2.1;
  float facing=max(dot(n,sunDir),0.);
  if(vK==3||vK==4){ l=day*mix(vec3(1.),clamp(l/(vK==3?base:baseSky),vK==4?.8:.0,1.15),open*(vK==3?smoothstep(-9.4,-8.2,vP.y):1.)); u=vK==3?vP.xy*2.1*.5:vec2(vP.x,vP.z)*.9; }
  else { l*=day/base; l=mix(l,day*(.34+.8*facing),vT*.85); }
  if(vK==1){ l*=.72+.5*max(n.z,0.); }
  if(vK==5) c=tint;
  if(vK==3){
    vec2 w=fwidth(vP.xy); float y=abs(fract(vP.y/.34+.5)-.5)*.34; float a=1.-smoothstep(.009,.009+w.y,y); a*=clamp(.09/w.y,0.,1.);
    c=mix(c,vec3(.33,.58,.82),a*.62); float x=abs(fract((vP.x+3.7)/10.)-.5)*10.; float r=1.-smoothstep(.009,.009+w.x*1.2,abs(x-5.)); c=mix(c,vec3(.8,.16,.1),r*.6);
    if(pageOn>0.){ vec2 q=vec2((vP.x+5.)/10.,(vP.y+3.)/7.5); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ vec4 d=texture(page,vec2(q.x,q.y)); c=mix(c,d.rgb/max(d.a,.01)*(d.rgb/max(d.a,.01)),d.a*pageOn); } }
  }
  // fibres: the same light raking across a rough sheet
  float e=.0035, g0=tex(u), gx=tex(u+vec2(e,0.)), gy=tex(u+vec2(0.,e)); float far=clamp(1.-length(fwidth(u))*26.,0.,1.);
  float rake=(g0-gx)*.9+(gy-g0)*1.1; l*=1.+rake*2.6*far; c*=.965+.07*g0;
  vec3 v=tone(c*l*.86); o=vec4(pow(clamp(v,0.,1.),vec3(.4545)),1.);
}`;

/** One big sheet of ground and one of sky, for whatever lies beyond the scenes. */
export const quadV = `#version 300 es
precision highp float; layout(location=0) in vec2 q; out vec2 uv; void main(){ uv=q*.5+.5; gl_Position=vec4(q,0.,1.); }`;

/** Soft focus: far paper melts, near paper melts, the thing you look at stays sharp. */
export const lensF = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D pic, depth; uniform vec2 px; uniform float focus, power, shade; out vec4 o;
float dist(vec2 u){ float z=texture(depth,u).r*2.-1.; return 2.*60.*.5/(60.+.5-z*59.5); }
float coc(float d){ return clamp(abs(d-focus)-1.1,0.,9.)/d*power; }
void main(){
  float d=dist(uv), c=coc(d); vec3 s=texture(pic,uv).rgb; float n=1.;
  if(power>0.){ float a=0.; for(int i=1;i<15;i++){ a+=2.39996; float r=sqrt(float(i)/15.)*max(c,1.); vec2 u=uv+vec2(cos(a),sin(a))*r*px; float q=dist(u); float k=coc(q); float w=q<d-.4?clamp(k/max(r,.5),0.,1.):1.; w*=step(.6,c)+clamp(k/max(r,.5)-.6,0.,1.)*step(c,.6); s+=texture(pic,u).rgb*w; n+=w; } }
  s/=n; vec2 v=uv-.5; s*=1.-shade*dot(v,v); o=vec4(s,1.);
}`;
