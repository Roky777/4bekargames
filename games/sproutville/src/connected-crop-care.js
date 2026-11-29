// Optional shared work. Helpers finish every row without requiring a child to wait or rescue it.
export function cropWork(j){
 if(!j||j.kind!=='field'||!['tomato','carrot'].includes(j.crop))return null;
 if(!j.care||j.care.version!==1)j.care={version:1,done:[],helped:0};
 j.care.done=Array.from({length:Math.max(1,Math.min(6,j.quantity||3))},(_,i)=>!!j.care.done?.[i]);
 j.care.helped=Math.max(0,Math.min(6,Math.floor(Number(j.care.helped)||0)));
 return j.care;
}
export function careKind(j){return j?.crop==='tomato'?'support':j?.crop==='carrot'?'weed':null;}
export function canJoinCrop(j){return !!j&&!j.manual&&j.elapsed>=j.duration*.25&&j.elapsed<j.duration*.86&&!!careKind(j);}
export function helpCrop(j,index,kind){
 const care=cropWork(j);if(!care||!canJoinCrop(j)||kind!==careKind(j)||!Number.isInteger(index)||index<0||index>=care.done.length||care.done[index])return false;
 care.done[index]=true;care.helped++;j.elapsed=Math.min(j.duration-.25,j.elapsed+j.duration*.055);return true;
}
export function tendCrop(j){
 const care=cropWork(j);if(!care||j.manual)return false;let changed=false;
 for(let i=0;i<care.done.length;i++)if(j.elapsed>=j.duration*(.58+i*.065)&&!care.done[i]){care.done[i]=true;changed=true;}
 return changed;
}
export function cropPosition(a,index,quantity=3){
 const positions=quantity<=3?[[-85,-8],[0,30],[85,-8]]:[[-88,-5],[82,-5],[-88,70],[82,70],[0,45],[0,85]];
 const v=positions[index%positions.length];return{x:a.x+v[0],y:a.y+v[1]};
}
export function carePosition(a,index,j){const p=cropPosition(a,index,j.quantity);return careKind(j)==='weed'?{x:p.x+40,y:p.y+8}:p;}
export function canPullCarrot(start,end){return start.y-end.y>=55&&Math.abs(start.x-end.x)<95;}
