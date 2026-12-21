import { SHAPES, calculateShape } from './geometry.js';

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const state={dimension:'2d',shape:'square',unit:'unit',functions:[{id:1,expr:'x^2',color:'#70d7e9',visible:true},{id:2,expr:'2*x + 1',color:'#f2b56b',visible:true}],nextFunction:3};
const colors=['#70d7e9','#f2b56b','#b6a0f6','#a8e7c1','#f18aa9','#e5d77d'];
let toastTimer;
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2400)}
function navigate(view){$$('.view').forEach(v=>v.classList.toggle('active',v.id===`view-${view}`));$$('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.view===view));const meta={home:['YOUR MATHEMATICS WORKSPACE','Explore. Calculate. Understand.'],geometry:['GEOMETRY WORKSPACE','Interactive geometry lab'],graph:['FUNCTION WORKSPACE','Graphing calculator']};$('#pageEyebrow').textContent=meta[view][0];$('#pageTitle').textContent=meta[view][1];$('#sidebar').classList.remove('open');if(view==='geometry')fitDiagram();if(view==='graph')setTimeout(renderPlot,40)}
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.view)));
$$('[data-open-view]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.openView)));
$('#mobileMenu').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));

// Geometry workspace
function currentShape(){return SHAPES[state.dimension].find(s=>s.id===state.shape)}
function renderShapeOptions(){const query=$('#shapeSearch').value.trim().toLowerCase();$('#shapeOptions').innerHTML=SHAPES[state.dimension].filter(s=>s.name.toLowerCase().includes(query)).map(s=>`<button class="shape-option ${s.id===state.shape?'active':''}" data-shape="${s.id}"><span class="shape-glyph">${s.glyph}</span><span>${s.name}</span></button>`).join('');$$('[data-shape]').forEach(b=>b.addEventListener('click',()=>{state.shape=b.dataset.shape;renderShapeOptions();renderGeometry()}))}
$$('[data-dimension]').forEach(b=>b.addEventListener('click',()=>{state.dimension=b.dataset.dimension;state.shape=SHAPES[state.dimension][0].id;$$('[data-dimension]').forEach(x=>x.classList.toggle('active',x===b));renderShapeOptions();renderGeometry()}));
$('#shapeSearch').addEventListener('input',renderShapeOptions);
$('#geometryUnit').addEventListener('change',()=>{state.unit=$('#geometryUnit').value;updateGeometry()});
$('#resetGeometry').addEventListener('click',()=>renderGeometry());
const symbols={side:'a',length:'l',width:'w',height:'h',base:'b',radius:'r',side1:'c',side2:'d',sideA:'a',sideB:'b',d1:'d₁',d2:'d₂'};
const symbol=(shape,key)=>shape.id==='parallelogram' && key==='side'?'a':symbols[key]||key;
function renderGeometry(){const shape=currentShape();$('#shapeDimensionLabel').textContent=state.dimension.toUpperCase()+' SHAPE';$('#shapeName').textContent=shape.name;$('#shapeDescription').textContent=shape.desc;$('#geometryInputs').innerHTML=(shape.id==='triangle'?'<label class="equal-sides"><input type="checkbox" id="equalSides"> All sides equal</label>':'')+shape.fields.map(([key,label])=>`<div class="field"><label for="dimension-${key}">${label}</label><input id="dimension-${key}" data-dimension-key="${key}" type="number" min="0.000001" step="any" placeholder="${symbol(shape,key)}" inputmode="decimal"></div>`).join('');const equal=$('#equalSides');
  function refresh(){
    if(equal){
      for(const key of ['b','c']){
        const input=$('#dimension-'+key);
        input.disabled=equal.checked;
        if(equal.checked)input.value=$('#dimension-a').value;
      }
    }
    updateGeometry();
  }
  if(equal)equal.onchange=refresh;
  $$('[data-dimension-key]').forEach(input=>input.addEventListener('input',refresh));
  refresh();
}
function readDimensions(){const values={};$$('[data-dimension-key]').forEach(input=>{values[input.dataset.dimensionKey]=input.value.trim()===''?NaN:Number(input.value)});return values}
function updateGeometry(){const shape=currentShape(),values=readDimensions();state.unit=$('#geometryUnit').value;const incomplete=Object.values(values).some(Number.isNaN);
  $('#shapeName').textContent=shape.name;
  try{
    const computed=calculateShape(shape.id,values);
    if(shape.id==='triangle' && values.a===values.b && values.b===values.c) $('#shapeName').textContent='Triangle · Equilateral';
    drawDiagram(shape,values);
    $('#geometryError').textContent='';$('#geometryResults').innerHTML=computed.results.map(([label,value,unit])=>`<div class="result-item"><span>${label}</span><strong>${formatNumber(value)}</strong><small>${unit.replace('unit',state.unit)}</small></div>`).join('');$('#geometrySteps').innerHTML=computed.explanations.map(({formula:step,metric},i)=>{return `<div class="step-row"><span class="step-num">${i+1}</span><div>${escapeHtml(step)}${metric?`<div class="formula-line">${escapeHtml(metric[0])} = ${formatNumber(metric[1])} ${metric[2].replace('unit',state.unit)}</div>`:''}</div></div>`}).join('')}catch(error){drawDiagram(shape);
  $('#geometryError').textContent=incomplete?'':error.message;$('#geometryResults').innerHTML='<div class="empty-result">Enter dimensions to calculate results.</div>';$('#geometrySteps').innerHTML='<div class="step-row"><span class="step-num">!</span><div>Complete the dimensions to see each formula and its result.</div></div>'}}
