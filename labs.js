/* Additional interactive labs: playground, complexity, edge cases, recursion tree, graph builder. */
(function () {
  const $ = id => document.getElementById(id);
  const sortingFns = {
    bubble: bubbleSortSteps, insertion: insertionSortSteps, selection: selectionSortSteps,
    quick: quickSortSteps, heap: heapSortSteps, merge: mergeSortSteps
  };
  const names = {bubble:'Bubble Sort', insertion:'Insertion Sort', selection:'Selection Sort', quick:'Quick Sort', heap:'Heap Sort', merge:'Merge Sort', linear:'Linear Search', binary:'Binary Search'};
  const bigO = {bubble:'O(n²)', insertion:'O(n²)', selection:'O(n²)', quick:'O(n log n) avg', heap:'O(n log n)', merge:'O(n log n)', linear:'O(n)', binary:'O(log n)'};

  function parseArray(text, allowEmpty=false) {
    if (!text.trim()) { if (allowEmpty) return []; throw new Error('Enter at least two numbers.'); }
    const a = text.split(',').map(v => Number(v.trim()));
    if (a.some(v => !Number.isFinite(v))) throw new Error('Use comma-separated numbers only.');
    return a;
  }
  function makeInput(n, pattern='random') {
    if (n <= 0) return [];
    let a = Array.from({length:n}, (_,i)=>i+1);
    if (pattern === 'random') { for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} }
    if (pattern === 'reverse') a.reverse();
    if (pattern === 'duplicates') a = a.map((_,i)=>[2,4,2,7,4,2,9][i%7]);
    return a;
  }
  function renderLabArray(el, arr, active=[], settled=[]) {
    el.innerHTML=''; if (!arr || !arr.length) { el.innerHTML='<div class="lab-empty-state">∅ Empty input</div>'; return; }
    const act=new Set(active||[]), done=new Set(settled||[]);
    arr.forEach((v,i)=>{ const cell=document.createElement('div'); cell.className='lab-cell'; if(act.has(i))cell.classList.add('active'); if(done.has(i))cell.classList.add('settled'); cell.innerHTML=`<span>${v}</span><small>${i}</small>`; el.appendChild(cell); });
  }
  function searchRun(key, arr, target) { return key==='linear' ? linearSearchSteps(arr,target) : binarySearchSteps(arr,target); }
  function stepIndices(key,s){
    if(!s)return {a:[],d:[]};
    if(key==='bubble') return {a:s.compareIndices||[],d:Array.from({length:s.array?.length||0},(_,i)=>i>=s.sortedFrom?i:-1).filter(i=>i>=0)};
    if(key==='insertion') return {a:[s.compareIndex,s.keyIndex].filter(i=>i>=0),d:Array.from({length:s.array?.length||0},(_,i)=>i<s.sortedUpTo?i:-1).filter(i=>i>=0)};
    if(key==='selection') return {a:[s.currentPos,s.minIndex,s.compareIndex].filter(i=>i>=0),d:Array.from({length:s.array?.length||0},(_,i)=>i<s.sortedUpTo?i:-1).filter(i=>i>=0)};
    if(key==='quick') return {a:[s.i,s.j,s.pivotIndex].filter(i=>i!==null&&i>=0),d:s.settled||[]};
    if(key==='heap') return {a:[s.current,s.compareWith].filter(i=>i>=0),d:Array.from({length:s.array?.length||0},(_,i)=>i>=s.sortedFrom?i:-1).filter(i=>i>=0)};
    if(key==='linear'||key==='binary') return {a:[s.currentIndex,s.mid].filter(i=>i!==undefined&&i>=0),d:[]};
    return {a:[],d:[]};
  }

  // ---------- Playground ----------
  let pgPlayer=null;
  function setupPlayground(){
    if(!$('pg-player'))return;
    const algo=$('pg-algorithm'), targetWrap=$('pg-target-wrap');
    algo.addEventListener('change',()=>{targetWrap.hidden=!['linear','binary'].includes(algo.value);});
    $('pg-random').addEventListener('click',()=>{$('pg-input').value=makeInput(8,'random').join(', ');});
    document.querySelectorAll('[data-preset]').forEach(b=>b.addEventListener('click',()=>{$('pg-input').value=makeInput(8,b.dataset.preset).join(', ');}));
    pgPlayer=createStepPlayer({playerEl:$('pg-player'),statusEl:$('pg-status'),codeEl:null,onRenderStep:(s)=>{if(!s)return;const x=stepIndices(algo.value,s);renderLabArray($('pg-array'),s.array,x.a,x.d);$('pg-steps').textContent=pgPlayer.steps.length;$('pg-size').textContent=s.array?.length||0;},getDescription:s=>s.description,getLine:()=>null,getSound:s=>{if(s.swapped)return {type:'chime',kind:'swap'};return {type:'tone',value:1,min:0,max:1};}});
    allPlayers.push(pgPlayer);
    $('pg-run').addEventListener('click',()=>{try{const arr=parseArray($('pg-input').value);const key=algo.value;const run=['linear','binary'].includes(key)?searchRun(key,arr,Number($('pg-target').value)):sortingFns[key](arr);$('pg-title').textContent=names[key];$('pg-insight').innerHTML=`<strong>${bigO[key]}</strong><span>Try a different input pattern and compare the number of execution steps.</span>`;pgPlayer.load(run.steps,{autoplay:true});}catch(e){$('pg-status').textContent=e.message;}});
    algo.dispatchEvent(new Event('change'));
  }

  // ---------- Complexity Lab ----------
  const theoryLabel = {bubble:'O(n²)', insertion:'O(n²)', selection:'O(n²)', quick:'O(n log n) avg', heap:'O(n log n)', merge:'O(n log n)'};
  function inferGrowth(rows){
    if(rows.length<2) return 'Not enough data';
    const a=rows[0], b=rows[rows.length-1];
    const nRatio=Math.max(1.01,b.n/a.n), stepRatio=Math.max(1,b.steps/Math.max(1,a.steps));
    const exponent=Math.log(stepRatio)/Math.log(nRatio);
    if(exponent<0.25) return 'Near O(1)';
    if(exponent<0.65) return 'Sub-linear / logarithmic';
    if(exponent<1.25) return exponent>1.08 ? 'Near O(n log n)' : 'Near O(n)';
    return 'Near O(n²)';
  }
  function growthInterpretation(rows,i){
    if(i===0) return 'Baseline measurement';
    const prev=rows[i-1], cur=rows[i];
    const nRatio=cur.n/prev.n, stepRatio=cur.steps/Math.max(1,prev.steps);
    if(stepRatio>nRatio*1.45) return 'Steps grow faster than input';
    if(stepRatio>nRatio*0.8) return 'Roughly tracks input growth';
    return 'Slower growth at this range';
  }
  function downloadText(filename, text, mime='text/plain') {
    const blob=new Blob([text],{type:mime});
    const url=URL.createObjectURL(blob); const a=document.createElement('a');
    a.href=url; a.download=filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),500);
  }
  function csvEscape(v){const x=String(v??'');return /[",\n]/.test(x)?`"${x.replace(/"/g,'""')}"`:x;}
  let lastComplexityRows=[];

  function setupComplexity(){
    if(!$('cx-run'))return;
    function runSingle(){
      const key=$('cx-algorithm').value, max=Math.max(8,Number($('cx-max').value)), pattern=$('cx-pattern').value;
      const sizes=[4,8,16,24,32,48,64,max].filter((n,i,a)=>n<=max&&a.indexOf(n)===i).sort((a,b)=>a-b);
      const rows=sizes.map(n=>{const arr=makeInput(n,pattern);const run=sortingFns[key](arr);return {algorithm:names[key],key,n,steps:run.steps.length,pattern};});
      lastComplexityRows=rows;
      const first=rows[0], last=rows[rows.length-1], ratio=(last.steps/Math.max(1,first.steps)).toFixed(2);
      $('cx-title').textContent=`${names[key]} — growth experiment`; $('cx-bigo').textContent=theoryLabel[key]||bigO[key];
      $('cx-summary').textContent=`${first.steps} steps at n=${first.n} → ${last.steps} steps at n=${last.n}`;
      $('cx-note').textContent=`Observed growth is based on the visualizer's recorded execution steps for ${pattern} input.`;
      $('cx-observed-growth').textContent=inferGrowth(rows); $('cx-theory-class').textContent=theoryLabel[key]||bigO[key]; $('cx-growth-ratio').textContent=`${ratio}× steps`;
      const maxSteps=Math.max(...rows.map(r=>r.steps),1), chart=$('cx-chart');chart.innerHTML='';
      rows.forEach(r=>{const row=document.createElement('div');row.className='cx-bar-row';row.innerHTML=`<span class="cx-label">n=${r.n}</span><div class="cx-bar-track"><div class="cx-bar" style="width:${Math.max(3,r.steps/maxSteps*100)}%"></div></div><strong>${r.steps}</strong>`;chart.appendChild(row);});
      $('cx-table-body').innerHTML=rows.map((r,i)=>`<tr><td>${r.n}</td><td>${r.steps}</td><td>${(r.steps/Math.max(1,r.n)).toFixed(2)}</td><td>${growthInterpretation(rows,i)}</td></tr>`).join('');
      $('cx-results').innerHTML=`<span>Pattern: <b>${pattern}</b></span><span>Largest test: <b>${max}</b> values</span><span>Metric: <b>visualization steps</b></span><span>Note: <b>observed growth is not wall-clock CPU time</b></span>`;
    }
    $('cx-run').addEventListener('click',runSingle);
    $('cx-matrix-run').addEventListener('click',()=>{
      const pattern=$('cx-pattern').value, max=Math.max(8,Number($('cx-max').value));
      const sizes=[Math.min(16,max),Math.min(32,max),max].filter((n,i,a)=>n>0&&a.indexOf(n)===i).sort((a,b)=>a-b);
      const keys=Object.keys(sortingFns), data=[];
      keys.forEach(key=>sizes.forEach(n=>{const run=sortingFns[key](makeInput(n,pattern));data.push({key,algorithm:names[key],n,steps:run.steps.length,bigo:theoryLabel[key],pattern});}));
      const wrap=$('cx-matrix-wrap');
      wrap.innerHTML=`<div class="matrix-meta"><span>Pattern: <b>${pattern}</b></span><span>Input sizes: <b>${sizes.join(', ')}</b></span><span>Lower steps = less recorded work</span></div><div class="matrix-table-scroll"><table class="complexity-table matrix-table"><thead><tr><th>Algorithm</th>${sizes.map(n=>`<th>n=${n}</th>`).join('')}<th>Theory</th><th>Trend</th></tr></thead><tbody></tbody></table></div>`;
      const tbody=wrap.querySelector('tbody');
      keys.forEach(key=>{
        const rs=data.filter(r=>r.key===key), first=rs[0].steps,last=rs.at(-1).steps, ratio=last/Math.max(1,first);
        const trend=ratio>4?'Fast growth':ratio>2?'Moderate growth':'Slow growth';
        const tr=document.createElement('tr'); tr.innerHTML=`<td><strong>${names[key]}</strong></td>${rs.map(r=>`<td>${r.steps}</td>`).join('')}<td>${theoryLabel[key]}</td><td><span class="matrix-trend">${trend}</span></td>`;tbody.appendChild(tr);
      });
      lastComplexityRows=data;
    });
    $('cx-export').addEventListener('click',()=>{
      if(!lastComplexityRows.length){$('cx-run').click();}
      const rows=lastComplexityRows.map(r=>({algorithm:r.algorithm,inputSize:r.n,pattern:r.pattern,observedSteps:r.steps,theoreticalComplexity:r.bigo}));
      const csv=[Object.keys(rows[0]||{algorithm:'',inputSize:'',pattern:'',observedSteps:'',theoreticalComplexity:''}).join(','),...rows.map(r=>Object.values(r).map(csvEscape).join(','))].join('\n');
      downloadText('complexity-experiment.csv',csv,'text/csv');
    });
  }

  // ---------- Edge cases ----------
  const edgeData={normal:[5,2,8,1,9],sorted:[1,2,5,8,9],reverse:[9,8,5,2,1],duplicates:[5,2,5,2,5],single:[5],empty:[]};
  const edgeNames={normal:'Normal',sorted:'Already sorted',reverse:'Reverse sorted',duplicates:'Many duplicates',single:'Single element',empty:'Empty input'};
  function runEdgeScenario(key,scenario,render=true){
    const original=[...edgeData[scenario]];
    try{
      let working=original.slice(), run, note='Handled without an execution error.';
      if(key==='binary'){
        if(scenario==='reverse'||scenario==='normal'||scenario==='duplicates') note='Input was normalized to sorted order before Binary Search, because the algorithm requires sorted data.';
        working.sort((a,b)=>a-b);
        run=binarySearchSteps(working,Number($('edge-target').value));
      } else run=sortingFns[key](working);
      const steps=run.steps.length, last=run.steps.at(-1)||{array:working};
      if(render){
        renderLabArray($('edge-array'),last.array||working,stepIndices(key,last).a,stepIndices(key,last).d);
        $('edge-title').textContent=`${names[key]} · ${edgeNames[scenario]}`;
        $('edge-banner').textContent=`Input: [${original.join(', ')}]`;
        $('edge-metrics').innerHTML=`<div><span>Execution steps</span><strong>${steps}</strong></div><div><span>Input size</span><strong>${original.length}</strong></div><div><span>Complexity</span><strong>${bigO[key]}</strong></div>`;
        const insight=scenario==='sorted'&&key==='bubble'?'Sorted input can trigger Bubble Sort’s early-exit optimization.':scenario==='reverse'?'Reverse-sorted data often makes comparison-based sorts do substantially more work.':scenario==='duplicates'?'Duplicates test whether comparisons and partitioning logic handle equal values cleanly.':scenario==='empty'?'Empty input checks whether the algorithm handles the absence of data safely.':key==='binary'?'Binary Search demonstrates an important precondition: the data must be sorted.':'Edge cases expose assumptions that ordinary examples can hide.';
        $('edge-insight').innerHTML=`<strong>What did we learn?</strong><span>${note} ${insight}</span>`;
      }
      return {ok:true,steps,note};
    }catch(e){return {ok:false,error:e.message||String(e)};}
  }
  let lastEdgeReport=[];
  function edgeChecklist(key,scenario){
    const checks=[];
    if(scenario==='empty') checks.push(['Empty input','Verify the algorithm exits safely without indexing undefined data.']);
    if(scenario==='single') checks.push(['Single element','There should be no unnecessary comparisons or out-of-bounds access.']);
    if(scenario==='duplicates') checks.push(['Equal values','Check that equality does not cause infinite loops or incorrect swaps.']);
    if(scenario==='sorted') checks.push(['Best-case awareness','Check whether the algorithm can detect or benefit from already-correct order.']);
    if(scenario==='reverse') checks.push(['Worst-case pressure','Reverse order can maximize work for some comparison-based algorithms.']);
    if(key==='binary') checks.push(['Precondition','Binary Search requires sorted data; validate or communicate this before searching.']);
    if(key==='quick' && scenario==='sorted') checks.push(['Pivot sensitivity','With a last-element pivot, sorted input can produce poor partitions.']);
    if(key==='bubble' && scenario==='sorted') checks.push(['Early exit','An optimized Bubble Sort can stop after a pass with no swaps.']);
    return checks;
  }
  function renderChecklist(key,scenario){
    const list=$('edge-checklist'); if(!list)return; const checks=edgeChecklist(key,scenario);
    list.innerHTML=checks.length?checks.map(c=>`<div class="diagnostic-item"><span>✓</span><div><strong>${c[0]}</strong><p>${c[1]}</p></div></div>`).join(''):'<div class="detail-empty">No special diagnostic was triggered for this combination.</div>';
  }
  function setupEdge(){
    if(!$('edge-run'))return;
    $('edge-algorithm').addEventListener('change',()=>{$('edge-target-wrap').hidden=!['binary'].includes($('edge-algorithm').value);});
    $('edge-run').addEventListener('click',()=>{const key=$('edge-algorithm').value,scenario=$('edge-scenario').value;runEdgeScenario(key,scenario,true);renderChecklist(key,scenario);});
    $('edge-run-all').addEventListener('click',()=>{
      const key=$('edge-algorithm').value, grid=$('edge-report-grid');grid.innerHTML='';let passed=0,warnings=0;lastEdgeReport=[];
      Object.keys(edgeData).forEach(scenario=>{
        const result=runEdgeScenario(key,scenario,false), item=document.createElement('div');item.className='edge-report-item';
        if(result.ok){passed++; const warn=key==='binary'&&(scenario==='reverse'||scenario==='normal'||scenario==='duplicates'); if(warn)warnings++; const checks=edgeChecklist(key,scenario); item.innerHTML=`<div class="report-head"><strong>${edgeNames[scenario]}</strong><span class="edge-status ${warn?'warn':'pass'}">${warn?'Precondition':'Handled'}</span></div><p>${warn?'Search input is normalized to sorted order before execution.':'Completed without an execution error.'} ${result.steps} recorded steps.</p>`;lastEdgeReport.push({scenario:edgeNames[scenario],status:warn?'Precondition':'Handled',steps:result.steps,diagnostics:checks.map(c=>c[0]).join('; ')});}
        else {item.innerHTML=`<div class="report-head"><strong>${edgeNames[scenario]}</strong><span class="edge-status warn">Issue</span></div><p>${result.error}</p>`;warnings++;lastEdgeReport.push({scenario:edgeNames[scenario],status:'Issue',steps:0,diagnostics:result.error});}
        grid.appendChild(item);
      });
      const summary=document.createElement('div');summary.className='edge-report-summary';summary.innerHTML=`<strong>Report:</strong> ${passed}/${Object.keys(edgeData).length} scenarios executed successfully.${warnings?` ${warnings} item(s) need attention because of algorithm preconditions or errors.`:' All selected cases were handled cleanly.'}`;grid.appendChild(summary);
      renderChecklist(key,$('edge-scenario').value);
    });
    $('edge-export').addEventListener('click',()=>{
      if(!lastEdgeReport.length){$('edge-run-all').click();}
      const rows=lastEdgeReport; const csv=['scenario,status,steps,diagnostics',...rows.map(r=>[r.scenario,r.status,r.steps,r.diagnostics].map(csvEscape).join(','))].join('\n');downloadText('edge-case-report.csv',csv,'text/csv');
    });
    $('edge-algorithm').dispatchEvent(new Event('change'));
  }

  // ---------- Recursion tree ----------
  let rtPlayer=null;
  function setupRecursion(){
    if(!$('rt-run'))return;
    rtPlayer=createStepPlayer({playerEl:$('rt-player'),statusEl:$('rt-status'),codeEl:null,onRenderStep:(s,steps,i)=>{if(!steps.length)return;const key=$('rt-algorithm').value;if(key==='fib')renderFibonacciTree($('rt-svg'),steps,i);else renderFactorialTree($('rt-svg'),s);},getDescription:s=>s.description,getLine:()=>null,getSound:s=>s.phase==='return'||s.phase==='base'?{type:'chime',kind:'pop'}:null});
    allPlayers.push(rtPlayer);
    $('rt-run').addEventListener('click',()=>{const n=Math.max(0,Math.min(8,Math.floor(Number($('rt-n').value))));const key=$('rt-algorithm').value;if(key==='fib'){const run=fibonacciRecursiveSteps(n);$('rt-calls').textContent=run.totalCalls;$('rt-result').textContent=run.result;rtPlayer.load(run.steps);}else{const run=recursionSteps(n);$('rt-calls').textContent=run.steps.filter(s=>s.phase==='call').length;$('rt-result').textContent=run.result;rtPlayer.load(run.steps);}});
  }
  function renderFactorialTree(svg,step){svg.innerHTML='';const stack=step?.callStack||[];if(!stack.length){svg.innerHTML='<text x="350" y="250" text-anchor="middle" fill="currentColor">Return to see the final result.</text>';return;}const gap=72;stack.forEach((f,i)=>{const x=350,y=60+i*gap;const c=svgEl('circle',{cx:x,cy:y,r:25,fill:'var(--panel-2)',stroke:i===stack.length-1?'var(--accent-recursiontree)':'var(--border)','stroke-width':2});svg.appendChild(c);const t=svgEl('text',{x,y:y+5,'text-anchor':'middle',fill:'var(--text)','font-size':12,'font-weight':700});t.textContent=`fact(${f.n})`;svg.appendChild(t);if(i<stack.length-1)svg.appendChild(svgEl('line',{x1:x,y1:y+25,x2:x,y2:y+gap-25,stroke:'var(--border)','stroke-width':2}));});}

  // ---------- Graph builder ----------
  let gbPlayer=null, gbGraph=null;
  function setupGraph(){
    if(!$('gb-run'))return;
    function refreshStarts(){let g;try{g=$('gb-algorithm').value==='dijkstra'?parseWeightedGraph($('gb-edges').value,$('gb-directed').checked):parseGraph($('gb-edges').value,$('gb-directed').checked);}catch{return;}$('gb-start').innerHTML='';(g.nodes||[]).forEach(n=>{const o=document.createElement('option');o.value=n;o.textContent=n;$('gb-start').appendChild(o);});}
    $('gb-edges').addEventListener('input',refreshStarts);$('gb-algorithm').addEventListener('change',refreshStarts);refreshStarts();
    $('gb-sample').addEventListener('click',()=>{$('gb-edges').value='A-B:4,A-C:7,B-C:2,B-D:5,C-D:1,D-E:3';$('gb-algorithm').value='dijkstra';refreshStarts();});
    gbPlayer=createStepPlayer({playerEl:$('gb-player'),statusEl:$('gb-status'),codeEl:null,onRenderStep:(s)=>{if(gbGraph)renderGraph($('gb-svg'),gbGraph,s,{accentVar:'--accent-graphbuilder'});},getDescription:s=>s.description,getLine:()=>null,getSound:s=>s.updated?{type:'chime',kind:'found'}:null});
    allPlayers.push(gbPlayer);
    $('gb-run').addEventListener('click',()=>{try{const key=$('gb-algorithm').value, directed=$('gb-directed').checked;gbGraph=key==='dijkstra'?parseWeightedGraph($('gb-edges').value,directed):parseGraph($('gb-edges').value,directed);const start=$('gb-start').value;let run=key==='bfs'?bfsSteps(gbGraph,start):key==='dfs'?dfsSteps(gbGraph,start):dijkstraSteps(gbGraph,start);$('gb-title').textContent=`${key.toUpperCase()} on your graph`;gbPlayer.load(run.steps,{autoplay:true});}catch(e){$('gb-status').textContent=e.message;}});
  }

  function init(){setupPlayground();setupComplexity();setupEdge();setupRecursion();setupGraph();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
