(() => {
  'use strict';

  const path = window.location.pathname.replace(/index\.html$/, '') || '/';
  if (path !== '/') return;

  const targetContainer = document.querySelector('main');
  if (!targetContainer || document.getElementById('mega-countdown')) return;

  const box = document.createElement('section');
  box.id = 'mega-countdown';
  box.className = 'mx-auto mb-6 max-w-5xl rounded-3xl border border-green-200 bg-white p-5 text-center shadow-sm sm:p-7';
  box.innerHTML = `
    <p class="text-xs font-black uppercase tracking-[.18em] text-green-700">Próximo sorteio em</p>
    <div class="mt-3 grid grid-cols-3 gap-3">
      <div>
        <strong id="cd-h" class="block text-3xl font-black text-slate-900 sm:text-4xl">--</strong>
        <span class="text-xs font-bold text-slate-500">HORAS</span>
      </div>
      <div>
        <strong id="cd-m" class="block text-3xl font-black text-slate-900 sm:text-4xl">--</strong>
        <span class="text-xs font-bold text-slate-500">MINUTOS</span>
      </div>
      <div>
        <strong id="cd-s" class="block text-3xl font-black text-slate-900 sm:text-4xl">--</strong>
        <span class="text-xs font-bold text-slate-500">SEGUNDOS</span>
      </div>
    </div>
    <p id="cd-meta" class="mt-3 text-sm font-bold text-slate-500">Carregando próximo concurso...</p>
  `;

  const brand = document.getElementById('mega-brand-banner');
  const reference = brand || targetContainer.firstElementChild;
  if (reference) reference.insertAdjacentElement('afterend', box);
  else targetContainer.prepend(box);

  const hoursEl = document.getElementById('cd-h');
  const minutesEl = document.getElementById('cd-m');
  const secondsEl = document.getElementById('cd-s');
  const metaEl = document.getElementById('cd-meta');

  let timer = null;
  let activeTarget = null;
  let activeMeta = '';

  function parseBRDate(value) {
    const match = String(value || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (!match) return null;

    const day = match[1].padStart(2, '0');
    const month = match[2].padStart(2, '0');
    const year = match[3];
    const date = new Date(`${year}-${month}-${day}T21:00:00-03:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function formatBRDate(date) {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  }

  function getSaoPauloDateParts() {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());

    const map = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return {
      year: Number(map.year),
      month: Number(map.month),
      day: Number(map.day)
    };
  }

  function addCivilDays(year, month, day, amount) {
    const date = new Date(Date.UTC(year, month - 1, day + amount));
    return {
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      day: date.getUTCDate(),
      weekday: date.getUTCDay()
    };
  }

  function nextScheduledDraw() {
    const today = getSaoPauloDateParts();
    const drawWeekdays = new Set([2, 4, 6]); // terça, quinta e sábado

    for (let offset = 0; offset <= 7; offset++) {
      const civil = addCivilDays(today.year, today.month, today.day, offset);
      if (!drawWeekdays.has(civil.weekday)) continue;

      const yyyy = String(civil.year);
      const mm = String(civil.month).padStart(2, '0');
      const dd = String(civil.day).padStart(2, '0');
      const candidate = new Date(`${yyyy}-${mm}-${dd}T21:00:00-03:00`);

      if (candidate.getTime() > Date.now()) return candidate;
    }

    return null;
  }

  function tick() {
    if (!activeTarget) return;

    let diff = activeTarget.getTime() - Date.now();

    if (diff <= 0) {
      diff = 0;
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      metaEl.textContent = 'Horário previsto do sorteio atingido. Aguardando atualização do resultado.';
      return;
    }

    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
    metaEl.textContent = activeMeta;
  }

  function startCountdown(target, meta) {
    activeTarget = target;
    activeMeta = meta;
    if (timer) clearInterval(timer);
    tick();
    timer = setInterval(tick, 1000);
  }

  async function fetchJson(url, timeoutMs = 10000) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        cache: 'no-store',
        signal: controller.signal,
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  function normalizeNextDraw(data) {
    if (!data || typeof data !== 'object') return null;

    const dateText = data.dataProximoConcurso || data.data_proximo_concurso || null;
    const contest = data.numeroConcursoProximo || data.proximoConcurso || data.proximo_concurso || null;
    const target = parseBRDate(dateText);

    if (!target || target.getTime() <= Date.now()) return null;

    return {
      target,
      dateText: formatBRDate(target),
      contest
    };
  }

  async function loadNextDraw() {
    const sources = [
      '/api/caixa/megasena',
      '/api/espelho/megasena/latest'
    ];

    for (const url of sources) {
      try {
        const data = await fetchJson(url);
        const normalized = normalizeNextDraw(data);
        if (!normalized) continue;

        const contestText = normalized.contest ? `Concurso ${normalized.contest} • ` : '';
        startCountdown(
          normalized.target,
          `${contestText}${normalized.dateText} • previsão a partir das 21h`
        );
        return;
      } catch (error) {
        console.warn(`[Mega-Sena Pro] Falha ao consultar ${url}:`, error);
      }
    }

    const scheduled = nextScheduledDraw();
    if (scheduled) {
      startCountdown(
        scheduled,
        `Próximo sorteio previsto • ${formatBRDate(scheduled)} • a partir das 21h`
      );
      return;
    }

    hoursEl.textContent = '--';
    minutesEl.textContent = '--';
    secondsEl.textContent = '--';
    metaEl.textContent = 'Não foi possível determinar a data do próximo sorteio.';
  }

  loadNextDraw();
})();
