(() => {
  'use strict';
  const path = window.location.pathname.replace(/index\.html$/, '') || '/';
  if (path !== '/') return;
  const targetContainer = document.querySelector('main');
  if (!targetContainer || document.getElementById('mega-countdown')) return;
  const box = document.createElement('section');
  box.id='mega-countdown'; box.className='mx-auto mb-6 max-w-5xl rounded-3xl border border-green-200 bg-white p-5 text-center shadow-sm sm:p-7';
  box.innerHTML=`<p class="text-xs font-black uppercase tracking-[.18em] text-green-700">Próximo sorteio em</p><div class="mt-3 grid grid-cols-3 gap-3"><div><strong id="cd-h" class="block text-3xl font-black text-slate-900 sm:text-4xl">--</strong><span class="text-xs font-bold text-slate-500">HORAS</span></div><div><strong id="cd-m" class="block text-3xl font-black text-slate-900 sm:text-4xl">--</strong><span class="text-xs font-bold text-slate-500">MINUTOS</span></div><div><strong id="cd-s" class="block text-3xl font-black text-slate-900 sm:text-4xl">--</strong><span class="text-xs font-bold text-slate-500">SEGUNDOS</span></div></div><p id="cd-meta" class="mt-3 text-sm font-bold text-slate-500">Carregando próximo concurso...</p>`;
  const brand=document.getElementById('mega-brand-banner'); (brand||targetContainer.firstElementChild)?.insertAdjacentElement('afterend',box);
  function parseBRDate(s){const m=String(s||'').match(/(\d{2})\/(\d{2})\/(\d{4})/); if(!m)return null; return new Date(`${m[3]}-${m[2]}-${m[1]}T21:00:00-03:00`)}
  function tick(target,meta){const diff=Math.max(0,target-Date.now()),h=Math.floor(diff/3600000),m=Math.floor((diff%3600000)/60000),s=Math.floor((diff%60000)/1000);document.getElementById('cd-h').textContent=String(h).padStart(2,'0');document.getElementById('cd-m').textContent=String(m).padStart(2,'0');document.getElementById('cd-s').textContent=String(s).padStart(2,'0');document.getElementById('cd-meta').textContent=meta;}
  fetch('/api/caixa/megasena',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error();return r.json()}).then(data=>{const target=parseBRDate(data.dataProximoConcurso); if(!target)throw new Error(); const meta=`Concurso ${data.numeroConcursoProximo} • ${data.dataProximoConcurso} • previsão a partir das 21h`; tick(target,meta); setInterval(()=>tick(target,meta),1000);}).catch(()=>{document.getElementById('cd-meta').textContent='Não foi possível carregar a data do próximo concurso.'});
})();