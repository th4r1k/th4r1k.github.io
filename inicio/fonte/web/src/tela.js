// Tudo que é texto e botão por cima do mar
import * as T from 'three';
import { APPS as TODOS, EMAIL, ILHAS, cartao, no } from './dados.js';
const LING = document.documentElement.lang, APPS = TODOS.map(a => no(a, LING)), t_ = (pt, en) => LING === 'en' ? en : pt;
const $ = s => document.querySelector(s), raiz = document.documentElement, ROTA = ILHAS.map(i => i.id), app = id => APPS.find(a => a.id === id);
async function copia(texto, b, feito) { let ok = false; try { await navigator.clipboard.writeText(texto); ok = true } catch { const t = document.createElement('textarea'); t.value = texto; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.append(t); t.select(); t.setSelectionRange(0, 999); try { ok = document.execCommand('copy') } catch { } t.remove() } const a = b.dataset.txt ||= b.textContent; b.textContent = ok ? feito : t_('Não deu para copiar', 'Could not copy'); $('#aviso').textContent = b.textContent; clearTimeout(b._t); b._t = setTimeout(() => b.textContent = a, 2600) }
export class Tela {
  constructor() {
    if (window.__tela) return window.__tela; window.__tela = this; this.aberta = false; this.atual = null; this.cb = null; this.carta = $('#cartao'); this.rot = {};
    document.addEventListener('click', e => { const b = e.target.closest('[data-copia]'); if (b) { e.preventDefault(); copia(b.dataset.copia === 'pix' ? $('#lista').dataset.pix : EMAIL, b, t_('Copiado', 'Copied')) } const l = e.target.closest('[data-lista]'); if (l) { e.preventDefault(); this.lista(true, l.dataset.lista) } if (e.target.closest('[data-fecha]')) { e.preventDefault(); this.lista(false) } });
    addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (this.aberta) this.lista(false); else if (this.atual && !this.destino) this.cb?.livre() });
    $('#marca').addEventListener('click', () => this.ir('farol')); $('#ant').addEventListener('click', () => this.passo(-1)); $('#prox').addEventListener('click', () => this.passo(1)); $('#sai').addEventListener('click', () => this.cb?.livre());
    const L = $('#livros'); L.addEventListener('toggle', () => { if (L.open) this.estantes() });
    const h = location.hash.slice(1); if (raiz.classList.contains('espera')) this.espera(h); if (/^(lista|contato|pix|livros)$/.test(h)) this.lista(true, h === 'lista' ? 'topo' : h);
    // um botão tocado antes de este código chegar vale agora
    const q = window.toque; window.toque = null; q?.click();
  }
  /** a busca e as abas das estantes chegam quando a lista abre */
  estantes() { const L = $('#livros'); return this.est ||= import('/biblioteca/estante.js?v=' + L.dataset.ver).then(m => m.liga(L)).catch(e => { this.est = null; console.warn(e) }) }
  sem3d() { raiz.classList.remove('js', 'pronto', 'dentro', 'espera'); raiz.classList.add('sem3d'); $('#lista').inert = false; $('#mar').remove?.() }
  pronto() { raiz.classList.add('pronto'); const b = $('#navegar'); b.disabled = false; b.textContent = t_('Navegar', 'Set sail') }
  liga(cb) {
    this.cb = cb; $('#navegar').addEventListener('click', () => cb.comeca());
    const c = $('#rotulos'); for (const id of ROTA) { const a = app(id), b = document.createElement('button'); b.className = 'rot'; b.tabIndex = -1; b.textContent = a ? a.curto : t_('Contato', 'Contact'); b.style.cssText = a ? `--c:${a.cor};--t:${a.tinta}` : '--c:#fff;--t:#14213f'; b.addEventListener('click', () => cb.vai(id)); c.append(b); this.rot[id] = { el: b, v: 0, vis: null, w: 0, n: 0, o: 0, quer: 0 } }
  }
  /** enquanto o mar carrega, trocar de ilha só muda o destino */
  ir(id) { if (!this.destino) return this.cb.vai(id); try { history.replaceState(history.state, '', '#' + id) } catch { } this.espera(id) }
  passo(d) { const de = this.destino || this.alvo || this.atual || (d > 0 ? null : 'farol'); let i; if (!de) { const p = this.cb.perto(); i = p === 'farol' ? 1 : ROTA.indexOf(p) } else i = (ROTA.indexOf(de) + d + ROTA.length) % ROTA.length; this.ir(ROTA[i]) }
  /** quem volta de um app vê logo o cartão da ilha; o mar aparece em volta quando chega */
  espera(id) { this.destino = id; raiz.classList.add('dentro', 'espera'); $('#abertura').inert = true; this.ilha(id); $('#chegando span').textContent = app(id) ? t_('Chegando à ilha', 'Arriving at the island') : t_('Chegando ao farol', 'Arriving at the lighthouse') }
  chegou() { this.destino = null; raiz.classList.remove('espera') }
  desiste() { this.destino = this.atual = null; raiz.classList.remove('dentro', 'espera'); $('#abertura').inert = this.aberta; this.fina('') }
  comeca() { raiz.classList.add('dentro'); $('#abertura').inert = true; this.fina('') }
  fina(txt) { const c = this.carta; c.className = 'fina'; c.style.cssText = ''; $('#miolo').innerHTML = `<p class="dica">${txt}</p>`; this.alt = 0 }
  dica() { this.fina(matchMedia('(pointer: coarse)').matches ? t_('Toque no mar ou em uma ilha', 'Tap the sea or an island') : t_('Clique no mar ou em uma ilha. As setas do teclado também servem', 'Click the sea or an island. The arrow keys work too')) }
  rumo(id) { this.alvo = id; this.atual = null; const a = app(id); this.fina(a ? t_(`Indo para ${a.curto}`, `Heading to ${a.curto}`) : t_('Indo para o farol', 'Heading to the lighthouse')) }
  ilha(id) {
    if (!id) { if (this.atual) { this.atual = null; this.alvo = null; this.dica() } return } const a = app(id), c = this.carta, m = $('#miolo'), ja = c.dataset.id === id && c.classList.contains('cheia'); if (ja && id === this.atual) return; this.alvo = null; this.atual = id;
    // na espera o cartão já veio pronto na página: refazer perderia um toque em Abrir
    if (ja); else if (a) { c.className = 'cheia'; c.dataset.id = id; [c.style.cssText, m.innerHTML] = cartao(a, LING) }
    else { c.className = 'cheia farol'; c.style.cssText = '--c:#ffffff;--t:#14213f;--f:#d8402f'; c.dataset.id = id; m.innerHTML = `<h2>${t_('Contato', 'Contact')}</h2><p>${t_('Tudo aqui é gratuito, para divulgar e compartilhar conhecimento. Pedidos, sugestões e correções:', 'Everything here is free, to spread and share knowledge. Requests, suggestions and corrections:')} <b>${EMAIL}</b></p><p>${t_('Gostou e quer ajudar a continuar? Doe pelo Pix. A chave é o mesmo e-mail.', 'Did you like it and want to help keep it going? Donate through Pix, the Brazilian instant payment system. The key is the same e-mail.')}</p><div class="bts"><a class="bt" href="${$('#lista').dataset.mail}">${t_('Escrever e-mail', 'Write an e-mail')}</a><button class="bt" type="button" data-copia="chave">${t_('Copiar chave Pix', 'Copy Pix key')}</button><button class="bt leve" type="button" data-lista="pix">QR code</button></div>` }
    const p = ROTA.indexOf(id), nm = i => { const q = ROTA[(i + ROTA.length) % ROTA.length]; return app(q)?.curto || t_('Contato', 'Contact') }; $('#ant').setAttribute('aria-label', t_('Ir para ', 'Go to ') + nm(p - 1)); $('#prox').setAttribute('aria-label', t_('Ir para ', 'Go to ') + nm(p + 1)); this.alt = 0;
  }
  ocupa() { if (!this.atual) return 0; if (!this.alt) this.alt = this.carta.offsetHeight / innerHeight; return Math.min(.55, this.alt) }
  lista(abre, onde) {
    const l = $('#lista'); if (abre === this.aberta) return; this.aberta = abre; raiz.classList.toggle('lista', abre); l.inert = !abre; for (const q of ['#pe', '#topo', '#rotulos']) $(q).inert = abre; if (!raiz.classList.contains('dentro')) $('#abertura').inert = abre;
    if (abre) { this.estantes(); if (onde === 'livros') $('#livros').open = true; this.foco = document.activeElement; l.scrollTop = 0; const a = onde && onde !== 'topo' ? l.querySelector('#' + onde) : null; (a || l.querySelector('h2')).focus({ preventScroll: true }); if (a) a.scrollIntoView({ block: 'start' }) } else this.foco?.focus?.({ preventScroll: true });
  }
  rotulos(l, cam, modo, W, H, ilha) {
    if (!this.letras) { this.letras = 1; document.fonts?.ready.then(() => { for (const k in this.rot) this.rot[k].w = 0 }) }      // a largura muda quando a letra do site chega
    const v = this._v ||= new T.Vector3(), topo = W < 760 ? 118 : 96, meio = Math.tan(cam.fov * Math.PI / 360) * cam.aspect, farol = l.find(i => i.id === 'farol'), o = [];
    for (const i of l) {
      const r = this.rot[i.id]; if (!r) continue; r.quer = 0; if (!i.pronta || !i.rot || modo === 'abertura' || i === ilha) continue;
      // a placa vale enquanto algum pedaço da ilha aparece: perto da borda ela encosta no lado da tela
      v.copy(i.rot).project(cam); const d = cam.position.distanceTo(i.rot), folga = Math.min(.6, i.r / (d * meio)); if (v.z >= 1 || Math.abs(v.x) > 1 + folga || v.y > 3 || v.y < -.6) continue;
      // ilha inteira escondida atrás da torre do farol: o nome dela em cima dos livros só confunde
      if (i !== farol) { const cx = cam.position.x - farol.px, cz = cam.position.z - farol.pz, dx = i.px - cam.position.x, dz = i.pz - cam.position.z, u = -(cx * dx + cz * dz) / (dx * dx + dz * dz); if (u > 0 && u < 1 && Math.hypot(cx + dx * u, cz + dz * u) + i.r * u * .8 < 11) continue }
      let a = Math.min(1, Math.max(0, (d - 5) / 8)) * (d > 330 ? Math.max(0, 1 - (d - 330) / 60) : 1); r.x = (v.x * .5 + .5) * W; if (modo === 'ilha') a *= W < H || Math.abs(r.x - W * .63) < W * .15 ? 0 : .92; if (a <= .1) continue;
      r.w ||= r.el.offsetWidth; r.d = d; r.s = Math.min(1, .74 + 26 / d); const m = r.w * r.s / 2 + 8; r.cx = Math.min(W - m, Math.max(m, r.x)); r.cy = Math.max(topo, (.5 - v.y * .5) * H); r.quer = a; o.push(r);
    }
    // placas que se atropelam: a mais perto fica no lugar e a de trás sobe um andar, com a haste mais comprida. Só some, naquele quadro, a que não achar lugar
    o.sort((p, q) => p.d - q.d); const posto = [];
    for (const r of o) {
      const cabe = (n, f) => { const y = r.cy - n * 40; return y >= topo && !posto.some(q => Math.abs(q.cx - r.cx) < (q.w * q.s + r.w * r.s) / 2 + f && Math.abs(q.cy - q.n * 40 - y) < 36 + f / 3) };
      const antes = r.n, n = [0, 1, 2, 3, -1, -2].find(n => cabe(n, n === antes ? 4 : 14)); if (n === undefined) r.quer = 0; else { if (r.v < .03) r.o = n * 40; r.n = n; posto.push(r) }
    }
    for (const i of l) {
      const r = this.rot[i.id]; if (!r) continue; r.v += (r.quer - r.v) * .16; const vis = r.v > .03; if (vis !== r.vis) { r.vis = vis; r.el.style.visibility = vis ? 'visible' : 'hidden' } if (!vis) continue;
      r.o += ((r.n || 0) * 40 - r.o) * .18; r.el.style.transform = `translate(${r.cx.toFixed(1)}px,${(r.cy - r.o).toFixed(1)}px) translate(-50%,-100%) scale(${r.s.toFixed(3)})`; r.el.style.setProperty('--h', (22 + Math.max(0, r.o) / r.s).toFixed(0) + 'px'); r.el.style.opacity = r.v.toFixed(2); r.el.style.zIndex = 1000 - Math.round(r.d);
    }
  }
}
