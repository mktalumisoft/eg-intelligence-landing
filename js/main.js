/* EG Intelligence · landing page (v2). Sem dependências. */
(function () {
  var CFG = window.EG_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var mobile = matchMedia('(max-width: 620px)').matches;

  /* ---- links: login, WhatsApp (com mensagem por botão) e e-mail ---- */
  if (CFG.accessUrl) $$('[data-access]').forEach(function (a) { a.href = CFG.accessUrl; });
  /* "Quero contratar": vai para a página de contratação; o plano escolhido segue em ?plano= */
  $$('[data-contratar]').forEach(function (a) {
    var u = CFG.contractUrl || '#';
    if (u !== '#' && a.dataset.plano) u += (u.indexOf('?') < 0 ? '?' : '&') + 'plano=' + encodeURIComponent(a.dataset.plano);
    a.href = u;
  });
  if (CFG.whatsapp) $$('[data-whats]').forEach(function (a) {
    var msg = a.getAttribute('data-msg') || CFG.whatsappMsg || '';
    a.href = 'https://wa.me/' + CFG.whatsapp + (msg ? '?text=' + encodeURIComponent(msg) : '');
    a.target = '_blank'; a.rel = 'noopener';
  });
  if (CFG.email) $$('[data-mail]').forEach(function (a) {
    a.href = 'mailto:' + CFG.email + '?subject=' + encodeURIComponent('Demonstração EG Intelligence');
    if (a.hasAttribute('data-mail-text')) a.textContent = CFG.email;
  });

  /* ---- menu e barra de CTA do celular ---- */
  var nav = $('#nav'), fab = $('#fab'), hero = $('.hero'), cta = $('#contato'), tick = false;
  function onScroll() {
    if (tick) return; tick = true;
    requestAnimationFrame(function () {
      tick = false;
      nav.classList.toggle('is-solid', scrollY > 40);
      fab.classList.toggle('on', scrollY > hero.offsetHeight * .6 && cta.getBoundingClientRect().top > innerHeight * .9);
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- pergunta da dor: palavras surgem ao entrar na tela ---- */
  var st = $('#statement');
  if (st) {
    var words = st.textContent.trim().split(/\s+/);
    st.innerHTML = words.map(function (w, i) {
      var hl = /^(digitando|comparando)$/.test(w) ? ' hl' : '';
      return '<span class="w' + hl + '" style="--i:' + i + '">' + w + '</span>';
    }).join(' ');
  }

  /* ---- revelações ---- */
  var groups = ['.head', '.pains li', '.pains__note', '.path', '.cycle__title', '.flow li', '.flow__base', '.tsec__head', '.tsec__screen', '.tsec__body > *', '.compare', '.agents__media', '.agents__txt', '.strip__in', '.credits__txt', '.credits__media', '.plan', '.card', '.faq details', '.cta__txt', '.cta__actions'];
  if (hasIO && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add(e.target === st ? 'play' : 'in'); io.unobserve(e.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    groups.forEach(function (sel) {
      $$(sel).forEach(function (el, i) { el.setAttribute('data-rise', ''); el.style.setProperty('--d', (i % 4) * .08 + 's'); io.observe(el); });
    });
    if (st) io.observe(st);
  } else if (st) st.classList.add('play');

  /* ---- vídeos curtos em loop: versão quadrada no celular; tocam só quando aparecem;
         botão pausar (WCAG 2.2.2) ---- */
  $$('video.loop').forEach(function (v) {
    var src = (mobile && v.dataset.srcM) || v.dataset.src;
    v.poster = (mobile && v.dataset.posterM) || v.dataset.poster;
    var loaded = false;
    function load() { if (!loaded) { loaded = true; v.src = src; } }
    var box = v.parentElement, btn = $('.pause', box), userPaused = reduce;
    function sync() { if (btn) { btn.setAttribute('aria-pressed', userPaused); btn.setAttribute('aria-label', userPaused ? 'Reproduzir vídeo' : 'Pausar vídeo'); } }
    sync();
    if (btn) btn.addEventListener('click', function () {
      userPaused = !userPaused; sync();
      if (userPaused) v.pause(); else { load(); v.play().catch(function () {}); }
    });
    if (!hasIO) { if (!userPaused) { load(); v.autoplay = true; } return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !userPaused) { load(); v.play().catch(function () {}); }
        else if (loaded) v.pause();
      });
    }, { threshold: .35 }).observe(v);
  });

  /* ---- antes / depois: mouse e teclado pelo range; no toque, só o puxador arrasta ---- */
  $$('.compare').forEach(function (c) {
    var r = $('.compare__range', c), h = $('.compare__handle', c);
    function set(p, user) {
      p = Math.max(0, Math.min(100, +p));
      c.style.setProperty('--pos', p + '%');
      if (user) {
        r.value = Math.round(p);
        r.setAttribute('aria-valuetext', Math.round(p) + '% ' + (r.dataset.a || 'foto da obra') + ', ' + (100 - Math.round(p)) + '% ' + (r.dataset.b || 'fachada gerada'));
        c.dataset.touched = '1';
      }
    }
    r.addEventListener('input', function () { set(r.value, true); });
    r.addEventListener('pointerdown', function () { c.dataset.touched = '1'; });
    r.addEventListener('keydown', function () { c.dataset.touched = '1'; });
    h.addEventListener('pointerdown', function (e) {
      e.preventDefault(); h.setPointerCapture(e.pointerId);
      function move(ev) { var b = c.getBoundingClientRect(); set((ev.clientX - b.left) / b.width * 100, true); }
      function up() { h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); }
      h.addEventListener('pointermove', move); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
    });
    /* dica de movimento uma vez, quando aparece */
    if (hasIO && !reduce) {
      new IntersectionObserver(function (es, o) {
        if (!es[0].isIntersecting) return; o.disconnect();
        var t0 = null;
        function step(t) {
          if (c.dataset.touched) return;
          if (!t0) t0 = t;
          var k = (t - t0) / 1600;
          if (k >= 1) { set(50); return; }
          set((50 + Math.sin(k * Math.PI * 2) * 22).toFixed(2));
          requestAnimationFrame(step);
        }
        setTimeout(function () { requestAnimationFrame(step); }, 350);
      }, { threshold: .6 }).observe(c);
    }
  });

  /* ---- chat dos Agentes IA: mensagens chegam uma a uma ---- */
  var chat = $('.chat');
  if (chat && hasIO && !reduce) {
    chat.classList.add('anim');
    var msgs = $$('.msg', chat);
    new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting) return; o.disconnect();
      msgs.forEach(function (m, i) { setTimeout(function () { m.classList.add('on'); }, 300 + i * 1100); });
    }, { threshold: .5 }).observe(chat);
  }

  /* ---- brilhos de fundo: param fora da tela ---- */
  if (hasIO) $$('.glow').forEach(function (g) {
    new IntersectionObserver(function (es) { g.classList.toggle('off', !es[0].isIntersecting); }).observe(g.parentElement);
  });

  /* ---- menu: marca a seção visível ---- */
  if (hasIO) {
    var links = $$('.nav__links a');
    var navIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + e.target.id;
          if (on) { a.setAttribute('aria-current', 'true'); if (a.scrollIntoView && innerWidth <= 1060) a.parentElement.scrollTo({ left: a.offsetLeft - 20, behavior: reduce ? 'auto' : 'smooth' }); }
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var t = $(a.getAttribute('href')); if (t) navIO.observe(t); });
  }

  /* ---- hero: vídeo da plataforma + quadro dos Agentes IA, com abas sincronizadas ---- */
  var hv = $('#heroVideo');
  if (hv) {
    var stage = $('#heroStage'), scr = $('.hero__screen', stage), hbtn = $('.pause', scr), agent = $('#heroAgent');
    var amsgs = $$('.msg', agent), AGENT_MS = 7000, END = 25.55;
    var tabs = $$('.hero__tabs button', stage);
    var marks = tabs.map(function (b) { return b.dataset.t === 'agent' ? null : +b.dataset.t; });
    var ai = tabs.length - 1;
    if (mobile && hv.dataset.srcM) { hv.poster = hv.dataset.posterM; hv.src = hv.dataset.srcM; }
    var hPaused = reduce, inAgent = false, aStart = 0, aElapsed = 0, aTimers = [];
    if (reduce) { hv.removeAttribute('autoplay'); hv.pause(); }
    function hsync() { hbtn.setAttribute('aria-pressed', hPaused); hbtn.setAttribute('aria-label', hPaused ? 'Reproduzir vídeo' : 'Pausar vídeo'); }
    hsync();
    function clearA() { aTimers.forEach(clearTimeout); aTimers = []; }
    function showMsgs() {
      clearA();
      amsgs.forEach(function (m, i) { aTimers.push(setTimeout(function () { m.classList.add('on'); }, 300 + i * 1300)); });
    }
    function enterAgent() {
      inAgent = true; aElapsed = 0; aStart = performance.now(); hv.pause();
      amsgs.forEach(function (m) { m.classList.remove('on'); });
      agent.classList.add('on'); agent.setAttribute('aria-hidden', 'false');
      if (hPaused) amsgs.forEach(function (m) { m.classList.add('on'); }); else showMsgs();
    }
    function leaveAgent(t) {
      inAgent = false; clearA(); agent.classList.remove('on'); agent.setAttribute('aria-hidden', 'true');
      hv.currentTime = t || 0; if (!hPaused) hv.play().catch(function () {});
    }
    hbtn.addEventListener('click', function () {
      hPaused = !hPaused; hsync();
      if (inAgent) {
        if (hPaused) { aElapsed += performance.now() - aStart; clearA(); amsgs.forEach(function (m) { m.classList.add('on'); }); }
        else aStart = performance.now();
      } else if (hPaused) hv.pause(); else hv.play().catch(function () {});
    });
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { if (i === ai) enterAgent(); else leaveAgent(marks[i] + .05); });
    });
    hv.addEventListener('timeupdate', function () { if (!inAgent && hv.currentTime >= END) enterAgent(); });
    hv.addEventListener('ended', function () { if (!inAgent) enterAgent(); });
    /* barras de progresso e fim do quadro dos Agentes */
    function frame() {
      var t = hv.currentTime, now = performance.now();
      if (inAgent && !hPaused && aElapsed + now - aStart >= AGENT_MS) leaveAgent(0);
      tabs.forEach(function (b, i) {
        var on, done, k = 0;
        if (i === ai) { on = inAgent; done = false; if (on) k = Math.min(1, (aElapsed + (hPaused ? 0 : now - aStart)) / AGENT_MS); }
        else {
          var a = marks[i], z = i < ai - 1 ? marks[i + 1] : END;
          on = !inAgent && t >= a && t < z; done = inAgent || t >= z; if (on) k = (t - a) / (z - a);
        }
        b.classList.toggle('on', on); b.classList.toggle('done', done);
        b.querySelector('.hero__bar i').style.width = on ? (k * 100).toFixed(1) + '%' : '';
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    /* pausa fora da tela */
    if (hasIO) new IntersectionObserver(function (es) {
      if (inAgent) return;
      if (es[0].isIntersecting) { if (!hPaused) hv.play().catch(function () {}); } else hv.pause();
    }, { threshold: .2 }).observe(hv);
    /* inclinação: 18° no topo, 0° quando o vídeo chega ao meio da tela */
    if (!reduce && !mobile) {
      var tk = false;
      function tilt() {
        tk = false;
        var r = stage.getBoundingClientRect(), k = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .75)));
        var deg = 18 * (1 - k) * (1 - k * .2);
        scr.style.setProperty('--tilt', deg.toFixed(2) + 'deg');
      }
      addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(tilt); } }, { passive: true });
      addEventListener('resize', tilt); tilt();
    }
  }

  /* ---- menu Ferramentas (abre no clique, no foco e ao passar o mouse; Esc fecha) ---- */
  var dd = $('#dd');
  if (dd) {
    var ddBtn = $('.dd__btn', dd), ddT, ddHover = 0;
    function ddSet(open) { dd.classList.toggle('open', open); ddBtn.setAttribute('aria-expanded', open); }
    ddBtn.addEventListener('click', function () {
      if (Date.now() - ddHover < 600) { ddSet(true); return; }   /* acabou de abrir pelo mouse: mantém */
      ddSet(!dd.classList.contains('open'));
    });
    if (matchMedia('(hover: hover)').matches) {
      dd.addEventListener('mouseenter', function () { clearTimeout(ddT); if (!dd.classList.contains('open')) ddHover = Date.now(); ddSet(true); });
      dd.addEventListener('mouseleave', function () { ddT = setTimeout(function () { ddSet(false); }, 180); });
    }
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) ddSet(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dd.classList.contains('open')) { ddSet(false); ddBtn.focus(); } });
    $$('.dd__menu a', dd).forEach(function (a) { a.addEventListener('click', function () { ddSet(false); }); });
  }

  /* ---- cookies: aviso, preferências e escolha guardada no navegador ---- */
  var KEY = 'eg-cookies', ck = $('#ck'), ckd = $('#ckd');
  function readC() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function saveC(an, mk) {
    var v = { v: 1, necessarios: true, desempenho: !!an, marketing: !!mk, data: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {}
    window.EG_CONSENT = v;
    document.dispatchEvent(new CustomEvent('eg:consent', { detail: v }));
    ck.hidden = true; document.body.classList.remove('ck-open');
    if (ckd.open) ckd.close();
  }
  function openPrefs() {
    var c = readC() || {};
    $('#ckAnalytics').checked = !!c.desempenho; $('#ckMarketing').checked = !!c.marketing;
    if (ckd.showModal) ckd.showModal(); else ckd.setAttribute('open', '');
  }
  if (ck && ckd) {
    var cur = readC();
    window.EG_CONSENT = cur;
    if (!cur) { ck.hidden = false; document.body.classList.add('ck-open'); }
    $$('[data-cookie-prefs]').forEach(function (b) { b.addEventListener('click', openPrefs); });
    $$('[data-cookie]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.dataset.cookie;
        if (a === 'accept') saveC(true, true);
        else if (a === 'reject') saveC(false, false);
        else saveC($('#ckAnalytics').checked, $('#ckMarketing').checked);
      });
    });
  }
})();
