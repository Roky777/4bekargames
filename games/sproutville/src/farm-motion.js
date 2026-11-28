// World distance drives both travel time and footfalls: no fast sliding on short legs.
export const VISITOR_SPEED=112;
export const ARRIVAL_PATH=[[570,1210],[440,1030],[435,730],[390,470]];
export const GATE_PATH=[[390,470],[435,730],[435,990],[435,1100],[350,1190]];
export function pathLength(points){return points.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0);}
export const ARRIVAL_SECONDS=pathLength(ARRIVAL_PATH)/VISITOR_SPEED;
export const GATE_SECONDS=pathLength(GATE_PATH)/VISITOR_SPEED;
export function travelPoint(distance,points){let left=Math.max(0,distance);for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);if(left<=length||i===points.length-1){const t=length?Math.min(1,left/length):1;return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,dx:b[0]-a[0],dy:b[1]-a[1],distance:Math.min(distance,pathLength(points))};}left-=length;}return{x:points[0][0],y:points[0][1],dx:0,dy:0,distance:0};}
export function pathPoint(t,points){return travelPoint(Math.max(0,Math.min(1,t))*pathLength(points),points);}
export function walkFrame(distance){return Math.floor(Math.max(0,distance)/11)%8;}
// Fixed cell geometry, consistent scale and a common ground line prevent frame jitter.
export function animationSprite(g,key,index,x,feet,size,anchor=.5){const img=g.art[key];if(!img)return;const w=img.width/4,h=img.height/2,c=g.ctx;const scale=size/h;c.drawImage(img,(index%4)*w+3,Math.floor(index/4)*h+3,w-6,h-6,x-w*scale*anchor,feet-size*.96,(w-6)*scale,(h-6)*scale);}
