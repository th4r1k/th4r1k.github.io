'use strict';
/* Professor Claude: corrige, explica e conversa. Só chama o Claude quando a pessoa toca em enviar.
   Dentro do Claude, responde na própria página. Fora dele, leva o pedido pronto para o app do Claude
   ou, se a pessoa guardou uma chave da API, responde aqui mesmo (js/aparelho.js). */
const PF = {modo: 'corrigir', msgs: [], cena: 0, nivel: 'N5', ocupado: false, s: null};
let professorProprio = () => null;
const FURI = 'Em todo texto japonês, marque a leitura de cada palavra com kanji neste formato: {漢字|かんじ}, e só dos kanji ({食|た}べる, não {食べる|たべる}). Não use romaji. As explicações vão em português do Brasil, curtas e exatas.';
const CENAS = [['Apresentação', 'vocês acabam de se conhecer numa festa em Tóquio; você é a Yuki, universitária'], ['Restaurante', 'você é garçom num restaurante de lámen e o aluno é o cliente'], ['Estação de trem', 'você é funcionário da estação e o aluno quer ir a algum lugar'], ['Entrevista', 'você entrevista o aluno para uma vaga de desenvolvedor numa empresa japonesa, em linguagem polida'], ['Conversa livre', 'vocês são amigos e conversam sobre o dia, no estilo casual']];
async function abreProfessor() {
  const v = $('#v-praticar'); v.dataset.l = 'C';
  v.innerHTML = '<div class="carregando">Chamando o professor…</div>'; scrollTo(0, 0);
  const s = FORA ? professorProprio() : await claude.use('sample').catch(() => null); if (hashAntes !== 'praticar-professor') return;
  if (!s && !FORA) { v.innerHTML = '<div class="carregando"><p>O professor só funciona com o guia aberto no Claude, com a sua conta.</p><p style="margin-top:14px"><a class="bt" href="#praticar">Voltar</a></p></div>'; return; }
  PF.s = s; pintaProfessor();
}
/* o pedido para o app do Claude: pede texto corrido, porque quem vai ler é a pessoa */
const COMLEITURA = 'Escreva a leitura em hiragana entre parênteses depois de cada kanji, assim: 食(た)べる. Não use romaji. Explique em português do Brasil, com frases curtas.';
/* as mesmas situações, contadas pela pessoa */
const CENAS_EU = ['acabamos de nos conhecer numa festa em Tóquio; você é a Yuki, universitária', 'você é garçom num restaurante de lámen e eu sou o cliente', 'você é funcionário da estação e eu quero ir a algum lugar', 'você me entrevista para uma vaga de desenvolvedor numa empresa japonesa, em linguagem polida', 'somos amigos e conversamos sobre o dia, no estilo casual'];
const PONTE = {
  corrigir: (t, p) => `Estudo japonês e escrevi esta frase:\n${t}\n${p ? `\nEu queria dizer: ${p}\n` : ''}\nCorrija só o que está errado ou soa estranho; se estiver certa, diga que está certa. Responda nesta ordem:\n1. A frase corrigida.\n2. Como um japonês diria, se for diferente.\n3. A tradução.\n4. O que mudou e por quê, em tópicos curtos.\n\n${COMLEITURA}`,
  explicar: t => `Estudo japonês. Explique esta frase:\n${t}\n\nResponda nesta ordem:\n1. A tradução.\n2. Cada palavra e partícula, na ordem da frase, com o sentido e a função.\n3. Os pontos de gramática.\n\n${COMLEITURA}`,
  conversar: t => `Vamos conversar em japonês. Meu nível é ${PF.nivel}. A situação: ${CENAS_EU[PF.cena]}.\n\nResponda no papel, com uma ou duas frases do meu nível, ponha a tradução embaixo e termine puxando a conversa. Quando a minha fala tiver erro, mostre antes a frase certa e o motivo, em português.\n\n${COMLEITURA}\n\n${t ? `Minha primeira fala:\n${t}` : 'Comece você.'}`
};
function pedidoPronto() {
  const t = $('#pf-t').value.trim(), p = $('#pf-p');
  if (!t && PF.modo !== 'conversar') { avisa('Escreva a frase primeiro.'); $('#pf-t').focus(); return ''; }
  return PONTE[PF.modo](t, p ? p.value.trim() : '');
}
const copia = t => { try { return navigator.clipboard.writeText(t).then(() => true, () => false); } catch (e) { return Promise.resolve(false); } };
function pintaProfessor() {
  const ponte = !PF.s, v = $('#v-praticar'), m = PF.modo, ab = [['corrigir', 'Corrigir'], ['explicar', 'Explicar'], ['conversar', 'Conversar']];
  v.innerHTML = `<div class="sessao" style="max-width:720px"><div class="ss-topo"><a class="fechar" href="#praticar" aria-label="Sair"></a><h1 style="flex:1;font:700 22px/1.2 var(--f)">Professor Claude</h1></div><div class="pilulas">${ab.map(([k, t]) => `<button type="button" class="pilula" data-pm="${k}" aria-pressed="${m === k}">${t}</button>`).join('')}</div>
    ${m === 'conversar' ? `<div class="linhaform" style="margin-top:16px"><label class="campo" style="flex:2 1 170px">Situação<select id="pf-c">${CENAS.map((c, i) => `<option value="${i}"${PF.cena === i ? ' selected' : ''}>${c[0]}</option>`).join('')}</select></label><label class="campo" style="flex:1 1 90px">Seu nível<select id="pf-n">${['N5', 'N4', 'N3', 'N2', 'N1'].map(x => `<option${PF.nivel === x ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div>${ponte ? '' : '<div class="conversa" id="pf-h" aria-live="polite"></div>'}` : ''}
    <div class="campo" style="margin-top:14px"><label for="pf-t">${{corrigir: 'Escreva uma frase em japonês', explicar: 'Cole uma frase em japonês', conversar: ponte ? 'Sua primeira fala (opcional)' : 'Sua fala'}[m]}</label><textarea id="pf-t" rows="${m === 'conversar' ? 2 : 3}" lang="ja" placeholder="${{corrigir: '昨日、友達を会いました。', explicar: '雨が降りそうだから、傘を持っていったほうがいいよ。', conversar: 'はじめまして。'}[m]}"></textarea></div>
    ${m === 'corrigir' ? '<div class="campo" style="margin-top:10px"><label for="pf-p">O que você quis dizer (opcional)</label><input id="pf-p" placeholder="Ontem encontrei um amigo."></div>' : ''}
    ${ponte ? `<a class="bt forte" id="pf-abre" href="https://claude.ai/new" target="_blank" rel="noopener" style="width:100%;margin-top:12px">${{corrigir: 'Corrigir', explicar: 'Explicar', conversar: 'Conversar'}[m]} no app do Claude</a><button type="button" class="bt" id="pf-copia" style="width:100%;margin-top:8px">Só copiar o pedido</button>
    <p class="nota" style="margin-top:12px">A resposta vem no Claude, com a sua conta. O pedido já vai copiado: se o campo abrir vazio, é só colar.</p><p style="margin-top:14px"><button type="button" class="pilula" data-ajuste="#aj-prof">Responder aqui dentro, com chave da API</button></p>`
    : `<button type="button" class="bt forte" id="pf-e" style="width:100%;margin-top:12px">${{corrigir: 'Corrigir', explicar: 'Explicar', conversar: 'Enviar'}[m]}</button><p class="nota" style="margin-top:10px">${FORA ? 'Cada envio gasta créditos da sua chave da API, cobrada à parte do plano do Claude.' : 'Cada envio usa o limite do seu plano do Claude. Na primeira vez, ele pede a sua permissão.'} O professor pode errar; na dúvida, confira na estação do assunto.</p>`}<div id="pf-r" aria-live="polite" style="margin-top:18px"></div></div>`;
  if (m === 'conversar') pintaConversa();
}
function pintaConversa() {
  const h = $('#pf-h'); if (!h) return;
  h.innerHTML = PF.msgs.map(x => x.eu ? `<div class="fala eu" lang="ja">${esc(x.t)}</div>` : `<div class="fala"><p class="ja" style="line-height:2">${marca(x.jp)}</p><button type="button" class="ouvir" data-fala="${esc(marcaTexto(x.jp))}" data-m="${esc(x.jp)}" aria-label="Ouvir" style="margin:4px 0"></button><p class="tr">${esc(x.pt)}</p>${x.correcao ? `<p class="corr"><b>Sua frase:</b> ${marca(x.correcao)}</p>` : ''}</div>`).join('') + (PF.ocupado ? '<div class="fala espera">Escrevendo</div>' : '') || '<p class="nota">Comece você. O professor responde no papel e corrige o que precisar.</p>';
  prontos(h);
}
const mostraPf = el => { if (el) el.scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); };
const ERRO_PF = e => ({not_granted: 'Você não autorizou o professor. Dá para mudar isso nas permissões da página.', rate_limited: 'Limite de uso atingido por agora. Tente mais tarde.', chave: 'A chave da API não foi aceita. Confira em Ajustes.', saldo: 'A conta da API está sem créditos.', sem_rede: 'Sem conexão. O professor precisa de internet.', recusou: 'O professor preferiu não responder a este texto.', cheio: 'O Claude está sobrecarregado agora. Tente de novo em um minuto.'}[e && e.code] || 'O professor não respondeu. Tente de novo.');
async function envia() {
  const t = $('#pf-t').value.trim(), r = $('#pf-r'), m = PF.modo; if (!t || PF.ocupado) return; PF.ocupado = true; const b = $('#pf-e'); b.disabled = true;
  try {
    if (m === 'conversar') {
      PF.cena = +$('#pf-c').value; PF.nivel = $('#pf-n').value; PF.msgs.push({eu: 1, t}); $('#pf-t').value = ''; r.textContent = ''; pintaConversa(); mostraPf($('#pf-h').lastElementChild);
      const reg = `Você conversa em japonês com um brasileiro que estuda no nível ${PF.nivel}. Situação: ${CENAS[PF.cena][1]}. Responda no papel, com uma ou duas frases do nível dele, e termine puxando a conversa. ${FURI} Se a última fala dele tiver erro, explique em "correcao" (a frase certa e o motivo, em português); se estiver boa, deixe vazio. Responda só com JSON: {"jp":"","pt":"tradução","correcao":""}`;
      const h = PF.msgs.slice(-12).map(x => x.eu ? {role: 'user', content: x.t} : {role: 'assistant', content: JSON.stringify({jp: x.jp, pt: x.pt, correcao: x.correcao})}); while (h.length && h[0].role !== 'user') h.shift(); h[0] = {role: 'user', content: reg + '\n\nPrimeira fala do aluno: ' + h[0].content}; h[h.length - 1].content += h.length > 1 ? '\n(Responda só com o JSON.)' : '';
      const o = await PF.s.json(h, {cache: false}); PF.msgs.push({jp: String(o.jp || ''), pt: String(o.pt || ''), correcao: String(o.correcao || '')}); PF.ocupado = false; presenca(1); pintaConversa(); mostraPf($('#pf-h') && $('#pf-h').lastElementChild); if (vista === 'praticar') fala(marcaTexto(PF.msgs[PF.msgs.length - 1].jp));
    } else if (m === 'corrigir') {
      r.innerHTML = '<p class="espera">Lendo a sua frase</p>'; const p = $('#pf-p').value.trim();
      const o = await PF.s.json(`Você é professor de japonês para brasileiros. O aluno escreveu: «${t}».${p ? ` Ele queria dizer: «${p}».` : ''} Corrija só o que está errado ou soa estranho; não invente erros. ${FURI} Responda só com JSON: {"certa":true ou false,"correta":"a frase corrigida em japonês","natural":"como um japonês diria, se for diferente da corrigida; senão vazio","traducao":"","pontos":[{"trecho":"como ele escreveu","certo":"como fica","porque":""}]}`);
      r.innerHTML = `<div class="admonition ${o.certa ? 'dica' : 'nota'}"><p style="font-weight:700;color:var(--${o.certa ? 'certo' : 'errado'})">${o.certa ? 'Está certa.' : 'Quase. A frase corrigida:'}</p><p class="ja" style="font-size:24px">${marca(o.correta || t)}</p><p><button type="button" class="ouvir" data-fala="${esc(marcaTexto(o.correta || t))}" data-m="${esc(o.correta || t)}" aria-label="Ouvir"></button></p><p>${esc(o.traducao || '')}</p></div>` +
        (o.natural ? `<h3>Mais natural</h3><p class="ja" style="font-size:22px">${marca(o.natural)}</p>` : '') + ((o.pontos || []).length ? '<h3 style="margin-top:16px">O que mudou</h3><ul class="erros">' + o.pontos.map(x => `<li><span lang="ja">${marca(x.trecho)}</span> → <b lang="ja">${marca(x.certo)}</b><br>${marca(x.porque)}</li>`).join('') + '</ul>' : ''); presenca(1);
    } else {
      r.innerHTML = '<p class="espera">Analisando</p>';
      const o = await PF.s.json(`Explique esta frase japonesa para um estudante brasileiro: «${t}». ${FURI} Responda só com JSON: {"traducao":"","palavras":[{"jp":"palavra ou partícula, na ordem da frase","pt":"sentido aqui","funcao":"classe ou função, em poucas palavras"}],"gramatica":[{"ponto":"padrão, como 〜そうだ","explicacao":""}]}`);
      r.innerHTML = `<p style="font:650 21px/1.35 var(--f)">${esc(o.traducao || '')}</p><h3 style="margin-top:18px">Palavra por palavra</h3><ul class="lp">${(o.palavras || []).map(x => `<li data-fala="${esc(marcaTexto(x.jp))}" data-m="${esc(x.jp)}"><b lang="ja">${marca(x.jp)}</b><span>${esc(x.pt)}<br><small class="nota">${esc(x.funcao)}</small></span></li>`).join('')}</ul>${(o.gramatica || []).length ? '<h3 style="margin-top:18px">Gramática</h3><ul class="erros">' + o.gramatica.map(x => `<li><b lang="ja">${marca(x.ponto)}</b><br>${marca(x.explicacao)}</li>`).join('') + '</ul>' : ''}`; presenca(1);
    }
    if (m !== 'conversar' && $('#pf-r')) { prontos($('#pf-r')); $('#pf-r').scrollIntoView({block: 'nearest', behavior: 'smooth'}); }
  } catch (e) { if (m === 'conversar') { PF.msgs.pop(); const x = $('#pf-t'); if (x && !x.value) x.value = t; PF.ocupado = false; pintaConversa(); } const q = $('#pf-r'); if (q) { q.innerHTML = `<p class="erro">${ERRO_PF(e)}</p>`; mostraPf(q); } }
  PF.ocupado = false; if (b.isConnected) b.disabled = false;
}
$('#v-praticar').addEventListener('click', e => { const p = e.target.closest('[data-pm]'); if (p) { PF.modo = p.dataset.pm; pintaProfessor(); } if (e.target.closest('#pf-e')) envia();
  const a = e.target.closest('#pf-abre'), c = e.target.closest('#pf-copia'); if (!a && !c) return;
  const t = pedidoPronto(); if (!t) { e.preventDefault(); return; }
  if (a) a.href = 'https://claude.ai/new?q=' + encodeURIComponent(t); /* o link segue sozinho: abrir por código seria bloqueado */
  copia(t).then(ok => avisa(ok ? (a ? 'Pedido copiado. Se o Claude abrir vazio, cole no campo.' : 'Pedido copiado. Cole numa conversa com o Claude.') : a ? 'Abrindo o Claude…' : 'Não consegui copiar neste navegador.')); presenca(1);
});
$('#v-praticar').addEventListener('change', e => { if (e.target.id === 'pf-c' || e.target.id === 'pf-n') { PF.cena = +$('#pf-c').value; PF.nivel = $('#pf-n').value; PF.msgs = []; pintaConversa(); } });
