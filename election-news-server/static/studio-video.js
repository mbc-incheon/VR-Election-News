import * as THREE from 'three';
export function attachWallVideo(display,renderer,camera,resultTexture){
 const $=id=>document.getElementById(id),video=$('wallVideo'),file=$('wallVideoFile'),status=$('wallVideoStatus'),play=$('wallVideoPlay'),back=$('wallVideoBack');
 const plane=new THREE.Mesh(new THREE.PlaneGeometry(15.2,7.2),new THREE.MeshBasicMaterial({color:'#ffffff'}));plane.position.copy(display.position);plane.position.z+=.025;plane.visible=false;display.parent.add(plane);
 let url=null,texture=null,active=false,pointer=null;
 const showResults=()=>{video.pause();active=false;plane.visible=false;display.material.map=resultTexture;display.material.color.set('#ffffff');display.material.needsUpdate=true;back.disabled=true;};
 const showVideo=()=>{if(!texture)return;active=true;plane.visible=true;display.material.map=null;display.material.color.set('#000000');display.material.needsUpdate=true;back.disabled=false;};
 const release=()=>{video.pause();video.removeAttribute('src');video.load();if(url)URL.revokeObjectURL(url);url=null;if(texture)texture.dispose();texture=null;plane.material.map=null;play.disabled=true;};
 const start=async()=>{showVideo();try{await video.play()}catch{status.textContent='영상이 준비됐습니다. 재생 버튼을 눌러 시작하세요.'}};
 file.onchange=()=>{const selected=file.files?.[0];if(!selected)return;
 if(!(selected.type.startsWith('video/')||/\.(mp4|webm|mov|m4v|ogv)$/i.test(selected.name))){status.textContent='동영상 파일을 선택하세요. MP4·WebM을 권장합니다.';file.value='';return}
 showResults();release();url=URL.createObjectURL(selected);video.src=url;video.hidden=false;status.textContent=selected.name+' · 불러오는 중';video.load();
 };
 video.onloadedmetadata=()=>{if(!url||!video.videoWidth||!video.videoHeight)return;const ratio=video.videoWidth/video.videoHeight,wall=15.2/7.2;plane.scale.set(ratio>wall?1:ratio/wall,ratio>wall?wall/ratio:1,1);texture=new THREE.VideoTexture(video);texture.colorSpace=THREE.SRGBColorSpace;plane.material.map=texture;plane.material.needsUpdate=true;play.disabled=false;status.textContent=file.files?.[0]?.name||'선택한 영상';start();};
 video.onplay=()=>{showVideo();play.textContent='일시정지';status.textContent=(file.files?.[0]?.name||'선택한 영상')+' · 재생 중';};
 video.onpause=()=>{play.textContent='재생';if(active&&!video.ended)status.textContent=(file.files?.[0]?.name||'선택한 영상')+' · 일시정지';};
 video.onended=()=>{play.textContent='다시 재생';status.textContent='재생이 끝났습니다. 다시 재생하거나 개표 화면으로 돌아가세요.';};
 video.onerror=()=>{if(!url)return;showResults();release();video.hidden=true;status.textContent='이 영상 형식이나 코덱을 재생할 수 없습니다. H.264 MP4 또는 WebM 파일을 선택하세요.';};
 play.onclick=()=>{if(!texture)return;if(video.paused||!active)start();else video.pause();};back.onclick=()=>{showResults();status.textContent='중앙 월을 개표 화면으로 전환했습니다. 재생을 누르면 영상으로 돌아갑니다.';};
 const ray=new THREE.Raycaster(),point=new THREE.Vector2();renderer.domElement.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY,button:e.button}});
 renderer.domElement.addEventListener('pointerup',e=>{if(!pointer||pointer.button!==0||Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>5){pointer=null;return}pointer=null;const bounds=renderer.domElement.getBoundingClientRect();point.set((e.clientX-bounds.left)/bounds.width*2-1,-(e.clientY-bounds.top)/bounds.height*2+1);ray.setFromCamera(point,camera);if(!ray.intersectObject(display).length)return;if(!texture)file.click();else play.click();});
 window.addEventListener('pagehide',()=>{showResults();release();plane.geometry.dispose();plane.material.dispose();},{once:true});
 return {showResults};
}
