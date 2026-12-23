/* operario.js — roda dentro do worker, junto de regras, busca e bots */
onmessage = e => {
  const { id, f, fen, hist, op } = e.data; try {
    const p = new Regras.Pos(fen); for (const u of hist || []) { const m = p.deUci(u); if (!m) break; p.joga(m); }
    if (f === 'bot') { const m = Bots.lance(p, op); postMessage({ id, r: m ? p.uci(m) : '' }); }
    else { const r = Busca.pensa(p, op); postMessage({ id, r: { prof: r.prof, linhas: r.linhas.map(l => ({ v: l.v, pv: l.pv.reduce((o, m) => { if (o.q) { o.a.push(o.q.uci(m)); o.q.joga(m); } return o; }, { a: [], q: p.copia() }).a })) } }); }
  } catch (x) { postMessage({ id, erro: String(x && x.message || x) }); }
};
