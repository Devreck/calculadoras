/* Gabarito comentado em "modo cartão" (aberto pela calculadora do PAS com ?cartao=1&lingua=…&chave=…):
   cada item ganha botões para o aluno marcar a SUA resposta (C/E, A–D, número, pontos do D), a resposta oficial
   fica escondida até ele abrir a resolução, e as marcações vão para o localStorage (chave compartilhada com a
   calculadora, que está na mesma origem). Como a marcação é feita lendo o próprio enunciado, ela independe da
   versão do caderno (itens em outra ordem). */
(() => {
  const P = new URLSearchParams(location.search);
  if (!P.has("cartao")) return;
  const KEY = P.get("chave") || "pas3-2026-cartao";
  const LANG = P.get("lingua") || "Inglês";
  const SEC = { s0: "Espanhol", s1: "Inglês", s2: "p2" };
  let M = {};
  try { M = JSON.parse(localStorage.getItem(KEY) || "{}") || {} } catch (e) {}
  const salva = () => { try { localStorage.setItem(KEY, JSON.stringify(M)) } catch (e) {} ; conta() };

  const css = document.createElement("style");
  css.textContent = `
  .card:not(.aberto) .qhead .resp { display: none }
  .marca { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 10px 0 4px; padding: 10px 12px;
    border: 1px dashed var(--linha, #c9d3de); border-radius: 12px; background: var(--fundo2, rgba(0,90,140,.05)) }
  .marca .rot { font-weight: 700; font-size: .9rem; margin-right: 4px }
  .marca button { font: inherit; font-weight: 700; min-width: 42px; height: 38px; border-radius: 999px; cursor: pointer;
    border: 2px solid var(--acento, #005A8C); background: transparent; color: var(--acento, #005A8C) }
  .marca button[aria-pressed="true"] { background: var(--acento, #005A8C); color: #fff }
  .marca input { font: inherit; font-weight: 700; width: 92px; height: 38px; padding: 0 10px; border-radius: 10px;
    border: 2px solid var(--acento, #005A8C); background: transparent; color: inherit }
  .marca .dica { font-size: .82rem; opacity: .75 }
  #cartao-barra { position: sticky; top: 0; z-index: 50; display: flex; justify-content: space-between; align-items: center; gap: 10px;
    padding: 10px 14px; margin: 0 0 12px; border-radius: 12px; background: var(--acento, #005A8C); color: #fff; font-weight: 700 }
  #cartao-barra small { font-weight: 400; opacity: .9 }`;
  document.head.appendChild(css);

  document.getElementById("quadro")?.remove();           // o quadro de respostas entregaria o gabarito
  // só a Parte 1 da língua escolhida
  for (const h of document.querySelectorAll("h2.area")) {
    const k = (h.id || "").split("-")[0];
    if ((SEC[k] === "Espanhol" || SEC[k] === "Inglês" || SEC[k] === "Francês") && SEC[k] !== LANG) {
      let el = h;
      while (el) { const nx = el.nextElementSibling; el.style.display = "none"; el = nx; if (el && el.matches("h2.area")) break }
    }
  }

  const barra = document.createElement("div");
  barra.id = "cartao-barra";
  barra.innerHTML = `<span>Marque a sua resposta em cada item <small>· a resposta oficial aparece quando você abre a resolução</small></span><span id="cartao-conta"></span>`;
  (document.querySelector("h2.area") || document.body.firstElementChild).before(barra);
  function conta() {
    const n = Object.values(M).filter(v => v !== "" && v != null).length;
    const c = document.getElementById("cartao-conta"); if (c) c.textContent = `${n} marcados`;
  }

  for (const card of document.querySelectorAll('section.card[id^="s"]')) {
    const m = card.id.match(/^(s\d+)-q(\d+)$/); if (!m || !SEC[m[1]]) continue;
    const chave = (SEC[m[1]] === "p2" ? "p2" : SEC[m[1]]) + "|" + Number(m[2]);
    const tipo = ((card.querySelector(".tag.src") || {}).textContent || "").replace(/.*Tipo\s*/i, "").trim().charAt(0);
    const box = document.createElement("div"); box.className = "marca";
    const v = M[chave] ?? "";
    if (tipo === "A" || tipo === "C") {
      const ops = tipo === "A" ? [["C", "Certo"], ["E", "Errado"]] : [["A", "A"], ["B", "B"], ["C", "C"], ["D", "D"]];
      box.innerHTML = `<span class="rot">Sua resposta:</span>` + ops.map(([o, nome]) =>
        `<button type="button" data-v="${o}" aria-pressed="${v === o}" aria-label="${nome}">${o}</button>`).join("");
      box.addEventListener("click", ev => {
        const b = ev.target.closest("button"); if (!b) return;
        const novo = M[chave] === b.dataset.v ? "" : b.dataset.v;
        if (novo) M[chave] = novo; else delete M[chave];
        box.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.v === novo)));
        salva();
      });
    } else if (tipo === "B" || tipo === "D") {
      const B = tipo === "B";
      box.innerHTML = `<span class="rot">${B ? "Sua resposta:" : "Pontos que espera:"}</span>
        <input inputmode="numeric" maxlength="${B ? 3 : 3}" placeholder="${B ? "000" : "0 a 3"}" value="${v}" aria-label="${B ? "Resposta numérica" : "Pontos esperados"}">
        <span class="dica">${B ? "de 000 a 999" : "de 0 a 3, como na calculadora"}</span>`;
      box.querySelector("input").addEventListener("input", ev => {
        const x = ev.target.value.trim().replace(",", ".");
        if (x === "") delete M[chave]; else M[chave] = x;
        salva();
      });
    } else continue;
    const det = card.querySelector("details.res");
    if (det) det.before(box); else card.append(box);   // depois do enunciado e das opções, antes da resolução
    if (det) { det.open = false; det.addEventListener("toggle", () => card.classList.toggle("aberto", det.open)) }
  }
  conta();
})();
