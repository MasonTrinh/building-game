// One entry per picture. `map` is GLSL that adds shapes to r.
const ground = 'float g=p.y+.12*noise(p.xz*.6)-.06;';
export const SCENES = {
  characters: {
    skyTop: '#6fa7c9', skyLow: '#f3dcc0', ground: '#8fa45d', fog: .012,
    camera: {target: [-.55, 1.15, 0], distance: 7.6, yaw: 0, pitch: 0.1, lens: 1.95},
    map: `r=vec2(p.y,GROUND);r=add(r,hills(p,-19.));r=add(r,grass(p,.35,.3));
      r=add(r,slime(p-vec3(-1.05,0,1.2),CAM,.92,-.15,0.));r=add(r,slime(p-vec3(1.05,0,1.2),LAM,.86,.15,0.));
      r=add(r,healer(p-vec3(3.25,0,-.3),1.12,.3,0.));
      r=add(r,slime(p-vec3(-3.3,0,.2),PLUM,1.15,-.3,1.));
      r=add(r,toad(p-vec3(-5.1,0,-1.7),1.1,-.4));r=add(r,rock(p-vec3(5.6,.4,-1.4),vec3(.7,.7,.6),1.));`
  },
  village: {
    skyTop: '#5f9cc4', skyLow: '#ffe0b0', ground: '#7ea04b', roof: '#d0643f', orb: '#ffd27a', fog: .018, sun: [.6, .55, .5], sunColor: '#ffe2b8', lamp: [0, 3.6, -2.2, 3],
    camera: {target: [-.1, 1.5, -1.6], distance: 10.2, yaw: 0.1, pitch: 0.2, lens: 1.9},
    map: `${ground}float river=abs(p.x+2.9+.7*sin(p.z*.35))-.62;g+=.34*smoothstep(.35,-.2,river);r=vec2(g*.8,GROUND);r=add(r,vec2(max(p.y+.1,river-.1),WATER));
      r=add(r,hills(p,-24.));if(river>.35)r=add(r,grass(p,.3,.35));r=add(r,tree(p-vec3(8.3,0,-6.),1.,2.));r=add(r,tree(p-vec3(-9.3,0,-7.),1.1,4.));
      r=add(r,house(p-vec3(-5.7,0,-2.4),1.2,-.55));r=add(r,house(p-vec3(4.7,0,-3.),1.35,.45));r=add(r,house(p-vec3(1.5,.05,-7.6),1.5,.1));r=add(r,house(p-vec3(-4.6,.05,-8.4),1.3,-.3));
      r=add(r,vec2(cone(p-vec3(0,0,-2.2),2.9,.34,.13),STONE));r=add(r,vec2(ball(p-vec3(0,3.5,-2.2),.52),LIGHT));r=add(r,vec2(tube(p-vec3(0,.1,-2.2),.14,.95),STONE));
      r=add(r,slime(p-vec3(-.95,0,3.1),CAM,.72,2.8,0.));r=add(r,slime(p-vec3(.75,0,3.3),LAM,.68,-2.9,0.));
      r=add(r,slime(p-vec3(2.5,0,.2),GLASS,.7,.3,1.));r=add(r,slime(p-vec3(3.7,0,1.2),GLASS,.56,.2,1.));r=add(r,slime(p-vec3(-1.5,0,-.4),PLUM,.8,-.2,1.));`
  },
  river: {
    skyTop: '#3f87ad', skyLow: '#e4f0dc', ground: '#6f9b4d', orb: '#6fe6ff', fog: .016,
    camera: {target: [0, 1.55, -1.2], distance: 10.2, yaw: -0.24, pitch: 0.17, lens: 1.75},
    map: `float bank=smoothstep(2.1,2.9,abs(p.x));float low=p.y+1.25-1.3*bank-.12*noise(p.xz)*bank;r=vec2(low*.5,GROUND);
      float cliff=box(p-vec3(0,2.2,-7.3),vec3(26.,3.7+.7*sin(p.x*.5),2.),.5)+.3*sin(p.x*1.1)*sin(p.y*1.3+p.x*.4);r=add(r,vec2(cliff*.6,STONE));
      float fall=box(p-vec3(0,2.1,-5.05),vec3(1.9,3.6,.3),.2)+.07*sin(p.x*11.);r=add(r,vec2(fall*.6,FOAM));
      float sheet=max(length((p.xz-vec2(0,-2.7))*vec2(1.,1.25))-2.5+.25*sin(atan(p.x,p.z+2.7)*5.),abs(p.y+1.02)-.17+.05*sin(p.x*3.)*sin(p.z*4.));r=add(r,vec2(sheet*.6,WATER));if(abs(p.x)>3.1)r=add(r,grass(p-vec3(0,.05,0),.4,.3));r=add(r,rock(p-vec3(2.7,-.2,-2.3),vec3(.6,.6,.5),2.));r=add(r,rock(p-vec3(-2.6,-.2,-3.7),vec3(.7,.8,.5),5.));
      for(int i=0;i<6;i++){float f=float(i);vec3 q=p-vec3(sin(f*2.3)*1.5,-.1+.42*f*hash(vec2(f,2.)),-2.6+.5*sin(f*4.1));r=add(r,vec2(egg(q,vec3(.1,.17,.1)*(1.+hash(vec2(f,7.)))),WATER));}
      r=add(r,slime(p-vec3(-3.5,.05,1.2),CAM,.95,-.5,0.));r=add(r,orb(p-vec3(-3.5,.42,1.2),.25));
      r=add(r,slime(p-vec3(.35,-1.22,.7),LAM,.72,-.5,0.));r=add(r,tree(p-vec3(6.,0,-2.6),.85,1.));r=add(r,tree(p-vec3(-6.7,0,-2.8),.95,3.));`
  },
  gorge: {
    skyTop: '#7b6bb0', skyLow: '#ffc9a3', ground: '#a8804f', orb: '#ffb35c', fog: .017, sun: [-.6, .5, .5], sunColor: '#ffd3a6',
    camera: {target: [.4, 1.75, -.6], distance: 10.8, yaw: 0.16, pitch: 0.14, lens: 1.72},
    map: `float wall=min(box(p-vec3(-8.2,-3.,-2.),vec3(4.,3.1,8.),.5),box(p-vec3(8.4,-3.,-2.),vec3(4.,3.1,8.),.5))+.18*sin(p.y*2.1)*sin(p.z*1.6+p.x);r=vec2(wall*.6,GROUND);
      r=add(r,vec2(egg(p-vec3(-11.,-3.,-24.),vec3(8.,12.,5.))*.8,STONE));r=add(r,vec2(egg(p-vec3(9.,-3.,-27.),vec3(9.,15.,5.))*.8,STONE));vec2 k=grass(p-vec3(0,.1,0),.25,.2);k.x=max(k.x,max(4.9-abs(p.x),max(-p.z-9.,abs(p.x)-11.5)));r=add(r,k);
      r=add(r,rock(p-vec3(-2.9,.1,-.6),vec3(.95,.38,.85),1.));r=add(r,rock(p-vec3(-.6,1.,-1.2),vec3(.85,.42,.8),2.));r=add(r,rock(p-vec3(1.9,1.5,-.7),vec3(1.,.42,.8),4.));
      r=add(r,rock(p-vec3(-1.6,4.3,-4.),vec3(1.2,.8,1.),5.));r=add(r,rock(p-vec3(4.2,4.7,-5.),vec3(1.5,.9,1.1),3.));r=add(r,rock(p-vec3(-5.6,5.,-6.),vec3(1.,.6,.9),7.));
      r=add(r,slime(p-vec3(-5.,.1,1.2),CAM,.95,-.5,0.));r=add(r,orb(p-vec3(-5.,.5,1.2),.25));r=add(r,slime(p-vec3(-.6,1.44,-1.),LAM,.62,-.3,0.));
      r=add(r,toad(p-vec3(5.9,.12,.6),1.25,.5));r=add(r,vec2(stick(p,vec3(7.6,0,-.4),vec3(7.6,2.6,-.4),.09),WOOD));r=add(r,vec2(box(p-vec3(7.45,2.2,-.3),vec3(.8,.32,.07),.05),PAPER));`
  },
  forest: {
    skyTop: '#0d1830', skyLow: '#2b4358', ground: '#2c4a3c', orb: '#ffe58a', fog: .045, sun: [-.4, .8, -.3], sunColor: '#5d7ba6', lamp: [-.95, 1.5, 1.7, 9],
    camera: {target: [0, 1.75, .3], distance: 7.6, yaw: 0.08, pitch: 0.08, lens: 1.6},
    map: `${ground}r=vec2(g*.85,GROUND);r=add(r,grass(p,.55,.12));
      r=add(r,tree(p-vec3(-4.3,0,-1.),1.05,1.));r=add(r,tree(p-vec3(3.7,0,-2.2),1.15,4.));r=add(r,tree(p-vec3(-1.6,0,-5.6),1.25,2.));r=add(r,tree(p-vec3(6.4,0,.6),1.,5.));r=add(r,tree(p-vec3(1.6,0,-8.),1.2,6.));r=add(r,tree(p-vec3(-7.4,0,-4.6),1.15,7.));
      for(int i=0;i<5;i++){float f=float(i);vec3 q=p-vec3(-3.4+f*1.75,2.5+.5*sin(f*2.),-1.5-.5*cos(f*3.));r=add(r,vec2(stick(q,vec3(0,.2,0),vec3(0,2.6,0),.012),WOOD));r=add(r,vec2(egg(q,vec3(.2,.26,.2)),GLASS));}
      r=add(r,slime(p-vec3(-.95,0,1.7),CAM,.85,-.2,0.));r=add(r,orb(p-vec3(-.95,.42,1.7),.25));r=add(r,slime(p-vec3(1.15,0,1.2),LAM,.78,.35,0.));`
  },
  clinic: {
    skyTop: '#4d4250', skyLow: '#c79a6b', ground: '#6b4a34', orb: '#c9a2ff', fog: .012, sun: [.35, .7, .75], sunColor: '#ffd9a8', lamp: [1.7, 2.4, .6, 4],
    camera: {target: [.75, 1.75, -1.2], distance: 7.4, yaw: -0.1, pitch: 0.16, lens: 1.7},
    map: `r=vec2(p.y,WOOD);r=add(r,vec2(4.2+p.z,WALL));
      for(int k=0;k<3;k++){float y=1.15+float(k)*1.15;r=add(r,vec2(box(p-vec3(-1.6,y,-3.75),vec3(4.3,.07,.42),.03),WOOD));vec3 q=p-vec3(0,y+.07,-3.7);float i=clamp(floor(q.x/.95+.5),-6.,2.);q.x-=i*.95;if(hash(vec2(i,float(k)))>.28)r=add(r,jar(q,.72));}
      r=add(r,vec2(box(p-vec3(1.6,1.,.0),vec3(1.55,.09,.8),.05),WOOD));vec3 t=vec3(abs(p.x-1.6),p.y,abs(p.z))-vec3(1.3,.5,.6);r=add(r,vec2(box(t,vec3(.09,.5,.09),.03),WOOD));
      vec3 b=p-vec3(1.5,1.17,.1);b.yz=rot(-.12)*b.yz;b.xy=rot(.0)*b.xy;float page=box(vec3(abs(b.x)-.44,b.y-.05*sin(abs(b.x)*3.6),b.z),vec3(.43,.05,.52),.02);r=add(r,vec2(page*.8,PAPER));
      vec3 c=vec3(abs(b.x)-.44,b.y-.11,mod(b.z+.06,.12)-.06);if(abs(b.z)<.4&&b.x<0.)r=add(r,vec2(box(c,vec3(.3,.012,.014),.004),DARK));
      r=add(r,vec2(egg(p-vec3(2.75,1.35,-.1),vec3(.2,.27,.2)),LIGHT));
      r=add(r,slime(p-vec3(-.75,0,1.),CAM,.92,-.6,0.));r=add(r,slime(p-vec3(3.7,0,1.),LAM,.88,.8,0.));
      r=add(r,vec2(max(cone(p-vec3(3.9,2.4,-3.2),.75,.5,.18),-cone(p-vec3(3.9,2.3,-3.2),.7,.42,.12)),BRASS));r=add(r,vec2(stick(p,vec3(3.9,3.1,-3.2),vec3(3.9,5.4,-3.2),.02),DARK));`
  },
  lower: {
    skyTop: '#2f3f5c', skyLow: '#a9bccb', ground: '#6d7f86', roof: '#54708a', orb: '#ffffff', fog: .034, sun: [-.5, .6, .35], sunColor: '#d5e4f2',
    camera: {target: [0, 1.2, -1], distance: 8.4, yaw: -0.06, pitch: 0.2, lens: 1.7},
    map: `${ground}r=vec2(g*.85,GROUND);r=add(r,hills(p,-24.));r=add(r,grass(p,.12,0.));
      r=add(r,vec2(cone(p-vec3(2.6,0,-6.),2.9,.34,.13),STONE));r=add(r,vec2(ball(p-vec3(2.6,3.4,-6.),.5),GLASS));
      r=add(r,house(p-vec3(-5.2,0,-3.6),1.25,-.45));r=add(r,house(p-vec3(5.3,0,-4.),1.35,.4));r=add(r,house(p-vec3(.2,0,-9.),1.5,0.));
      for(int i=0;i<9;i++){float f=float(i);vec3 q=p-vec3(-4.+1.02*f+.3*sin(f*5.),0.,-1.7-1.5*hash(vec2(f,3.)));r=add(r,slime(q,GLASS,.46+.24*hash(vec2(f,1.)),.5*sin(f*3.),1.));}
      r=add(r,slime(p-vec3(-.9,0,3.),LAM,.8,2.75,0.));r=add(r,slime(p-vec3(1.7,0,3.7),CAM,.82,-2.7,0.));`
  },
  reveal: {
    skyTop: '#433a72', skyLow: '#f0b9a0', ground: '#7d7468', orb: '#d7b6ff', fog: .016, sun: [-.45, .55, .6], sunColor: '#ffdcc4', lamp: [0, 2.2, 1.6, 2],
    camera: {target: [0, 1.75, -.6], distance: 7.4, yaw: 0.05, pitch: 0.09, lens: 1.7},
    map: `${ground}r=vec2(g*.85,GROUND);
      float cliff=box(p-vec3(0,3.,-7.),vec3(28.,6.+.8*sin(p.x*.45),2.),.5)+.35*sin(p.x*1.1+1.)*sin(p.y*.9+p.x*.3);r=add(r,vec2(cliff*.6,STONE));r=add(r,grass(p,.16,.1));r=add(r,rock(p-vec3(-3.4,.2,-3.6),vec3(.9,.8,.6),2.));r=add(r,rock(p-vec3(3.6,.2,-3.8),vec3(1.,.6,.6),6.));
      float fall=box(p-vec3(0,3.6,-4.7),vec3(2.5,5.4,.35),.2)+.08*sin(p.x*9.);r=add(r,vec2(fall*.6,FOAM));
      r=add(r,healer(p-vec3(0,0,-.5),1.3,0.,1.));r=add(r,orb(p-vec3(0,1.,-.35),.2));
      r=add(r,slime(p-vec3(-2.5,0,1.5),CAM,.86,2.2,0.));r=add(r,slime(p-vec3(2.5,0,1.6),LAM,.8,-2.2,0.));
      r=add(r,slime(p-vec3(-4.6,0,-1.6),GLASS,.7,-.5,1.));r=add(r,slime(p-vec3(4.7,0,-1.9),GLASS,.62,.5,1.));`
  }
};
