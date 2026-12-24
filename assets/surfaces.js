// Shaded height fields. Draw the back facets first and interpolate isolines
// on each small quadrilateral. Every surface sample uses the analytic model.
function paintSurfaces(ctx, count, energy, project, colors, ySpan=2, lightAngle=0) {
  const n=44, cells=[];
  const palettes=colors.map(hex=>hex.slice(1).match(/../g).map(c=>parseInt(c,16)));
  const light=[-.52*Math.cos(lightAngle)+.44*Math.sin(lightAngle),
               .52*Math.sin(lightAngle)+.44*Math.cos(lightAngle),.73];
  for(let state=0;state<count;state++){
    let previous;
    for(let i=0;i<=n;i++){
      const x=4*i/n-2,row=[];
      for(let j=0;j<=n;j++){
        const y=ySpan*(2*j/n-1),z=energy(state,x,y);
        row.push([...project([x,y,z]),z]);
        if(!i||!j) continue;
        const a=previous[j-1],b=row[j-1],c=row[j],d=previous[j];
        const dx=(a[3]+d[3]-b[3]-c[3])*n/8;
        const dy=(a[3]+b[3]-c[3]-d[3])*n/(4*ySpan);
        const normal=Math.hypot(dx,dy,1);
        const diffuse=(dx*light[0]+dy*light[1]+light[2])/normal;
        const intensity=.66+.32*diffuse;
        const specular=55*Math.pow(Math.max(0,diffuse),12);
        const rgb=palettes[state].map(v=>Math.round(v*intensity+specular)).join(',');
        cells.push({points:[a,b,c,d],depth:a[2]+b[2]+c[2]+d[2],rgb,i,j});
      }
      previous=row;
    }
  }
  cells.sort((a,b)=>b.depth-a.depth);
  ctx.save();
  ctx.lineJoin='round';
  ctx.setLineDash([]);
  for(const {points:q,rgb,i,j} of cells){
    ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);
    for(let k=1;k<4;k++)ctx.lineTo(q[k][0],q[k][1]);
    ctx.closePath();
    ctx.fillStyle='rgba('+rgb+',.77)';ctx.fill();
    ctx.lineWidth=.65;ctx.strokeStyle='rgba('+rgb+',.48)';ctx.stroke();
    const alt=q.map(v=>v[3]);
    const low=Math.min(...alt),high=Math.max(...alt);
    ctx.beginPath();
    for(let level=Math.ceil(low*2)/2;level<=high;level+=.5){
      let crossing=0;
      for(let k=0;k<4;k++){
        const a=q[k],b=q[(k+1)%4];
        if((a[3]<level)===(b[3]<level))continue;
        const f=(level-a[3])/(b[3]-a[3]);
        const x=a[0]+f*(b[0]-a[0]),y=a[1]+f*(b[1]-a[1]);
        if(crossing++%2===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
    }
    ctx.strokeStyle='rgba(247,252,255,.38)';ctx.lineWidth=.65;ctx.stroke();
    if(i===1||j===1||i===n||j===n){
      ctx.beginPath();
      for(const [k,edge] of [i===1,j===1,i===n,j===n].entries()){
        if(!edge)continue;
        const a=q[(k+3)%4],b=q[k];
        ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);
      }
      ctx.strokeStyle='rgba(234,251,255,.75)';ctx.lineWidth=.8;ctx.stroke();
    }
  }
  ctx.restore();
}
