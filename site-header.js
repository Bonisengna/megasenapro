(() => {
  'use strict';
  const nav = document.querySelector('nav[aria-label="Navegação principal"]') || document.querySelector('nav');
  if (!nav || document.getElementById('mega-site-nav')) return;
  const path = window.location.pathname.replace(/index\.html$/, '') || '/';
  const style = document.createElement('style');
  style.textContent = `
    .ms-nav{box-sizing:border-box;width:100%;max-width:72rem;margin:0 auto .8rem;padding:.75rem 1rem;background:#fff;border:1px solid #e2e8f0;border-radius:1rem;box-shadow:0 1px 3px rgba(15,23,42,.08)}
    .ms-nav-links{display:flex;align-items:center;gap:.45rem;overflow-x:auto;white-space:nowrap;scrollbar-width:thin}
    .ms-link{flex:0 0 auto;padding:.68rem .9rem;border-radius:.7rem;color:#334155;font-size:.9rem;font-weight:800;text-decoration:none}
    .ms-link:hover{background:#f0fdf4;color:#166534}.ms-link.active{background:#dcfce7;color:#166534}
    .ms-cross{box-sizing:border-box;width:calc(100% - 2rem);max-width:72rem;margin:.5rem auto 1rem;padding:.72rem 1rem;border-radius:1rem;background:linear-gradient(90deg,#581c87,#312e81);color:#fff;text-align:center;font-size:.88rem;font-weight:800}
    .ms-cross a{color:#fff;text-decoration:underline;text-underline-offset:3px}
    .ms-brand{box-sizing:border-box;width:calc(100% - 2rem);max-width:72rem;margin:0 auto 1rem;padding:2.2rem 1.4rem 1.7rem;text-align:center;color:#fff;border:1px solid rgba(74,222,128,.35);border-radius:1.5rem;background:linear-gradient(120deg,#052e16 0%,#166534 50%,#064e3b 100%);box-shadow:0 12px 28px rgba(15,23,42,.16)}
    .ms-brand h1{margin:0;font-size:clamp(2.5rem,7vw,4.4rem);line-height:1;font-weight:900;letter-spacing:-.045em}.ms-brand .pro{color:#86efac}
    .ms-brand p{max-width:40rem;margin:.9rem auto 0;color:#dcfce7;font-size:clamp(1rem,3vw,1.3rem);line-height:1.45;font-weight:800}
    .ms-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:.75rem;margin-top:1.3rem}.ms-btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:.78rem 1.15rem;border-radius:.85rem;font-size:.95rem;font-weight:900;text-decoration:none}
    .ms-btn-primary{background:#fff;color:#14532d}.ms-btn-secondary{border:1px solid rgba(255,255,255,.5);background:rgba(255,255,255,.08);color:#fff}
    .ms-trust{margin-top:1.1rem;color:#bbf7d0;font-size:.76rem;font-weight:700}
    @media(min-width:900px){.ms-nav-links{justify-content:center}}
    @media(max-width:480px){.ms-cross,.ms-brand{width:calc(100% - 1rem)}.ms-btn{width:100%}}
  `;
  document.head.appendChild(style);
  const links = [['/','Gerador'],['/simulador/','Simulador'],['/resultados/','Resultados'],['/estatisticas/','Estatísticas'],['/probabilidades/','Probabilidades'],['/como-funciona/','Como funciona'],['/jogo-responsavel/','Jogo responsável']];
  nav.id='mega-site-nav'; nav.className='ms-nav';
  nav.innerHTML=`<div class="ms-nav-links">${links.map(([href,label])=>`<a href="${href}" class="ms-link${path===href||(href!=='/'&&path.startsWith(href))?' active':''}">${label}</a>`).join('')}</div>`;
  nav.insertAdjacentHTML('afterend', `<div class="ms-cross">Também usa Lotofácil? <a href="https://lotofacil.caza85imoveis.com.br/">Acesse o Lotofácil Pro</a></div>`);
  if(path==='/'){
    const banner=document.createElement('section'); banner.id='mega-brand-banner'; banner.className='ms-brand';
    banner.innerHTML=`<h1>Mega-Sena <span class="pro">Pro</span></h1><p>Resultados, estatísticas e combinações da Mega-Sena em um só lugar.</p><div class="ms-actions"><a class="ms-btn ms-btn-primary" href="#gerador">Gerar meus jogos</a><a class="ms-btn ms-btn-secondary" href="/resultados/">Ver último resultado</a></div><div class="ms-trust">Ferramenta gratuita • Resultados atualizados • Sem garantia de prêmio</div>`;
    document.querySelector('.ms-cross').insertAdjacentElement('afterend', banner);
  }
})();