function formatNumber(n){if(Math.abs(n)<1e-10)return'0';return Number(n.toPrecision(5)).toLocaleString(undefined,{maximumFractionDigits:4})}
function escapeHtml(text){return String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function fitDiagram(){
  const svg=$('#geometryDiagram svg');
  if(!svg || !svg.clientWidth) return;
  const {x,y,width,height}=svg.getBBox();
  svg.setAttribute('viewBox',[x-16,y-16,width+32,height+32].join(' '));
}
new ResizeObserver(fitDiagram).observe($('#geometryDiagram'));
function drawDiagram(shape,values){
  const v=values || Object.fromEntries(shape.fields.map(([k,,n])=>[k,n]));
  const stroke='var(--cyan)',fill='var(--shape-fill)',dim='var(--green)';let graphic='';const line=(x1,y1,x2,y2,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="2.4" ${dash?`stroke-dasharray="${dash}"`:''}/>`;const txt=(x,y,t)=>`<text x="${x}" y="${y}" fill="${dim}" font-size="11" text-anchor="middle">${t}</text>`;const poly=pts=>`<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>`;const ellipse=(cx,cy,rx,ry)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>`;
  const a=(key)=>values?formatNumber(v[key]):symbol(shape,key);
  const tag=(key,label)=>values?label+' = '+a(key):a(key);
  switch(shape.id){
    case'square':graphic=poly('100,35 220,35 220,155 100,155')+txt(160,178,a('side')+(values?' '+state.unit:''));break;
    case'rectangle':{const ratio=v.length/v.width,w=ratio>=1?220:Math.max(65,145*ratio),h=ratio>=1?Math.max(55,145/ratio):145,x=(320-w)/2,y=(200-h)/2;graphic=poly(`${x},${y} ${x+w},${y} ${x+w},${y+h} ${x},${y+h}`)+txt(160,y+h+20,a('length')+(values?' '+state.unit:''))+txt(Math.min(306,x+w+20),y+h/2,a('width'));break;}
    case'triangle':{const base=v.c,proj=(v.a*v.a+base*base-v.b*v.b)/(2*base),height=Math.sqrt(Math.max(0,v.a*v.a-proj*proj)),scale=Math.min(200/(Math.max(base,proj)-Math.min(0,proj)),140/Math.max(height,.001)),w=base*scale,h=height*scale,x=(320-w)/2,y=180-h,apexX=x+proj*scale;graphic=poly(`${x},180 ${x+w},180 ${apexX},${y}`)+line(apexX,y,apexX,180,'4 4')+txt(160,199,a('c')+(values?' '+state.unit:''))+txt((x+apexX)/2-23,y+h/2,tag('a','a'))+txt((x+w+apexX)/2+23,y+h/2,tag('b','b'));break;}
    case'circle':graphic=ellipse(160,100,75,75)+line(160,100,235,100,'5 4')+`<circle cx="160" cy="100" r="3" fill="${dim}"/>`+txt(200,91,tag('radius','r'));break;
    case'semicircle':graphic=`<path d="M 75 125 A 85 85 0 0 1 245 125 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>`+line(75,125,245,125)+line(160,125,160,40,'4 4')+txt(190,84,tag('radius','r'));break;
    case'parallelogram':{
      const offset=Math.sqrt(Math.max(0,v.side**2-v.height**2));
      const scale=Math.min(240/(v.base+offset),130/v.height);
      const w=v.base*scale,h=v.height*scale,d=offset*scale;
      graphic=poly(`0,0 ${w},0 ${w+d},${-h} ${d},${-h}`)+line(d,-h,d,0,'4 4')
        +txt(w/2,20,'base '+a('base'))+txt(d-16,-h/2,tag('height','h'));
      break;
    }
    case'rhombus':{const scale=Math.min(185/v.d1,145/v.d2),dx=v.d1*scale,dy=v.d2*scale;graphic=poly(`160,${105-dy/2} ${160+dx/2},105 160,${105+dy/2} ${160-dx/2},105`)+line(160-dx/2,105,160+dx/2,105,'4 4')+line(160,105-dy/2,160,105+dy/2,'4 4')+txt(160,Math.max(13,105-dy/2-9),tag('d1','d₁'))+txt(Math.min(300,160+dx/2+24),109,tag('d2','d₂'));break;}
    case'trapezium':{const top=Math.min(v.a,v.b),bottom=Math.max(v.a,v.b),scale=Math.min(205/bottom,130/v.height),w=bottom*scale,tw=top*scale,h=v.height*scale,offset=(w-tw)/2,x=(320-w)/2,y=170-h;graphic=poly(`${x+offset},${y} ${x+offset+tw},${y} ${x+w},170 ${x},170`)+txt(160,192,'bases '+a('a')+' / '+a('b'));break;}
    case'kite':{const scale=Math.min(155/v.d1,185/v.d2),h=v.d1*scale,w=v.d2*scale,halfA=Math.sqrt(Math.max(0,v.sideA*v.sideA-(v.d2/2)**2)),cross=(v.d1-halfA)/v.d1,cy=25+cross*h;graphic=poly(`160,${25} ${160+w/2},${cy} 160,${25+h} ${160-w/2},${cy}`)+line(160,25,160,25+h,'4 4')+line(160-w/2,cy,160+w/2,cy,'4 4')+txt(160,Math.max(13,25-8),tag('d1','d₁'))+txt(Math.min(300,160+w/2+24),cy,tag('d2','d₂'));break;}
    case'pentagon':graphic=poly('160,25 245,88 212,165 108,165 75,88')+txt(160,187,'side '+a('side'));break;
    case'hexagon':graphic=poly('95,42 225,42 270,100 225,158 95,158 50,100')+txt(160,183,'side '+a('side'));break;
    case'cube':case'cuboid':{
      const cube=shape.id==='cube';
      const scale=cube?1:130/Math.max(v.length,v.height,v.width);
      const w=cube?102:Math.max(28,v.length*scale);
      const h=cube?102:Math.max(28,v.height*scale);
      const d=cube?45:Math.max(16,v.width*scale*.52),t=-d*.68;
      const face=(points,opacity)=>poly(points.join(' ')).replace(fill,'var(--cyan)').replace('<polygon','<polygon fill-opacity="'+opacity+'"');
      graphic=face([[0,0],[w,0],[w,h],[0,h]],.09)
        +face([[0,0],[d,t],[w+d,t],[w,0]],.23)
        +face([[w,0],[w+d,t],[w+d,h+t],[w,h]],.15)
        +line(0,h,d,h+t,'4 4')+line(d,h+t,d,t,'4 4')+line(d,h+t,w+d,h+t,'4 4')
        +txt(w/2,h+20,cube?'edge '+a('side'):a('length'));
      if(!cube) graphic+=txt(-19,h/2,a('height'))+txt(w+d/2+16,h+t/2+14,a('width'));
      break;
    }
    case'sphere':graphic=ellipse(160,100,82,67)+ellipse(160,100,82,22)+line(160,100,242,100,'4 4')+txt(200,91,tag('radius','r'));break;
    case'hemisphere':graphic=`<path d="M78 115 A82 65 0 0 1 242 115 L78 115" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>`+ellipse(160,115,82,22)+txt(160,174,'radius '+a('radius'));break;
    case'cylinder':{const scale=Math.min(85/v.radius,135/v.height),rx=v.radius*scale,ry=rx*.3,h=v.height*scale,x=160-rx,y=30;graphic=ellipse(160,y,rx,ry)+line(x,y,x,y+h)+line(x+2*rx,y,x+2*rx,y+h)+`<path d="M${x} ${y+h} A${rx} ${ry} 0 0 0 ${x+2*rx} ${y+h}" fill="none" stroke="${stroke}" stroke-width="2.4"/>`+`<path d="M${x} ${y+h} A${rx} ${ry} 0 0 1 ${x+2*rx} ${y+h}" fill="none" stroke="${stroke}" stroke-dasharray="4 4"/>`+txt(Math.min(304,x+2*rx+22),y+h/2,tag('height','h'))+txt(160,Math.max(12,y-10),tag('radius','r'));break;}
    case'cone':{const scale=Math.min(85/v.radius,135/v.height),rx=v.radius*scale,ry=rx*.28,h=v.height*scale,x=160-rx,y=170-h;graphic=ellipse(160,170,rx,ry)+line(x,170,160,y)+line(x+2*rx,170,160,y)+`<path d="M${x} 170 A${rx} ${ry} 0 0 1 ${x+2*rx} 170" fill="none" stroke="${stroke}" stroke-dasharray="4 4"/>`+txt(197,Math.max(16,y+h/2),tag('height','h'))+txt(160,197,tag('radius','r'));break;}
    case'square-pyramid':graphic=poly('160,32 245,151 160,176 75,151')+line(160,32,160,143)+line(160,32,75,151)+line(160,32,245,151)+line(160,143,160,176,'4 4')+txt(160,194,'base '+a('side')+' · h '+a('height'));break;
    case'triangular-prism':graphic=poly('65,145 120,48 175,145')+poly('155,145 210,48 265,145')+line(65,145,155,145)+line(120,48,210,48)+line(175,145,265,145)+txt(160,178,'length '+a('length'));break;
    case'triangular-pyramid':case'tetrahedron':graphic=poly('160,32 70,157 250,157')+line(160,32,160,157,'4 4')+line(160,32,70,157)+line(160,32,250,157)+txt(160,181,shape.id==='tetrahedron'?'edge '+a('side'):'base '+a('side'));break;
  }
  if(!graphic)graphic=txt(160,105,shape.name);
  $('#geometryDiagram').innerHTML=`<svg viewBox="0 0 320 210" role="img" aria-label="${escapeHtml(shape.name)} diagram">${graphic}</svg>`;
  fitDiagram();
}
renderShapeOptions();renderGeometry();

// Graphing calculator: Math.js parses expressions; user input is never evaluated with eval/Function.
function graphLibraryReady(){return !!(window.math&&window.Plotly)}
function normalizeExpression(input){let expr=input.trim().replace(/^y\s*=/i,'').replace(/^f\s*\(\s*x\s*\)\s*=/i,'').replace(/π/g,'pi').replace(/×/g,'*').replace(/÷/g,'/');expr=expr.replace(/\|([^|]+)\|/g,'abs($1)').replace(/\blog\s*\(/g,'log10(').replace(/\bln\s*\(/g,'log(');return expr}
function compileExpression(input){if(!window.math)throw new Error('Unable to calculate. Check your connection and reload the page.');const expr=normalizeExpression(input);if(!expr)throw new Error('Enter a mathematical expression.');const compiled=window.math.compile(expr);const fn=x=>{const y=compiled.evaluate({x,pi:Math.PI,e:Math.E});if(typeof y!=='number'||!Number.isFinite(y))return NaN;return y};fn(0);return fn}
function addFunction(expr=''){state.functions.push({id:state.nextFunction++,expr,color:colors[(state.functions.length)%colors.length],visible:true});renderFunctionList();renderPlot()}
function renderFunctionList(){const list=$('#functionList');list.innerHTML=state.functions.map(f=>`<div class="function-row"><span class="function-color" style="background:${themeColor(f.color)}"></span><div class="function-main"><label>f${state.functions.indexOf(f)+1}(x)</label><input data-expression="${f.id}" aria-label="Function expression" value="${escapeHtml(f.expr)}" placeholder="e.g. x^2"></div><button class="function-remove" data-toggle-function="${f.id}" aria-label="${f.visible?'Hide':'Show'} function" title="${f.visible?'Hide':'Show'} function">${f.visible?'◉':'○'}</button><button class="function-remove" data-remove-function="${f.id}" aria-label="Remove function">×</button></div>`).join('');$$('[data-expression]').forEach(input=>{input.addEventListener('change',()=>{const f=state.functions.find(x=>x.id===Number(input.dataset.expression));if(f){f.expr=input.value;renderPlot()}});input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();input.blur()}})});$$('[data-toggle-function]').forEach(btn=>btn.addEventListener('click',()=>{const f=state.functions.find(x=>x.id===Number(btn.dataset.toggleFunction));if(f){f.visible=!f.visible;renderFunctionList();renderPlot()}}));$$('[data-remove-function]').forEach(btn=>btn.addEventListener('click',()=>{if(state.functions.length===1){toast('Keep at least one function in the list.');return}state.functions=state.functions.filter(f=>f.id!==Number(btn.dataset.removeFunction));renderFunctionList();renderPlot()}))}
$('#addFunction').addEventListener('click',()=>addFunction(''));
function graphRange(){return {xmin:Number($('#xMin').value),xmax:Number($('#xMax').value),ymin:Number($('#yMin').value),ymax:Number($('#yMax').value)}}
function rangeValid(r){return Object.values(r).every(Number.isFinite)&&r.xmin<r.xmax&&r.ymin<r.ymax&&Math.abs(r.xmax-r.xmin)<=1e6&&Math.abs(r.ymax-r.ymin)<=1e6}
function renderPlot(){const plot=$('#plot');if(!graphLibraryReady()){plot.innerHTML='<div class="plot-fallback">Unable to display the graph. Check your connection and reload the page.</div>';return}const r=graphRange();if(!rangeValid(r)){plot.innerHTML='<div class="plot-fallback">Enter valid minimum and maximum values for both axes.</div>';return}const traces=[];const count=700;for(const f of state.functions){if(!f.visible)continue;try{const fn=compileExpression(f.expr);const xs=[],ys=[];for(let i=0;i<=count;i++){const x=r.xmin+(r.xmax-r.xmin)*i/count;xs.push(x);let y;try{y=fn(x)}catch{y=NaN}ys.push(Number.isFinite(y)&&Math.abs(y)<1e9?y:null)}traces.push({x:xs,y:ys,type:'scatter',mode:'lines',name:`f${state.functions.indexOf(f)+1}(x)`,line:{color:f.color,width:2.4},connectgaps:false,hovertemplate:'x = %{x:.4g}<br>y = %{y:.4g}<extra></extra>'})}catch(error){toast(`Function error: ${error.message}`)}}const grid=$('#showGrid').checked,axes=$('#showAxes').checked;const axis={showgrid:grid,gridcolor:'#263640',zeroline:axes,zerolinecolor:'#66808b',zerolinewidth:1.4,color:'#91a2ad',linecolor:'#344650',ticks:'outside',tickfont:{color:'#9aabb6',size:10},showline:false};const layout={paper_bgcolor:'#171f28',plot_bgcolor:'#111a22',font:{family:'DM Sans',color:'#b9c6cd'},margin:{l:48,r:18,t:15,b:42},xaxis:{...axis,range:[r.xmin,r.xmax],title:{text:'x',font:{size:11}}},yaxis:{...axis,range:[r.ymin,r.ymax],title:{text:'y',font:{size:11}}},showlegend:true,legend:{orientation:'h',y:1.08,x:0,font:{size:10}},hovermode:'closest',uirevision:'mathuniverse'};if(isLight()){
    layout.paper_bgcolor='#ffffff';
    layout.plot_bgcolor='#f6fafc';
    layout.font.color='#274456';
    for(const axis of [layout.xaxis,layout.yaxis]){
      Object.assign(axis,{gridcolor:'#d5e2ea',color:'#415d6a',zerolinecolor:'#66808b'});
      axis.tickfont.color='#415d6a';
    }
    traces.forEach(trace=>trace.line.color=themeColor(trace.line.color));
  }
  window.Plotly.react(plot,traces,layout,{responsive:true,displaylogo:false,modeBarButtonsToRemove:['lasso2d','select2d','autoScale2d']}).then(()=>{if(!plot.dataset.hoverBound&&typeof plot.on==='function'){plot.on('plotly_hover',event=>{const point=event.points?.[0];if(point)$('#plotCoordinates').textContent=`x: ${formatNumber(point.x)}  y: ${formatNumber(point.y)}`});plot.on('plotly_unhover',()=>{$('#plotCoordinates').textContent='x: —  y: —'});plot.dataset.hoverBound='true'}});}
$('#applyRange').addEventListener('click',()=>{if(!rangeValid(graphRange())){toast('Check that each minimum is smaller than its maximum.');return}renderPlot()});$('#resetGraph').addEventListener('click',()=>{$('#xMin').value=-10;$('#xMax').value=10;$('#yMin').value=-10;$('#yMax').value=10;renderPlot()});$('#showGrid').addEventListener('change',renderPlot);$('#showAxes').addEventListener('change',renderPlot);
function firstVisible(){const f=state.functions.find(f=>f.visible&&f.expr.trim());if(!f)throw new Error('Add or show a function first.');return {entry:f,fn:compileExpression(f.expr)}}
function displayOutput(id,text,isError=false){const el=$(id);el.textContent=text;el.style.color=isError?'var(--red)':'var(--cyan)'}
$('#evaluateBtn').addEventListener('click',()=>{try{const {entry,fn}=firstVisible(),x=Number($('#evalX').value);if(!Number.isFinite(x))throw new Error('Enter a valid x-coordinate.');const y=fn(x);if(!Number.isFinite(y))throw new Error('The function is undefined at this x-value.');displayOutput('#evalOutput',`f${state.functions.indexOf(entry)+1}(${formatNumber(x)}) = ${formatNumber(y)}`)}catch(e){displayOutput('#evalOutput',e.message,true)}});
$('#derivativeBtn').addEventListener('click',()=>{try{const {entry,fn}=firstVisible(),x=Number($('#derivativeX').value);if(!Number.isFinite(x))throw new Error('Enter a valid x-coordinate.');const h=1e-5*Math.max(1,Math.abs(x)),left=fn(x-h),right=fn(x+h);if(!Number.isFinite(left)||!Number.isFinite(right))throw new Error('Derivative is undefined near this x-value.');displayOutput('#derivativeOutput',`f′(${formatNumber(x)}) ≈ ${formatNumber((right-left)/(2*h))}`)}catch(e){displayOutput('#derivativeOutput',e.message,true)}});
$('#integralBtn').addEventListener('click',()=>{try{const {entry,fn}=firstVisible();let a=Number($('#integralA').value),b=Number($('#integralB').value);if(!Number.isFinite(a)||!Number.isFinite(b)||a===b)throw new Error('Enter two different finite bounds.');let sign=1;if(a>b){[a,b]=[b,a];sign=-1}const n=1000,h=(b-a)/n;let sum=fn(a)+fn(b);for(let i=1;i<n;i++){const y=fn(a+i*h);if(!Number.isFinite(y))throw new Error('The function is discontinuous or undefined in this interval.');sum+=(i%2?4:2)*y}const result=sign*sum*h/3;if(!Number.isFinite(result))throw new Error('Integral could not be estimated.');displayOutput('#integralOutput',`∫ ≈ ${formatNumber(result)} (Simpson’s rule)`)}catch(e){displayOutput('#integralOutput',e.message,true)}});
function bisect(fn,a,b,fa,fb){for(let i=0;i<55;i++){const m=(a+b)/2,fm=fn(m);if(!Number.isFinite(fm))return NaN;if(Math.abs(fm)<1e-9)return m;if(fa*fm<=0){b=m;fb=fm}else{a=m;fa=fm}}return(a+b)/2}
function findRoots(fn,a,b){const roots=[],n=1600;let px=a,py;try{py=fn(px)}catch{py=NaN}for(let i=1;i<=n;i++){const x=a+(b-a)*i/n;let y;try{y=fn(x)}catch{y=NaN}if(Number.isFinite(py)&&Number.isFinite(y)){if(Math.abs(py)<1e-7)roots.push(px);else if(py*y<0){const root=bisect(fn,px,x,py,y);if(Number.isFinite(root)&&(!roots.length||Math.abs(root-roots.at(-1))>1e-4))roots.push(root)}}px=x;py=y}return roots.filter(x=>x>=a&&x<=b).slice(0,12)}
$('#analyzeBtn').addEventListener('click',()=>{try{const r=graphRange();if(!rangeValid(r))throw new Error('Set a valid graph range first.');const visible=state.functions.filter(f=>f.visible&&f.expr.trim());if(!visible.length)throw new Error('Add or show a function first.');const lines=[];visible.forEach(f=>{const fn=compileExpression(f.expr),roots=findRoots(fn,r.xmin,r.xmax);let yIntercept;try{const y0=fn(0);yIntercept=Number.isFinite(y0)?`y-intercept ≈ ${formatNumber(y0)}`:'y-intercept undefined'}catch{yIntercept='y-intercept undefined'}lines.push(`f${state.functions.indexOf(f)+1}: ${roots.length?`x-intercept(s) ≈ ${roots.map(formatNumber).join(', ')}`:'no sign-change roots found'}; ${yIntercept}`)});if(visible.length>=2){const [f1,f2]=visible;const fn1=compileExpression(f1.expr),fn2=compileExpression(f2.expr),roots=findRoots(x=>fn1(x)-fn2(x),r.xmin,r.xmax);const pts=roots.map(x=>({x,y:fn1(x)})).filter(p=>Number.isFinite(p.y));lines.push(`Intersections (${state.functions.indexOf(f1)+1} & ${state.functions.indexOf(f2)+1}): ${pts.length?pts.map(p=>`(${formatNumber(p.x)}, ${formatNumber(p.y)})`).join('; '):'none found'}`)}$('#analysisOutput').innerHTML=lines.map(x=>`<div>${escapeHtml(x)}</div>`).join('')}catch(e){$('#analysisOutput').textContent=e.message}});

function isLight(){return document.documentElement.dataset.theme==='light'}
function themeColor(color){
  return isLight()?(['#00738d','#ae5000','#7042bd','#15774b','#b42960','#887000'][colors.indexOf(color)]||color):color;
}
function setTheme(light){
  document.documentElement.dataset.theme=light?'light':'dark';
  $('#theme').textContent=light?'☾ Dark mode':'☀ Light mode';
  document.querySelector('meta[name=theme-color]').content=light?'#f1f6fa':'#111820';
}
try{setTheme(localStorage.getItem('math-theme')==='light')}catch{setTheme(false)}
$('#theme').onclick=()=>{
  setTheme(!isLight());
  try{localStorage.setItem('math-theme',document.documentElement.dataset.theme)}catch{}
  renderFunctionList();
  if($('#view-graph').classList.contains('active'))renderPlot();
};
const card=$('.graph-main .graph-card'),expand=$('#expand');
function expandPlot(open){
  card.classList.toggle('expanded',open);
  document.body.classList.toggle('plot-open',open);
  expand.textContent=open?'↙ Collapse':'⛶ Expand';
  expand.setAttribute('aria-expanded',String(open));
  for(const el of $$('.sidebar,.topbar,.graph-controls,.analysis-card,.module-intro'))el.inert=open;
  expand.focus({preventScroll:true});
}
expand.onclick=()=>expandPlot(!card.classList.contains('expanded'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&card.classList.contains('expanded'))expandPlot(false)});
new ResizeObserver(()=>{
  const plot=$('#plot');
  if(plot.layout && plot.clientWidth)window.Plotly.Plots.resize(plot);
}).observe($('#plot'));
renderFunctionList();
if(!graphLibraryReady())window.addEventListener('load',()=>{setTimeout(renderPlot,100)});else renderPlot();
