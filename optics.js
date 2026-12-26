// A single fullscreen pass on the composited cab, characters and doors.
export function optics(target,source){
 const gl=target.getContext('webgl2',{alpha:false,antialias:false,depth:false})
 if(!gl){
  const c=target.getContext('2d')
  return ()=>c.drawImage(source,0,0)
 }
 const pipeline=gl.createProgram()
 function shader(type,body){
  const sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\n'+body)
  gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(pipeline,sh)
 }
 shader(gl.VERTEX_SHADER,`
 out vec2 uv;
 void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(p.x,1.-p.y); gl_Position=vec4(2.*p-1.,0.,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 in vec2 uv;
 out vec4 pixel;
 uniform sampler2D src;
 uniform vec2 px;
 uniform float time,stress,flash;
 float grain(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
 vec3 bright(vec2 p){
  vec3 a=texture(src,p).rgb;
  return a*max(0.,max(a.r,max(a.g,a.b))-.47);
 }
 // Refraction at the meniscus of sliding droplets on the cabin glass.
 vec3 drop(vec2 uv0, float scale,float rate){
  vec2 grid=uv0*vec2(px.y/px.x,1.)*scale;
  float seed=grain(vec2(floor(grid.x),scale));
  grid.y-=time*rate*(.18+.82*seed)+seed*42.;
  vec2 id=floor(grid);
  float k=grain(id+scale);
  vec2 q=fract(grid)-vec2(.21+.58*grain(id.yx+7.),.55);
  q.x+=.025*sin(10.*q.y+seed*54.);
  q.y*=.69;
  float h=1.-smoothstep(.024,.057+.084*k,length(q));
  float tail=(1.-smoothstep(.002,.022,abs(q.x)))*smoothstep(.0,.23,-q.y)*(1.-smoothstep(.25,.38,-q.y));
  return vec3(q*h,h*.6+tail*.25)*step(.74,k);
 }
 void main(){
  vec2 d=uv-.5;
  float r=dot(d,d);
  vec2 st=.5+d*(.985+r*.029);
  vec3 film=(drop(uv,9.,.43)+drop(uv,22.,.14))*smoothstep(.19,.51,length(d));
  st+=film.xy*.092;
  vec2 fringe=d*r*(.004+.015*stress);
  vec3 color=vec3(texture(src,st+fringe).r,texture(src,st).g,texture(src,st-fringe).b);
  vec3 halo=vec3(0.);
  for(int j=0;j<6;j++){
   float a=float(j)*1.04719755;
   vec2 h=vec2(cos(a),sin(a))*px;
   halo+=bright(st+h*5.)*.09+bright(st+h*14.)*.045;
  }
  float l=dot(color,vec3(.2126,.7152,.0722));
  vec3 low=vec3(.013,.022,.025);
  color=mix(vec3(l),color,.67);
  color=(color-.062)*1.105+.052;
  color*=mix(vec3(.85,.98,1.04),vec3(1.06,1.,.94),smoothstep(.02,.61,l));
  color+=low*(1.-smoothstep(0.,.32,l));
  color+=film.z*(vec3(.07,.092,.11)+2.6*max(0.,-film.y));
  color+=halo*(.45+flash);
  color*=1.-r*(.54+stress*.65);
  color+=vec3(.2,.008,.002)*stress*r*(.73+.26*sin(time*13.));
  color+=(grain(gl_FragCoord.xy+floor(time*25.))-.5)*.031;
  pixel=vec4(color,1.);
 }`)
 gl.linkProgram(pipeline)
 if(!gl.getProgramParameter(pipeline,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pipeline))
 gl.useProgram(pipeline)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 const loc=n=>gl.getUniformLocation(pipeline,n)
 const px=loc('px'),time=loc('time'),stress=loc('stress'),flash=loc('flash')
 return (t,g)=>{
  gl.viewport(0,0,target.width,target.height)
  gl.uniform2f(px,1/target.width,1/target.height)
  gl.uniform1f(time,t)
  gl.uniform1f(stress,g.phase==='death'?1:g.visible?Math.max(0,1-(g.depth-1.1)/2.5):0)
  gl.uniform1f(flash,g.flash)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
