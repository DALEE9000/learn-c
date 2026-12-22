import * as T from 'three'

// The full-resolution color buffer stays linear until the lens pass. Keeping
// camera depth also lets moving parts pass behind a cached, shaded board.
export function optics(renderer){
 const target=(samples=0)=>new T.WebGLRenderTarget(1,1,{
  type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1),samples
 })
 const gl=renderer.getContext()
 const samples=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)
 const frame=target(samples?.some(n=>n>=2)?2:0),plate=target()
 const plane=new T.PlaneGeometry(2,2)
 const lens=new T.Mesh(plane,new T.ShaderMaterial({
  uniforms:{image:{value:frame.texture},depth:{value:frame.depthTexture},
   pixel:{value:new T.Vector2()},focus:{value:1},clip:{value:new T.Vector2()},aperture:{value:1}},
  vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   #include <common>
   #include <dithering_pars_fragment>
   varying vec2 v;
   uniform sampler2D image,depth;
   uniform vec2 pixel,clip;
   uniform float focus,aperture;
   float distanceAt(vec2 uv) {
     return clip.x/(clip.y-texture2D(depth,uv).x);
   }
   // Estimate occlusion from symmetric pairs. On a sloping plane one
   // sample recedes as the other approaches, so the contributions cancel.
   float horizon(float height,float radius){
     return clamp(height/radius,-1.,1.)*(1.-smoothstep(.08,.65,abs(height)));
   }
   void main(){
    float z=distanceAt(v);
    gl_FragDepth=texture2D(depth,v).r;
    vec3 color=texture2D(image,v).rgb;
    float angle=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    vec2 dir=vec2(cos(angle),sin(angle));
    mat2 rotate=mat2(-.73737,.67549,-.67549,-.73737);
    float ao=0.;
    for(int i=0;i<6;i++){
      float dist=1.35+float(i*i)*.52;
      vec2 delta=dir*pixel*dist;
      float radius=dist*pixel.y*z*.574;
      float a=horizon(z-distanceAt(v+delta),radius);
      float b=horizon(z-distanceAt(v-delta),radius);
      ao+=max(0.,a+b-.08);
      dir=rotate*dir;
    }
    // Thin-lens circle of confusion, expressed in fractions of sensor height.
    float coc=min(.012,max(0.,abs(1.-focus/z)-.059)*aperture);
    if(coc>.38*pixel.y){
      vec3 sum=color;
      float n=1.;
      for(int i=0;i<12;i++){
       dir=rotate*dir;
       vec2 tap=v+dir*coc*sqrt((float(i)+.5)/12.);
       float d=distanceAt(tap);
       float weight=1.-smoothstep(.04,.19,(z-d)/z);
       sum+=texture2D(image,tap).rgb*weight;
       n+=weight;
      }
      color=mix(color,sum/n,smoothstep(.38,1.25,coc/pixel.y));
    }
    color*=exp(-.147*ao);
    vec2 p=v-.5;
    color*=1.-.49*dot(p,p);
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <dithering_fragment>
   }`,dithering:true
 }))
 const backdrop=new T.Mesh(plane,new T.ShaderMaterial({
  uniforms:{image:{value:plate.texture},depth:{value:plate.depthTexture}},
  vertexShader:lens.material.vertexShader,
  fragmentShader:`varying vec2 v;
    uniform sampler2D image,depth;
    void main(){
     gl_FragDepth=texture2D(depth,v).r;
     gl_FragColor=texture2D(image,v);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
 }))
 lens.frustumCulled=backdrop.frustumCulled=false
 backdrop.renderOrder=-1000;backdrop.visible=false
 return {backdrop,
  render(scene,cam,w,h,focus,save=false){
    frame.setSize(w,h)
    if(save)plate.setSize(w,h)
    const u=lens.material.uniforms
    u.pixel.value.set(1/w,1/h)
    u.clip.value.set(cam.near*cam.far/(cam.far-cam.near),cam.far/(cam.far-cam.near))
    u.focus.value=focus
    u.aperture.value=.034
    renderer.setRenderTarget(frame)
    renderer.render(scene,cam)
    renderer.setRenderTarget(save?plate:null)
    renderer.render(lens,cam)
    renderer.setRenderTarget(null)
  },
  dispose(){
   frame.dispose();plate.dispose();plane.dispose()
   lens.material.dispose();backdrop.material.dispose()
  }
 }
}
