const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const nodes=new Map(),events={},revoked=[];let textureDisposals=0;
function node(id){if(!nodes.has(id))nodes.set(id,{disabled:true,hidden:true,textContent:'',files:[],paused:true,videoWidth:1920,videoHeight:1080,load(){},removeAttribute(){},pause(){this.paused=true;this.onpause?.()},async play(){this.paused=false;this.onplay?.()},click(){this.onclick?.()}});return nodes.get(id)}
class Material{constructor(options){Object.assign(this,options);this.color={set(){}}}dispose(){}}
class Mesh{constructor(g,m){this.geometry=g;this.material=m;this.position={z:0,copy(){}};this.scale={set(x,y){this.x=x;this.y=y}}}}
const context=vm.createContext({document:{getElementById:node},window:{addEventListener:(k,v)=>events[k]=v},URL:{createObjectURL:()=> 'blob:test',revokeObjectURL:u=>revoked.push(u)},THREE:{Mesh,PlaneGeometry:class{dispose(){}},MeshBasicMaterial:Material,VideoTexture:class{dispose(){textureDisposals++}},Raycaster:class{},Vector2:class{},SRGBColorSpace:'srgb'},Math});
const source=fs.readFileSync('election-news-server/static/studio-video.js','utf8').replace(/^import .*;\r?\n/gm,'').replace('export function','function');vm.runInContext(source,context);
const display={position:{},material:{color:{set(){}}},parent:{add(m){this.plane=m}}};const result={id:'result'};context.attachWallVideo(display,{domElement:{addEventListener(){}}},{},result);
(async()=>{const file=node('wallVideoFile'),video=node('wallVideo');file.files=[{name:'sample.mp4',type:'video/mp4'}];file.onchange();video.onloadedmetadata();await Promise.resolve();assert.equal(video.paused,false);assert.equal(display.parent.plane.visible,true);assert(Math.abs(display.parent.plane.scale.x-(16/9)/(15.2/7.2))<1e-6);node('wallVideoBack').onclick();assert.equal(video.paused,true);assert.equal(display.material.map,result);assert.equal(display.parent.plane.visible,false);node('wallVideoPlay').onclick();await Promise.resolve();assert.equal(video.paused,false);
assert.match(node('wallVideoStatus').textContent,/재생 중/);
node('wallVideoPlay').onclick();
assert.match(node('wallVideoStatus').textContent,/일시정지/);
node('wallVideoBack').onclick();
video.onpause();
assert.match(node('wallVideoStatus').textContent,/개표 화면/);
file.onchange();assert.equal(textureDisposals,1);assert.deepEqual(revoked,['blob:test']);video.onerror();assert.equal(display.material.map,result);assert.equal(node('wallVideoPlay').disabled,true);assert(node('wallVideoStatus').textContent.includes('코덱'));events.pagehide();console.log('Verified wall video playback, aspect fit, results restore, resource release and decode failure.');})();
