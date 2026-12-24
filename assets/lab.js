(() => {
  'use strict';
  const M=PhotoModels, $=id=>document.getElementById(id);
  const blue='#83c7ff', gold='#efc96c', purple='#d3a3fa', mint='#64e7ce';
  const names=['S₀','S₁','T₁'], colors=[blue,gold,purple];
  let mode='ci', p, yaw=-0.65, pitch=.55, drag=null;
  const fmt=(v,d=2)=>Number(Math.abs(v)<.0000001?0:v).toFixed(d);
  const presets={
    ci:{Peaked:{},Sloped:{tilt:1.4},Gapped:{delta:.35},Anisotropic:{a:.6,b:1.4,tilt:.8,heading:30}},
    wells:{Default:{},'Same geometry':{x1:-1},'Wider S₁':{k1:.16,l1:.16}},
    rates:{Default:{},'Faster emission':{kr:3},'More internal conversion':{kic:2.6}}
  };
  const axes=[['angle','Cut θ',0,360,1,'°'],['probe','Position s',-2,2,.01]];
  const fields={
    ci:[['tilt','Tilt t',0,2,.01],['heading','Heading φ',0,360,1,'°'],['delta','Half-gap δ',0,1,.01],
        ['a','Splitting a · g axis',.2,2,.05],['b','Splitting b · h axis',.2,2,.05],
        ['curvature','Curvature c',0,.8,.01],['origin','Centre E₀',-2,5,.1],...axes],
    rates:[['kr','Radiative kᵣ',.1,5,.1],['kic','Internal conversion kᵢ꜀',0,5,.1],['kisc','Intersystem crossing kᵢₛ꜀',0,5,.1],['time','Time',0,30,.1,' ns']],
    wells:axes
  };
  function math(el,formula) {
    if(window.katex) katex.render(formula,el,{displayMode:true,throwOnError:false,trust:false});
    else el.textContent=formula;
  }
  document.querySelectorAll('[data-eq]').forEach(el=>math(el,el.dataset.eq));

  function slider(parent,[key,label,min,max,step,suffix='']){
    const row=document.createElement('div');
    row.className='control';
    row.innerHTML='<label for="param-'+key+'">'+label+'</label><output for="param-'+key+'"></output><input type="range" id="param-'+key+'">';
    const el=row.querySelector('input');
    Object.assign(el,{min,max,step,value:p[key]});
    function value(){
      row.querySelector('output').value=fmt(p[key],step===1?0:2)+suffix;
      el.setAttribute('aria-valuetext',label+' '+row.querySelector('output').value);
    }
    el.oninput=()=>{
      p[key]=Number(el.value);
      value();
      if(!['probe','angle','time'].includes(key))
        document.querySelectorAll('#presets button').forEach(btn=>btn.setAttribute('aria-pressed','false'));
      render();
    };
    value();
    parent.append(row);
  }
  function load(name, preset=Object.keys(presets[name])[0]){
    mode=name;
    p={...M[mode],...presets[mode][preset]};
    document.querySelectorAll('[data-lab]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.lab===mode));
    $('mesh').hidden=mode==='rates';
    $('visual').className=mode==='rates'?'rates':'';
    $('presets').replaceChildren();
    for(const key of Object.keys(presets[mode])){
      const b=document.createElement('button');
      b.textContent=key;
      b.setAttribute('aria-pressed',key===preset);
      b.onclick=()=>load(mode,key);
      $('presets').append(b);
    }
    const panel=$('controls');
    panel.replaceChildren();
    fields[mode].forEach(field=>slider(panel,field));
    if(mode==='wells') names.forEach((name,i)=>{
      const group=document.createElement('details');
      group.open=i===1;
      group.innerHTML='<summary>'+name+' · '+['Ground singlet','Excited singlet','Triplet'][i]+'</summary>';
      [['e','Minimum energy',-1,5,.05],['x','Minimum x',-1.5,1.5,.05],['k','Coefficient x',.05,.85,.01],['l','Coefficient y',.05,.85,.01]]
        .forEach(([key,...rest])=>slider(group,[key+i,...rest]));
      panel.append(group);
    });
    const note=document.createElement('p');
    note.textContent={
      ci:'Heading turns the tilt. Cut rotates the line sampled in the graph. Position moves the white points along that line.',
      wells:'Open a state to adjust its minimum and curvature. The vertical gaps use the singlet minima on the x axis.',
      rates:'Rates are in 10⁸ s⁻¹. Time moves the marker in nanoseconds. The dashed line shows the remaining excited population.'
    }[mode];
    panel.append(note);
    $('units').textContent=mode==='rates'?'Fraction · time in ns':'Energy · arbitrary units';
    $('slice-note').textContent=mode==='rates'?'White dashed · excited     Gold · photons     Blue · internal conversion     Purple · triplet':'Energy along the highlighted cut';
    $('slice').querySelector('canvas').setAttribute('aria-label',$('slice-note').textContent);
    render();
  }

  // Work in CSS pixels, with a separate high-DPI backing store.
  function drawing(id){
    const canvas=$(id).querySelector('canvas');
    const {width:w,height:h}=canvas.getBoundingClientRect(), scale=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*scale);
    canvas.height=Math.round(h*scale);
    const c=canvas.getContext('2d');
    c.scale(scale,scale);
    c.font='12px system-ui';
    function line(pts,color,weight=1,dash=[]){
      c.beginPath();
      pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
      c.strokeStyle=color;c.lineWidth=weight;c.setLineDash(dash);c.stroke();c.setLineDash([]);
    }
    function text(t,x,y,color='#c9d8ec',align='left'){
      c.textAlign=align;c.fillStyle=color;c.lineWidth=3;c.strokeStyle='#101e28c0';c.strokeText(t,x,y);c.fillText(t,x,y);
    }
    function point([x,y],color){
      c.beginPath();c.arc(x,y,4,0,2*Math.PI);
      c.fillStyle=color;c.fill();c.lineWidth=1.5;c.strokeStyle='#fff';c.stroke();
    }
    return {w,h,c,line,text,point};
  }
  const range=(n,a,b)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
  const E=(i,x,y)=>(mode==='ci'?M.cone:M.well)(p,i,x,y);
  const states=()=>mode==='ci'?[0,1]:[0,1,2];
  function surface(){
    const {w,h,c,line,point,text}=drawing('mesh');
    const grid=range(20,-2,2), all=states();
    const low=[], high=[];
    for(const i of all) for(const x of grid) for(const y of grid){
      const z=E(i,x,y);
      low.push(z);high.push(z);
    }
    const bottom=Math.min(...low),top=Math.max(...high),mid=(top+bottom)/2;
    const scale=Math.min((w-42)/5.8,(h-44)/(5.7*Math.sin(pitch)+3.3*Math.cos(pitch)));
    function project(x,y,z){
      const u=x*Math.cos(yaw)-y*Math.sin(yaw),v=x*Math.sin(yaw)+y*Math.cos(yaw);
      return [w/2+scale*u,h/2+scale*(v*Math.sin(pitch)-3.3*(z-mid)/(top-bottom)*Math.cos(pitch))];
    }
    paintSurfaces(c,all.length,E,([x,y,z])=>{
      const v=x*Math.sin(yaw)+y*Math.cos(yaw);
      return [...project(x,y,z),v*Math.cos(pitch)-3.3*(z-mid)/(top-bottom)*Math.sin(pitch)];
    },colors,2,yaw);
    for(const i of all){
      const pt=s=>{const [x,y]=M.cut(p,s);return project(x,y,E(i,x,y));};
      const track=range(100,-2,2).map(pt);
      line(track,'#101e28af',4);line(track,colors[i],2);
      point(pt(p.probe),colors[i]);
    }
    const axes=mode==='ci'?['g','h']:['x','y'];
    for(const [x,y,key] of [[2,0,axes[0]],[0,2,axes[1]]]){
      const tip=project(x,y,bottom);
      line([project(0,0,bottom),tip],'#b4c7e1',1,[3,3]);
      text(key,tip[0]+4,tip[1]+5);
    }
    text('3D  /  '+axes.join(' · '),14,22);
    text('−2',...project(...M.cut(p,-2),E(1,...M.cut(p,-2))),'#fff','right');
    text('+2',...project(...M.cut(p,2),E(1,...M.cut(p,2))),'#fff');
  }
  function graph(){
    const {w,h,line,point,text}=drawing('slice');
    const rates=mode==='rates',min=rates?0:-2,max=rates?30:2;
    const probe=rates?p.time:p.probe;
    const xs=range(180,min,max);
    function series(x){
      if(!rates) return states().map(i=>E(i,...M.cut(p,x)));
      const pop=M.kinetics({...p,time:x}).population;
      const lost=(1-pop)/(p.kr+p.kic+p.kisc);
      return [p.kic*lost,p.kr*lost,p.kisc*lost,pop];
    }
    const ys=xs.map(series), limits=ys.flat();
    const low=rates?0:Math.floor(Math.min(...limits)*2)/2, high=rates?1:Math.ceil(Math.max(...limits)*2)/2;
    const X=x=>46+(w-68)*(x-min)/(max-min);
    const Y=y=>h-36-(h-78)*(y-low)/(high-low);
    for(const y of range(4,low,high)){
      line([[X(min),Y(y)],[X(max),Y(y)]],'#354962');
      text(fmt(y,rates?2:((high-low)%2?2:1)),37,Y(y)+4,undefined,'right');
    }
    for(const x of range(rates?5:4,min,max))text(x,X(x),h-16,undefined,'center');
    if(!rates)line([[X(0),Y(low)],[X(0),Y(high)]],'#8699b5',1,[3,4]);
    line([[X(probe),Y(low)],[X(probe),Y(high)]],mint,1.2);
    const values=series(probe);
    values.forEach((v,i)=>{
      const color=colors[i]||'#fff';
      line(xs.map((x,j)=>[X(x),Y(ys[j][i])]),color,2,i===3?[5,4]:[]);
      point([X(probe),Y(v)],color);
    });
    text(rates?'Fraction remaining and cumulative exits':'2D  /  E(s)  ·  '+p.angle+'°',14,22);
    if(!rates) states().forEach(i=>text(mode==='ci'?['E−','E+'][i]:names[i],w-24-(states().length-1-i)*33,22,colors[i],'center'));
    text(rates?'ns':'s',w-5,h-16,'#bdd1ed','right');
  }
  function render(){
    let data, explanation, formula, values, label;
    if(mode==='ci'){
      const info=M.classify(p),[g,h]=M.cut(p,p.probe);
      const lo=E(0,g,h), hi=E(1,g,h);
      label=info.label;
      data=[['E−',fmt(lo,3)],['E+',fmt(hi,3)],['Gap here',fmt(hi-lo,3)],['Minimum gap',fmt(2*p.delta,3)]];
      const slope=p.tilt*Math.cos(M.rad(p.angle-p.heading))+Math.hypot(p.a*Math.cos(M.rad(p.angle)),p.b*Math.sin(M.rad(p.angle)));
      explanation=p.delta>0?'The sheets stay apart everywhere. The gap at the origin is twice the half-gap. Tilt moves both sheets together.':
        ({'Peaked CI':'The upper sheet rises in every direction away from the origin.','Sloped CI':'At least one direction leads downhill on the upper sheet. Rotate the cut to find it.','Critical tilt':'One direction is flat to first order. The quadratic term controls the next change.'})[label]+
        ' Along positive s, the initial slope is '+fmt(slope,3)+'.';
      formula='E_{\\pm}='+fmt(p.origin)+'+'+fmt(p.curvature)+'s^2'+
        signed(p.tilt*Math.cos(M.rad(p.angle-p.heading)))+'s\\pm\\sqrt{'+fmt((p.a*Math.cos(M.rad(p.angle)))**2+(p.b*Math.sin(M.rad(p.angle)))**2,4)+'s^2+'+fmt(p.delta,2)+'^2}';
      values='g = '+fmt(g,3)+'  ·  h = '+fmt(h,3)+'  ·  '+(p.delta>0?'CI classification is disabled for a finite gap.':'Tilt ratio ρ = '+fmt(info.rho,4)+'  ·  threshold = 1');
    } else if(mode==='wells'){
      const gap=x=>E(1,x,0)-E(0,x,0), absorption=gap(p.x0), emission=gap(p.x1), triplet=E(2,p.x2,0)-E(0,p.x2,0);
      label='Singlet and triplet wells';
      data=[['S₁−S₀ at x₀',fmt(absorption,3)],['S₁−S₀ at x₁',fmt(emission,3)],['Difference',fmt(absorption-emission,3)],['T₁−S₀ at x₂',fmt(triplet,3)]];
      explanation=Math.min(absorption,emission,triplet)<=0?'A gap at a reference geometry is zero or negative. Keep the curve labels, but the usual absorption or emission interpretation no longer applies.':'The first two gaps give the absorption and fluorescence energies in this model. Their difference depends on the displacement and both singlet curvatures.';
      formula='E_i=e_i+k_i(x-x_i)^2+\\ell_i y^2';
      values='At s = '+fmt(p.probe)+'    ·    '+states().map(i=>names[i]+' = '+fmt(E(i,...M.cut(p,p.probe)),3)).join('    ·    ');
    } else {
      const k=M.kinetics(p);
      label='Competing first-order pathways';
      data=[['Lifetime',fmt(k.tau)+' ns'],['Radiative',fmt(k.radiative)+' ns'],['Photon yield',fmt(100*k.yield,1)+'%'],['Remaining',fmt(100*k.population,1)+'%']];
      explanation='Out of 100 initially excited molecules, the expected final number of emitted fluorescence photons is '+fmt(k.yield*100,1)+'. The other two pathways remove population without fluorescence.';
      formula='P(t)=\\exp(-'+fmt((p.kr+p.kic+p.kisc)/10,3)+'\\,t),\\quad t\\text{ in ns}';
      values='At '+fmt(p.time,1)+' ns   ·   '+['Photons','Internal conversion','Triplet'].map((name,i)=>name+' '+fmt(100*(1-k.population)*[p.kr,p.kic,p.kisc][i]/(p.kr+p.kic+p.kisc),1)+'%').join('   ·   ');
    }
    $('classification').textContent=label;
    $('numbers').innerHTML=data.map(([name,value])=>'<div><span>'+name+'</span><b>'+value+'</b></div>').join('');
    $('insight').textContent=explanation;
    $('values').textContent=values;
    math($('formula'),formula);
    if(mode!=='rates')surface();
    graph();
  }
  function signed(x){return (x<-.0000001?'-':'+')+fmt(Math.abs(x),4);}
  const canvas=$('mesh').querySelector('canvas');
  function rotate(dx,dy){
    yaw+=dx;pitch=Math.max(.1,Math.min(1.45,pitch+dy));surface();
  }
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{
    if(!drag)return;
    rotate((e.clientX-drag[0])*.01,(e.clientY-drag[1])*.01);
    drag=[e.clientX,e.clientY];
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  canvas.onkeydown=e=>{
    const v={ArrowUp:[0,.1],ArrowDown:[0,-.1],ArrowLeft:[-.1,0],ArrowRight:[.1,0]}[e.key];
    if(v){e.preventDefault();rotate(...v);}
  };
  $('camera').onclick=()=>{yaw=-.65;pitch=.55;surface();};
  $('reset').onclick=()=>load(mode);
  document.querySelectorAll('[data-lab]').forEach(btn=>btn.onclick=()=>load(btn.dataset.lab));
  load('ci');
  new ResizeObserver(()=>{if(mode!=='rates')surface();graph();}).observe(document.querySelector('.bench'));
})();
