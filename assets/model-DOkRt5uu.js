import{W as Fe,P as Re}from"./three-CQkMjvP1.js";import{M as je,G as Ce,R as ke}from"./three-loaders-Cdpzr4nX.js";import{aq as K,s as B,V as k,ar as We,cO as me,cx as Ae,aA as ze,D as Oe,cz as H,bT as Be,bR as Ee,cM as Ge,P as He,cK as ue,cr as Le,cP as he,t as ve,ci as ge,cv as Ne,cg as re,cQ as Te,a as xe}from"./three-core-DOkGqq5F.js";const x={intro:.38,sweepEnd:2.08,duration:2.6,halfBand:.0065,wirePx:.82,particles:3400,orbitRadius:.116},Ye=`varying float birthY;
`,De=`
  varying float birthY;
  uniform float cut, band, materialFade, intensity;
`;function ye(a,n){a.onBeforeCompile=i=>{Object.assign(i.uniforms,n),i.vertexShader=Ye+i.vertexShader.replace("#include <project_vertex>",`
      #include <project_vertex>
      birthY = (modelMatrix * vec4(transformed, 1.)).y;
    `),i.fragmentShader=De+i.fragmentShader.replace("#include <clipping_planes_fragment>",`
        #include <clipping_planes_fragment>
        float below = cut - birthY;
        if (materialFade > 0.) {
          float noise = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056,.00583715))));
          if (below < 0. && noise < materialFade) discard;
        }
      `).replace("#include <colorspace_fragment>",`
        #include <colorspace_fragment>
        if (below < 2.5 * band && intensity > 0.) {
          float d = max(0.,below) / band;
          float glow = exp(-d*d*1.6) * intensity;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.,.37,.045), glow);
          gl_FragColor.rgb += glow * (.40*exp(-d*.6) + .85*exp(-d*d*29.)) * vec3(1.,.75,.47);
        }
      `)}}const qe=`
  varying vec3 triangle;
  varying float birthY;
  void main() {
    triangle = color.rgb; // Barycentric coordinates baked into DuckWire_* COLOR_0
    vec4 world = modelMatrix * vec4(position,1.);
    birthY = world.y;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`,Ie=`
  varying vec3 triangle;
  varying float birthY;
  uniform float cut, band, visibility, night, pixelRatio;
  void main() {
    vec3 widths = max(fwidth(triangle), vec3(.0001));
    vec3 pixel = triangle / widths;
    float dist = min(pixel.x,min(pixel.y,pixel.z));
    float altitude = 1./max(widths.x,max(widths.y,widths.z));
    float edge = 1.-smoothstep(.1, ${x.wirePx} * pixelRatio, dist);
    edge *= smoothstep(1.2,5.2,altitude/pixelRatio);
    float dy = birthY-cut;
    float lead = 1.-smoothstep(0.,band*2.4,dy);
    float alpha = edge*visibility*mix(.59,.66,night) * smoothstep(-.0005,.0008,dy);
    vec3 tint = mix(vec3(.085,.28,.38),vec3(.32,.8,1.),night);
    tint = mix(tint,vec3(1.,.53,.14),lead);
    gl_FragColor = vec4(tint, alpha);
  }
`;function Ue(a,n){let i=9047;const u=()=>(i=Math.imul(1664525,i)+1013904223>>>0)/4294967296,f=Array.from(new Set(a.map(t=>t.parent))),s=a.map(t=>new je(t).setRandomGenerator(u).build()),r=a.map(t=>t.geometry.getAttribute("position").count**.72),l=r.reduce((t,h)=>t+h,0),w=[],b=[],z=new k;a.forEach((t,h)=>{const y=f.indexOf(t.parent),L=Math.round(x.particles*r[h]/l);for(let p=0;p<L;p++)s[h].sample(z),z.applyMatrix4(t.matrix),w.push(z.x,z.y,z.z),b.push(y,u(),u(),u())});const v=new We;v.setAttribute("position",new me(w,3)),v.setAttribute("seed",new me(b,4));const S=new K({uniforms:{...n,joints:{value:f.map(t=>t.matrixWorld)}},transparent:!0,depthWrite:!1,vertexShader:`
      attribute vec4 seed;
      uniform mat4 joints[${f.length}];
      uniform float cut, visibility, intensity, night, clock, pixelRatio, height;
      varying vec3 tint;
      varying float opacity, flare;
      void main() {
        vec3 pos = (joints[int(seed.x)]*vec4(position,1.)).xyz;
        float dy = (pos.y-cut)/height;
        float angle = 6.283185 * seed.y;
        float scatter = 1.-smoothstep(0.,.36,clock-.095*seed.w);
        float inward = smoothstep(0.,.35,max(0.,dy));
        float fire = exp(-abs(dy)*18.);
        float hot = 1.-smoothstep(-.02,.12,dy);
        float life = clamp(-dy/.27,0.,1.);
        float size = mix(2.3,6.8,seed.z*seed.z);
        opacity = visibility;
        if (seed.w < .20) {
          // Swirling stream of embers, focussed close to the moving plane.
          float a = angle + clock*(2.8+seed.z*.6);
          float r = (.045+.098*seed.z)*(1.-.22*smoothstep(.42,.86,cut/height));
          pos.xz = vec2(cos(a),sin(a))*r;
          pos.y = cut + (seed.w-.095)*(.18+seed.z*.7) + .009*sin(3.*a);
          hot = 1.-step(.16,seed.w);
          opacity *= intensity*(.17+.83*pow(seed.y,2.));
        } else {
          float radius = scatter*(.035+.105*seed.z) + inward*.01*seed.z;
          float a = angle+scatter*1.65+inward*sin(clock*3.+angle)*.7;
          // Sparks leave the moving part, rise and fall under gravity.
          radius += life * (.023+.095*seed.w);
          pos.xz += vec2(cos(a),sin(a))*radius;
          pos.y += scatter*(seed.w-.5)*.15 + life*(.062*seed.z-.071*life);
          opacity *= (1.-smoothstep(.0,1.,life))*(.17+.55*scatter+.84*fire);
          if (dy>0.) hot = max(hot,step(.89,seed.z));
          size *= 1.+fire*.55;
        }
        opacity *= .64+.36*sin(angle*9.+clock*(6.+seed.z*8.));
        opacity *= smoothstep(-.002,.006,pos.y)*(1.-smoothstep(height+.005,height+.045,pos.y));
        vec3 blue = mix(vec3(.01,.48,.61),vec3(.28,.86,1.),night);
        tint = mix(blue, mix(vec3(1.,.32,.035),vec3(1.,.64,.14),night), hot);
        flare = smoothstep(.965,.995,seed.z);
        gl_Position = projectionMatrix*viewMatrix*vec4(pos,1.);
        vec2 edge = abs(gl_Position.xy/gl_Position.w);
        opacity *= 1.-smoothstep(.89,.99,max(edge.x,edge.y));
        gl_PointSize = size*pixelRatio*(1.8+2.7*flare);
      }
    `,fragmentShader:`
      uniform float night;
      varying vec3 tint;
      varying float opacity, flare;
      void main() {
        vec2 p = abs(gl_PointCoord-.5)*2.;
        float r = length(p);
        float core = 1.-smoothstep(.04,.32,r);
        float star = (exp(-p.x*38.-p.y*3.)+exp(-p.y*38.-p.x*3.))*flare;
        float alpha = min(1.,core+.45*exp(-r*4.)+star*1.5) * (1.-smoothstep(.1,1.,r));
        vec3 color = mix(tint,vec3(1.),core*mix(.16,.87,night));
        gl_FragColor = vec4(color,min(1.,alpha*opacity*mix(1.5,2.,night)));
      }
    `}),M=new Ae(v,S);return M.frustumCulled=!1,M.renderOrder=4,M}function Ve(a){const n=new ze(1,1,160,1),i=new K({uniforms:a,transparent:!0,depthWrite:!1,side:Oe,forceSinglePass:!0,vertexShader:`
      varying vec2 vUv;
      uniform float cut, height, clock;
      void main() {
        vUv = uv;
        float a = uv.x*6.283185 + clock*4.25;
        float radius = ${x.orbitRadius} - .035*smoothstep(.3,.82,cut/height);
        vec3 pos=vec3(radius*cos(a),cut+(uv.y-.5)*.014+.004*sin(2.*a),radius*sin(a));
        gl_Position = projectionMatrix*viewMatrix*vec4(pos,1.);
      }
    `,fragmentShader:`
      varying vec2 vUv;
      uniform float intensity, night, cut, height;
      void main() {
        float x = fract(vUv.x*2.);
        float d = abs(vUv.y-.5);
        float brush = smoothstep(.09,.96,x)*(1.-smoothstep(.98,1.,x));
        float thin = 1.-smoothstep(.015,.095,d);
        float halo = exp(-d*8.);
        float alpha = brush*(thin+halo*.62);
        vec3 tint = mix(vec3(1.,.39,.02),vec3(1.,.95,.71),thin*night*.93);
        gl_FragColor = vec4(tint, min(alpha,1.)*intensity*(1.-smoothstep(.92,1.,cut/height)));
      }
    `}),u=new B(n,i);return u.renderOrder=3,u.frustumCulled=!1,u}function $e(a,n,i,u,f,s){const r=[],l={cut:{value:1},height:{value:.27},band:{value:x.halfBand},materialFade:{value:0},visibility:{value:0},intensity:{value:0},clock:{value:0},pixelRatio:{value:s},night:i.uniforms.night},w=new K({uniforms:l,transparent:!0,depthWrite:!1,vertexColors:!0,vertexShader:qe,fragmentShader:Ie}),b=new Set;n.traverse(t=>{t instanceof B&&(t.name.startsWith("DuckWire_")?(r.push(t),b.add(t.material),t.material=w,t.renderOrder=2):ye(t.material,l))}),ye(u,l),b.forEach(t=>t.dispose());let z=[],v=null;const S=H.smoothstep;function M(){for(const t of z)a.remove(t),t.geometry.dispose(),t.material.dispose();z=[];for(const t of r)t.visible=!1;l.materialFade.value=l.intensity.value=i.uniforms.pulse.value=0,v=null}return{play(t){if(v!==null&&M(),!(t==null||performance.now()-t>=x.duration*1e3||!r.length||matchMedia("(prefers-reduced-motion: reduce)").matches)){v=t;for(const h of r)h.visible=!0;z=[Ue(r,l),Ve(l)],a.add(...z)}},frame(t,h){if(v===null)return!1;const y=Math.max(0,(t-v)/1e3);if(y>=x.duration)return M(),!1;const L=S(y,0,x.intro),p=H.clamp((y-x.intro)/(x.sweepEnd-x.intro),0,1),m=S(y,x.sweepEnd,x.duration);return l.clock.value=y,l.height.value=h,l.cut.value=H.lerp(-.004,h+.006,.52*p+.48*S(p,0,1)),l.materialFade.value=f?1:L,l.visibility.value=S(y,0,.28)*(1-m),l.intensity.value=S(y,x.intro,x.intro+.11)*(1-m),i.uniforms.pulse.value=S(y,0,.29)*(1-m),i.uniforms.age.value=y/x.duration,!0},dispose:M}}const we="./model/",ne=H.degToRad,U=H.clamp,be=a=>Math.atan2(Math.sin(a),Math.cos(a));function Qe(a){const n=new K({depthWrite:!1,transparent:!0,uniforms:{hero:{value:a},foot1:{value:new xe},foot2:{value:new xe},level:{value:0},actual:{value:-1},night:{value:0},pulse:{value:0},age:{value:0}},vertexShader:`
      varying vec2 point;
      varying vec4 projected;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.);
        point = world.xz;
        gl_Position = projectionMatrix * viewMatrix * world;
        projected = gl_Position;
      }`,fragmentShader:`
      varying vec2 point;
      varying vec4 projected;
      uniform bool hero;
      uniform vec4 foot1, foot2;
      uniform float level, actual, night, pulse, age;
      float shadow(vec4 foot) {
        vec2 d = point - foot.xy;
        float strength = exp(-foot.z / .025);
        float radius = foot.w + .3 * foot.z;
        float x = dot(d,d) / (radius * radius);
        return strength * (.46 * exp(-1.4*x) + .17 * exp(-.37*x));
      }
      void main() {
        float r = length(point);
        float phi = atan(point.y, point.x);
        float pixel = max(fwidth(r), .0001);
        vec2 cell = point / .032;
        vec2 grid = abs(fract(cell-.5)-.5) / fwidth(cell);
        float line = 1.-smoothstep(.08, .72, min(grid.x,grid.y));
        float alpha = (.19+.06*night+.16*pulse) * line * (1.-smoothstep(.047,.141,r));
        vec3 color = mix(vec3(.43,.46,.48),vec3(.53,.68,.87),night);
        float occlusion = shadow(foot1)+shadow(foot2)+.075 * exp(-r*r/.012);
        color = mix(color, mix(vec3(.145,.105,.075),vec3(.012,.018,.03),night),smoothstep(.0,.15,occlusion));
        occlusion *= 1.+.38*night;
        alpha += occlusion;
        float arcRadius = hero ? .128 : .115;
        float arc = 1.-smoothstep(.0007, .0007+pixel, abs(r-arcRadius));
        arc *= smoothstep(.81,.84,cos(3.*(phi-.733)));
        color = mix(color, vec3(1.,.376,.04), arc);
        alpha = mix(alpha, .96, arc);
        float glowArc = exp(-abs(r-arcRadius)*130.)*smoothstep(.67,.92,cos(3.*(phi-.733)));
        float lamp = glowArc*(.42*night+.56*pulse);
        if (pulse>0.) {
          float progress = fract(age*2.25);
          float wave = abs(r - .158*progress);
          float tick = smoothstep(.925,.991,cos(80.*phi-3.*age));
          float rim = tick*(1.-smoothstep(.001,.005,abs(r-arcRadius-.010)));
          float ripple = (1.-smoothstep(.0,.0025,wave))*(1.-progress);
          lamp += pulse*(.55*rim+.72*ripple+.22*exp(-abs(r-arcRadius)*40.));
        }
        color = mix(color,vec3(1.,.39,.055),min(1.,lamp/max(alpha,.001)));
        alpha = max(alpha,lamp);
        if (!hero && actual >= 0.) {
          float d = abs(r-.143);
          float track = 1.-smoothstep(.00075, .00075+pixel, d);
          color = mix(color, mix(vec3(.58),vec3(.53,.65,.76),night),track);
          alpha = max(alpha, track*.16);
          float turn = fract(phi/6.28318530718 + 1.);
          float dist = max(0., min(turn-level,1.-turn));
          float tube = length(vec2(d, dist*.898));
          float core = 1.-smoothstep(.0011,.0011+pixel,tube);
          float glow = (core*.73 + .56*exp(-tube*tube/.000125));
          vec3 tint = actual >= 20. ? vec3(.02,.94,.63)
                    : actual >= 10. ? vec3(.99,.58,.02) : vec3(.99,.17,.17);
          float power = min(1.,glow) * step(.0001,level);
          color = mix(color, tint, min(1.,power/max(.001,alpha)));
          color += .50 * min(1.,exp(-tube*tube/.0000006)) * power;
          alpha = max(alpha,power);
        }
        vec2 edge = abs(projected.xy/projected.w);
        float fade = 1.-smoothstep(.89,1.,max(edge.x,edge.y));
        gl_FragColor = vec4(color, min(1.,alpha)*fade);
      }`}),i=new B(new ze(.54,.54),n);return i.rotation.x=-Math.PI/2,i}function Ke(a,n){const i=new Re(n),u=new ke,f=i.fromScene(u,.04);u.dispose(),i.dispose(),a.environment=f.texture,a.environmentIntensity=.36;const s=new re(16774636,1.66);s.position.set(.24,.6,.09),s.castShadow=!0,s.shadow.mapSize.set(1024,1024),Object.assign(s.shadow.camera,{left:-.25,right:.25,top:.32,bottom:-.18,near:.05,far:1.4}),s.shadow.camera.updateProjectionMatrix(),s.shadow.normalBias=55e-5,s.shadow.bias=-15e-5;const r=new re(15003135,1.35);r.position.set(-.2,.25,-.5);const l=new Te(16776441,16771544,.53),w=new re(16754024,0);return w.position.set(-.38,.16,.07),a.add(s,r,l,w),{theme(b){r.color.setHex(b?9686271:15003135),r.intensity=b?2.7:1.35,s.intensity=b?1.48:1.66,l.intensity=b?.45:.53,w.intensity=b?1:0},dispose(){s.shadow.dispose(),f.dispose()}}}function Me(a){a.traverse(n=>{(n instanceof B||n instanceof Ne)&&(n.geometry.dispose(),n.material.dispose())})}async function et(a,n){const[i,u]=await Promise.all([fetch(we+"rig.json").then(e=>e.json()),new Ce().loadAsync(we+"microduck.glb")]);if(!a.isConnected){Me(u.scene);return}const f=new Fe({canvas:a,alpha:!0,antialias:!0});f.toneMapping=Be,f.shadowMap.enabled=!0,f.shadowMap.type=Ee,f.setPixelRatio(U(window.devicePixelRatio,1,2));const s=new Ge,r=new He(17,1,.02,4),l=Ke(s,f),w=Qe(n),{foot1:b,foot2:z,actual:v,level:S}=w.material.uniforms;s.add(u.scene,w);const M=e=>u.scene.getObjectByName(e),t=M(i.root);t.traverse(e=>{if(e.name.startsWith("DuckWire_")&&(e.visible=!1),!(e instanceof B)||!e.visible)return;e.castShadow=e.receiveShadow=!0;const o=e.material;o.name.startsWith("lens_")||o.name.startsWith("noenoeil_")?(o.color.setHex(4737358),o.roughness=.23):o.name.startsWith("face_part_")?o.color.setHex(7565683):o.color.b<.01&&(o.color.setHex(16761856),o.roughness=.38)});const h=Object.entries(i.hinges).map(([e,o])=>{const g=M(o.node);return{name:e,node:g,last:NaN,rest:g.quaternion.clone(),axis:new k(...o.axis),target:g.quaternion.clone()}}),y=Object.entries(i.support).map(([e,o])=>({node:M(e),points:o,world:o.map(()=>new k)})),L=[i.feet.left,i.feet.right].map(({node:e,points:o})=>({node:M(e),points:o})),p=new k,m=new ue,X=new ge;let N=0,J=0;function se(){t.position.y=0,t.updateMatrixWorld(!0),m.makeEmpty();for(const{node:e,points:o,world:g}of y)o.forEach((d,P)=>m.expandByPoint(g[P].fromArray(d).applyMatrix4(e.matrixWorld)));t.position.y=8e-4-m.min.y,J=m.max.y-m.min.y,N||(N=J*.4),t.updateMatrixWorld(!0),L.forEach(({node:e,points:o},g)=>{m.makeEmpty();for(const F of o)m.expandByPoint(p.fromArray(F).applyMatrix4(e.matrixWorld));m.getCenter(p);const d=(m.max.x-m.min.x+m.max.z-m.min.z)*.23;(g===0?b:z).value.set(p.x,p.z,m.min.y,d)})}se();const Z=ne(42),Se=ne(16),T=new k(0,N,0),Y=T.clone(),D=new k,ee=new k,le=new k;function _e(e){D.setFromSphericalCoords(1,Math.PI/2-Se,Math.PI/2-j),ee.crossVectors(r.up,D).normalize(),le.crossVectors(D,ee);const o=Math.tan(ne(r.fov)/2)*.956,g=o*r.aspect;let d=e;for(const{world:P}of y)for(const F of P){p.copy(F).sub(Y),p.y+=t.position.y;const O=Math.max(Math.abs(p.dot(ee))/g,Math.abs(p.dot(le))/o);d=Math.max(d,O+p.dot(D))}return d}let j=Z,W=0,V=1,E=j,te=0,$=0,q=!1,ce=0,pe=0,I=0,_,Q;const oe=new Le({color:16728100,emissive:16718600,emissiveIntensity:.65}),ae=$e(s,t,w.material,oe,n,f.getPixelRatio()),A=new B(new he(.0048,16,12),new ve({color:16725017,depthTest:!1,depthWrite:!1,transparent:!0,toneMapped:!1})),de=new B(new he(.0063,16,12),new ve({color:16777215,depthTest:!1,depthWrite:!1,transparent:!0,toneMapped:!1}));A.add(de),de.renderOrder=9,A.renderOrder=10,A.visible=!1,s.add(A);function C(){!$&&a.isConnected&&a.clientHeight&&a.clientWidth&&($=requestAnimationFrame(Pe))}const fe=new ResizeObserver(()=>{const{clientWidth:e,clientHeight:o}=a;!e||!o||(r.aspect=e/o,r.updateProjectionMatrix(),f.setSize(e,o,!1),C())});fe.observe(a);function Pe(e){$=0;const o=U((e-te)/1e3,0,.05);if(te=e,q){let c=function(G,ie){G.quaternion.angleTo(ie)<8e-4?G.quaternion.copy(ie):(G.quaternion.slerp(ie,R),q=!0)};const R=1-Math.exp(-o/.034);q=!1,c(t,X);for(const G of h)c(G.node,G.target);se()}_&&(m.setFromObject(_).getCenter(A.position),T.set(0,N*1.13,0).lerp(A.position,.105));const g=(e-ce)/I;if(I&&g<1){const c=U(g,0,1);S.value=H.lerp(pe,v.value/100,c*c*(3-2*c))}else S.value=Math.max(0,v.value/100),I=0;if(Math.abs(W)>.02){const c=Math.exp(-o/.105);j+=W*.105*(1-c),E=j,W*=c}else W=0;const d=1-Math.exp(-o/.092),P=_?.93:1;j+=be(E-j)*d,Y.lerp(T,d),V+=(P-V)*d;const F=_e(Math.max(n?1.11:1.155,(n?1.02:1.12)/r.aspect)*V);r.position.copy(D).multiplyScalar(F).add(Y),r.lookAt(Y);const O=ae.frame(e,J);a.classList.toggle("materializing",O),f.render(s,r),a.classList.add("ready"),(O||q||I||W||Math.abs(be(E-j))>4e-4||Y.distanceTo(T)>5e-5||Math.abs(V-P)>4e-4)&&C()}return{theme(e){l.theme(e),w.material.uniforms.night.value=Number(e),C()},reveal(e){ae.play(e),C()},pose(e){if(!e)return;const{jointNames:o,positionRad:g,orientationXyzw:d}=e;if(!Array.isArray(d)||d.length!==4||!d.every(Number.isFinite)||!Array.isArray(o)||o.length!==g?.length)return;const P=d.reduce((c,R)=>c+R*R,0);if(P<.5||P>1.5)return;const F=h.map(c=>g[o.indexOf(c.name)]);if(!F.every(Number.isFinite))return;const O=new ge(d[0],d[2],-d[1],d[3]).normalize();Math.abs(X.dot(O))>.999999999&&h.every((c,R)=>c.last===F[R])||(X.copy(O),h.forEach((c,R)=>{c.last=F[R]}),h.forEach((c,R)=>c.target.setFromAxisAngle(c.axis,F[R]).premultiply(c.rest).normalize()),q=!0,C())},battery(e){const o=typeof e=="number"&&Number.isFinite(e)?U(e,0,100):-1;n||v.value===o||(ce=performance.now(),pe=o<0?0:S.value,I=o<0?0:v.value<0?1e3:360,v.value=o,C())},focus(e){_&&Q&&(_.material=Q),_=e&&i.servoCasings[e]?M(i.servoCasings[e]):void 0,A.visible=!!_,W=0,_?(Q=_.material,_.material=oe,new ue().setFromObject(_).getCenter(p),E=Math.hypot(p.x,p.z)>.013?Math.atan2(p.z,p.x):Z):(T.set(0,N,0),E=Z),C()},turn(e,o){j+=e,E=j,W=U(o,-4,4),te=performance.now(),C()},dispose(){fe.disconnect(),cancelAnimationFrame($),ae.dispose(),l.dispose(),Q?.dispose(),oe.dispose(),Me(s),f.dispose(),f.forceContextLoss()}}}export{et as mountDuck};
