/* ==========================================================
   🎄 Site de Natal — funções natalinas
   ========================================================== */

const $ = (sel) => document.querySelector(sel);

function salvar(chave, valor) {
  try { localStorage.setItem("natal:" + chave, JSON.stringify(valor)); } catch (e) {}
}
function carregar(chave, padrao) {
  try {
    const v = localStorage.getItem("natal:" + chave);
    return v === null ? padrao : JSON.parse(v);
  } catch (e) { return padrao; }
}

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("visivel");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("visivel"), 3200);
}

function confete(qtd = 40) {
  const itens = ["🎉", "✨", "❄️", "⭐", "🎁", "🎊", "❤️", "💚"];
  for (let i = 0; i < qtd; i++) {
    const c = document.createElement("div");
    c.className = "confete";
    c.textContent = itens[Math.floor(Math.random() * itens.length)];
    c.style.left = Math.random() * 100 + "vw";
    c.style.animationDuration = 2.5 + Math.random() * 2.5 + "s";
    c.style.animationDelay = Math.random() * 0.8 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 6500);
  }
}

/* ---------------- Neve caindo ---------------- */
(function neve() {
  const canvas = $("#neve");
  const ctx = canvas.getContext("2d");
  let flocos = [];
  function redimensionar() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const qtd = Math.min(220, Math.floor(window.innerWidth / 6));
    flocos = Array.from({ length: qtd }, () => novoFloco(true));
  }
  function novoFloco(inicio) {
    return {
      x: Math.random() * canvas.width,
      y: inicio ? Math.random() * canvas.height : -10,
      r: 1 + Math.random() * 3.5,
      vy: 0.4 + Math.random() * 1.3,
      vx: -0.3 + Math.random() * 0.6,
      osc: Math.random() * Math.PI * 2,
    };
  }
  function desenhar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (const f of flocos) {
      f.osc += 0.02;
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.osc) * 0.4;
      if (f.y > canvas.height + 5) Object.assign(f, novoFloco(false));
      if (f.x > canvas.width + 5) f.x = -5;
      if (f.x < -5) f.x = canvas.width + 5;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(desenhar);
  }
  window.addEventListener("resize", redimensionar);
  redimensionar();
  desenhar();
})();

/* ---------------- Varal de luzinhas ---------------- */
(function varal() {
  const v = $("#varal");
  const qtd = Math.max(12, Math.floor(window.innerWidth / 45));
  for (let i = 0; i < qtd; i++) {
    const l = document.createElement("span");
    l.className = "lampada";
    v.appendChild(l);
  }
})();

/* ---------------- Contagem regressiva ---------------- */
(function contagem() {
  const el = { d: $("#dias"), h: $("#horas"), m: $("#minutos"), s: $("#segundos"), msg: $("#mensagemContagem") };
  let comemorou = false;
  function alvo() {
    const agora = new Date();
    let ano = agora.getFullYear();
    const natal = new Date(ano, 11, 25);
    // depois do dia 25 conta para o próximo ano
    if (agora >= new Date(ano, 11, 26)) return new Date(ano + 1, 11, 25);
    return natal;
  }
  function atualizar() {
    const agora = new Date();
    const n = alvo();
    const diff = n - agora;
    if (diff <= 0) {
      el.d.textContent = el.h.textContent = el.m.textContent = el.s.textContent = "🎄";
      el.msg.textContent = "🎅 É NATAL! Ho ho ho! Feliz Natal para você e sua família! 🎁";
      if (!comemorou) { comemorou = true; confete(80); }
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    el.d.textContent = d;
    el.h.textContent = String(h).padStart(2, "0");
    el.m.textContent = String(m).padStart(2, "0");
    el.s.textContent = String(s).padStart(2, "0");
    if (d === 0) el.msg.textContent = "🌟 É hoje a Véspera! Prepare a ceia! 🍗";
    else if (d < 7) el.msg.textContent = `🔥 Menos de uma semana! Faltam ${d} dia${d > 1 ? "s" : ""}!`;
    else el.msg.textContent = `Faltam ${d} dias para o Natal de ${n.getFullYear()} 🎄`;
  }
  atualizar();
  setInterval(atualizar, 1000);
})();

/* ---------------- Árvore interativa ---------------- */
(function arvore() {
  const camada = $("#enfeitesArvore");
  const area = $("#arvoreArea");
  const luzes = $("#luzesArvore");
  // triângulos da árvore no sistema de coordenadas do SVG (300x380)
  const triangulos = [
    [[150, 20], [230, 130], [70, 130]],
    [[150, 80], [260, 220], [40, 220]],
    [[150, 160], [290, 320], [10, 320]],
  ];
  const W = 300, H = 380;
  let enfeiteAtual = "🔴";
  let enfeites = carregar("arvore", []);

  function dentro(p, t) {
    const [a, b, c] = t;
    const sinal = (p1, p2, p3) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]);
    const d1 = sinal(p, a, b), d2 = sinal(p, b, c), d3 = sinal(p, c, a);
    const neg = d1 < 0 || d2 < 0 || d3 < 0;
    const pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }
  const naArvore = (x, y) => triangulos.some((t) => dentro([x, y], t));

  function pontoAleatorio() {
    for (let i = 0; i < 200; i++) {
      const x = 15 + Math.random() * 270, y = 40 + Math.random() * 275;
      if (naArvore(x, y)) return [x, y];
    }
    return [150, 200];
  }

  function desenharEnfeite(e) {
    const s = document.createElement("span");
    s.className = "enfeite-colocado";
    s.textContent = e.i;
    s.style.left = (e.x / W) * 100 + "%";
    s.style.top = (e.y / H) * 100 + "%";
    camada.appendChild(s);
  }

  function render() {
    camada.innerHTML = "";
    enfeites.forEach(desenharEnfeite);
  }

  $("#paleta").addEventListener("click", (ev) => {
    const b = ev.target.closest(".enfeite-opcao");
    if (!b) return;
    document.querySelectorAll(".enfeite-opcao").forEach((o) => o.classList.remove("ativo"));
    b.classList.add("ativo");
    enfeiteAtual = b.dataset.enfeite;
  });

  area.addEventListener("click", (ev) => {
    if (ev.target.id === "estrela") return;
    const r = camada.getBoundingClientRect();
    const x = ((ev.clientX - r.left) / r.width) * W;
    const y = ((ev.clientY - r.top) / r.height) * H;
    if (!naArvore(x, y)) return;
    const e = { i: enfeiteAtual, x, y };
    enfeites.push(e);
    desenharEnfeite(e);
    salvar("arvore", enfeites);
    tocarSino(880 + Math.random() * 440, 0.25);
  });

  // luzes da árvore
  const cores = ["#ff3b3b", "#3bff6e", "#ffd93b", "#3bb6ff", "#ff6bf0"];
  for (let i = 0; i < 45; i++) {
    const [x, y] = pontoAleatorio();
    const l = document.createElement("span");
    l.className = "luz";
    const c = cores[i % cores.length];
    l.style.background = c;
    l.style.boxShadow = `0 0 10px 3px ${c}`;
    l.style.left = (x / W) * 100 + "%";
    l.style.top = (y / H) * 100 + "%";
    l.style.animationDelay = Math.random() * 1.2 + "s";
    luzes.appendChild(l);
  }
  const btnLuzes = $("#btnLuzes");
  function definirLuzes(acesas) {
    luzes.classList.toggle("acesas", acesas);
    btnLuzes.textContent = acesas ? "🌑 Apagar luzes" : "💡 Acender luzes";
    salvar("luzes", acesas);
  }
  definirLuzes(carregar("luzes", false));
  btnLuzes.addEventListener("click", () => {
    const acesas = !luzes.classList.contains("acesas");
    definirLuzes(acesas);
    if (acesas) toast("✨ Que árvore linda!");
  });

  $("#btnAleatorio").addEventListener("click", () => {
    const opcoes = [...document.querySelectorAll(".enfeite-opcao")].map((b) => b.dataset.enfeite);
    for (let i = 0; i < 15; i++) {
      const [x, y] = pontoAleatorio();
      const e = { i: opcoes[Math.floor(Math.random() * opcoes.length)], x, y };
      enfeites.push(e);
      setTimeout(() => desenharEnfeite(e), i * 60);
    }
    salvar("arvore", enfeites);
  });

  $("#btnLimpar").addEventListener("click", () => {
    enfeites = [];
    salvar("arvore", enfeites);
    render();
    toast("🧹 Árvore limpinha! Bora enfeitar de novo?");
  });

  $("#estrela").addEventListener("click", (ev) => {
    const est = ev.currentTarget;
    est.classList.remove("girando");
    void est.offsetWidth;
    est.classList.add("girando");
    definirLuzes(true);
    confete(30);
    toast("⭐ A estrela de Belém brilha sobre a sua árvore!");
  });

  render();
})();

/* ---------------- Calendário do Advento ---------------- */
(function advento() {
  const surpresas = [
    ["🍪", "Asse biscoitos de gengibre hoje!"],
    ["🎶", "Cante sua música de Natal favorita em voz alta."],
    ["💌", "Mande uma mensagem carinhosa para alguém que você ama."],
    ["⛄", "Desenhe um boneco de neve bem engraçado."],
    ["🎬", "Noite de filme natalino com pipoca!"],
    ["🕯️", "Acenda uma vela e faça um pedido."],
    ["🎅", "Curiosidade: o Papai Noel é inspirado em São Nicolau, bispo do século IV."],
    ["🤝", "Doe um brinquedo ou alimento para quem precisa."],
    ["📸", "Tire uma foto em frente à árvore de Natal."],
    ["🍫", "Você merece um chocolate quente hoje!"],
    ["🦌", "Rena do dia: Rodolfo, aquela do nariz vermelho!"],
    ["🎁", "Embrulhe um presente com muito capricho."],
    ["✨", "Pendure um enfeite novo na sua árvore."],
    ["📖", "Leia uma história de Natal antes de dormir."],
    ["🧦", "Pendure uma meia esperando o bom velhinho."],
    ["🌟", "Olhe para o céu e procure a estrela mais brilhante."],
    ["🍞", "Hora de experimentar o panetone (ou chocotone!)."],
    ["💃", "Dance uma música natalina na sala!"],
    ["📝", "Escreva três coisas pelas quais você é grato este ano."],
    ["🎨", "Faça um cartão de Natal à mão para alguém."],
    ["❄️", "Recorte um floco de neve de papel."],
    ["🔔", "Toque um sino (ou bata palmas) e espalhe alegria!"],
    ["🍗", "Ajude a planejar o cardápio da ceia."],
    ["🎄", "Véspera de Natal! Abrace quem você ama. Feliz Natal!"],
  ];
  const grade = $("#adventoGrade");
  const abertas = new Set(carregar("advento", []));
  const hoje = new Date();
  const emDezembro = hoje.getMonth() === 11;
  const diaHoje = hoje.getDate();

  // ordem embaralhada fixa para ficar com cara de calendário de verdade
  const ordem = [7, 15, 2, 21, 10, 18, 1, 24, 13, 5, 20, 9, 16, 3, 23, 11, 6, 19, 14, 22, 4, 12, 17, 8];

  ordem.forEach((dia) => {
    const [emoji, texto] = surpresas[dia - 1];
    const liberada = emDezembro && diaHoje >= dia;
    const porta = document.createElement("div");
    porta.className = "porta";
    if (!liberada) porta.classList.add("bloqueada");
    if (emDezembro && diaHoje === dia) porta.classList.add("hoje");
    if (abertas.has(dia) && liberada) porta.classList.add("aberta");
    porta.innerHTML = `
      <div class="porta-interna">
        <div class="porta-frente">${dia}</div>
        <div class="porta-verso">${emoji}</div>
      </div>`;
    porta.title = `Dia ${dia}`;
    porta.addEventListener("click", () => {
      if (!liberada) {
        const faltam = emDezembro
          ? dia - diaHoje
          : Math.ceil((new Date(hoje.getFullYear(), 11, dia) - hoje) / 86400000);
        toast(`🔒 Ainda não! Essa portinha abre em ${dia} de dezembro${faltam > 0 ? ` (faltam ${faltam} dia${faltam > 1 ? "s" : ""})` : ""}.`);
        return;
      }
      porta.classList.add("aberta");
      abertas.add(dia);
      salvar("advento", [...abertas]);
      toast(`${emoji} Dia ${dia}: ${texto}`);
      tocarSino(1046, 0.4);
    });
    grade.appendChild(porta);
  });
})();

/* ---------------- Carta ao Papai Noel ---------------- */
(function carta() {
  const nome = $("#cartaNome"), comp = $("#cartaComportamento"), pedido = $("#cartaPedido"), resp = $("#cartaResposta");
  const salva = carregar("carta", null);
  if (salva) { nome.value = salva.nome; comp.value = salva.comp; pedido.value = salva.pedido; }
  [nome, comp, pedido].forEach((c) =>
    c.addEventListener("input", () => salvar("carta", { nome: nome.value, comp: comp.value, pedido: pedido.value }))
  );

  const respostas = {
    "muito bem": "Ho ho ho! Você está na Lista dos Bonzinhos! 😇 Meus duendes já estão preparando seu presente!",
    "bem": "Ho ho ho! Muito bom! Continue assim até o dia 24 e o trenó passará na sua casa! 🛷",
    "mais ou menos": "Hmm… ainda dá tempo de caprichar! Ajude em casa e seja gentil, combinado? 😉",
    "nem tanto": "Ho ho… Os duendes anotaram! Mas o Natal é tempo de recomeçar. Seja bonzinho até lá! 🙏",
  };

  $("#btnEnviarCarta").addEventListener("click", (ev) => {
    if (!nome.value.trim() || !pedido.value.trim()) {
      toast("✍️ Escreva seu nome e seu pedido antes de enviar!");
      return;
    }
    const r = ev.currentTarget.getBoundingClientRect();
    const env = document.createElement("div");
    env.className = "envelope-voando";
    env.textContent = "✉️";
    env.style.left = r.left + r.width / 2 + "px";
    env.style.top = r.top + "px";
    document.body.appendChild(env);
    setTimeout(() => env.remove(), 2300);
    resp.textContent = "📬 Enviando para o Polo Norte…";
    setTimeout(() => {
      resp.textContent = `Querido(a) ${nome.value.trim()}, recebi sua carta! ${respostas[comp.value]} — Papai Noel 🎅`;
      tocarHoHoHo();
    }, 2200);
  });
})();

/* ---------------- Amigo secreto ---------------- */
(function amigoSecreto() {
  let pessoas = carregar("amigos", []);
  const lista = $("#amigoLista"), resultado = $("#amigoResultado"), input = $("#amigoNome");

  function render() {
    lista.innerHTML = "";
    pessoas.forEach((p, i) => {
      const li = document.createElement("li");
      const span = document.createElement("span");
      span.textContent = "🎅 " + p;
      const b = document.createElement("button");
      b.textContent = "×";
      b.title = "Remover";
      b.addEventListener("click", () => { pessoas.splice(i, 1); salvar("amigos", pessoas); resultado.innerHTML = ""; render(); });
      li.append(span, b);
      lista.appendChild(li);
    });
  }

  $("#formAmigo").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const n = input.value.trim();
    if (!n) return;
    if (pessoas.some((p) => p.toLowerCase() === n.toLowerCase())) { toast("Esse nome já está na lista! 🙃"); return; }
    pessoas.push(n);
    salvar("amigos", pessoas);
    input.value = "";
    input.focus();
    resultado.innerHTML = "";
    render();
  });

  $("#btnSortear").addEventListener("click", () => {
    if (pessoas.length < 3) { toast("🎁 Adicione pelo menos 3 participantes!"); return; }
    // embaralha e cada um tira o próximo: ninguém tira a si mesmo
    const emb = [...pessoas];
    for (let i = emb.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [emb[i], emb[j]] = [emb[j], emb[i]];
    }
    const pares = emb.map((p, i) => [p, emb[(i + 1) % emb.length]]);
    pares.sort((a, b) => a[0].localeCompare(b[0]));
    resultado.innerHTML = "";
    pares.forEach(([quem, tirou]) => {
      const c = document.createElement("div");
      c.className = "amigo-cartao";
      const t = document.createElement("div");
      t.innerHTML = "<strong></strong><br><small>clique para ver quem você tirou 👀</small>";
      t.querySelector("strong").textContent = quem;
      c.appendChild(t);
      let mostrando = false;
      c.addEventListener("click", () => {
        mostrando = !mostrando;
        c.innerHTML = "";
        if (mostrando) {
          const d = document.createElement("div");
          d.innerHTML = "<small>Você tirou:</small><div class='revelado'></div><small>(clique para esconder)</small>";
          d.querySelector(".revelado").textContent = "🎁 " + tirou;
          c.appendChild(d);
        } else {
          c.appendChild(t);
        }
      });
      resultado.appendChild(c);
    });
    confete(35);
    toast("🎉 Sorteio feito! Cada um clica no seu nome (sem espiar os outros!)");
  });

  $("#btnResetAmigo").addEventListener("click", () => {
    pessoas = [];
    salvar("amigos", pessoas);
    resultado.innerHTML = "";
    render();
  });

  render();
})();

/* ---------------- Cartão de Natal ---------------- */
(function cartao() {
  const mensagens = [
    "Que o Natal traga paz ao seu coração, alegria ao seu lar e muito amor em cada novo dia.",
    "Desejo que a magia desta noite se renove em você o ano inteiro. Feliz Natal!",
    "Que a luz do Menino Jesus ilumine seus caminhos e encha sua vida de esperança.",
    "Natal é tempo de abraços apertados, mesa cheia e coração transbordando. Aproveite cada momento!",
    "Que não falte panetone, risadas e gente querida por perto. Feliz Natal e um Ano Novo incrível!",
    "O melhor presente é ter você na minha vida. Obrigado por tudo e Feliz Natal!",
    "Que Papai Noel traga saúde, sorrisos e sonhos realizados para você e sua família.",
    "Que cada luzinha da árvore represente uma bênção na sua vida. Boas festas!",
    "Neste Natal, desejo que o amor seja o enfeite mais bonito da sua casa.",
    "Ho ho ho! Que seu Natal seja tão doce quanto rabanada e tão brilhante quanto a estrela no topo da árvore!",
  ];
  const para = $("#cartaoPara"), de = $("#cartaoDe"), tema = $("#cartaoTema"), visual = $("#cartaoVisual");
  let idx = Math.floor(Math.random() * mensagens.length);

  function atualizar() {
    $("#cvPara").textContent = para.value.trim() || "Você";
    $("#cvDe").textContent = de.value.trim() || "alguém especial";
    $("#cvMsg").textContent = "“" + mensagens[idx] + "”";
    visual.className = "cartao " + tema.value;
  }
  [para, de, tema].forEach((c) => c.addEventListener("input", atualizar));
  $("#btnNovaMensagem").addEventListener("click", () => {
    let novo;
    do { novo = Math.floor(Math.random() * mensagens.length); } while (novo === idx);
    idx = novo;
    atualizar();
  });
  $("#btnCopiarCartao").addEventListener("click", async () => {
    const texto = `🎄 Feliz Natal! 🎄\n\nPara: ${$("#cvPara").textContent}\n\n${mensagens[idx]}\n\nCom carinho, ${$("#cvDe").textContent}`;
    try {
      await navigator.clipboard.writeText(texto);
      toast("📋 Mensagem copiada! É só colar e enviar 💌");
    } catch (e) {
      toast("Não consegui copiar automaticamente 😕");
    }
  });
  atualizar();
})();

/* ---------------- Lista de preparativos ---------------- */
(function listaPreparativos() {
  const padrao = [
    { t: "Montar a árvore de Natal 🎄", f: false },
    { t: "Comprar os presentes 🎁", f: false },
    { t: "Encomendar o peru / chester 🍗", f: false },
    { t: "Comprar panetone e rabanada 🍞", f: false },
    { t: "Separar a roupa da ceia 👗", f: false },
  ];
  let itens = carregar("lista", padrao);
  const ul = $("#listaPreparativos"), input = $("#listaItem");

  function render() {
    ul.innerHTML = "";
    itens.forEach((it, i) => {
      const li = document.createElement("li");
      if (it.f) li.classList.add("feito");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = it.f;
      cb.addEventListener("change", () => {
        it.f = cb.checked;
        salvar("lista", itens);
        render();
        if (itens.length && itens.every((x) => x.f)) { confete(50); toast("🎉 Tudo pronto para a ceia! Feliz Natal!"); }
      });
      const span = document.createElement("span");
      span.textContent = it.t;
      const rm = document.createElement("button");
      rm.className = "remover";
      rm.textContent = "🗑️";
      rm.title = "Remover";
      rm.addEventListener("click", () => { itens.splice(i, 1); salvar("lista", itens); render(); });
      li.append(cb, span, rm);
      ul.appendChild(li);
    });
    const feitos = itens.filter((x) => x.f).length;
    const pct = itens.length ? Math.round((feitos / itens.length) * 100) : 0;
    $("#barraProgresso").style.width = pct + "%";
    $("#textoProgresso").textContent = itens.length
      ? `${feitos} de ${itens.length} tarefas concluídas (${pct}%)`
      : "Nenhuma tarefa ainda. Adicione a primeira!";
  }

  $("#formLista").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const t = input.value.trim();
    if (!t) return;
    itens.push({ t, f: false });
    salvar("lista", itens);
    input.value = "";
    render();
  });
  render();
})();

/* ---------------- Quiz natalino ---------------- */
(function quiz() {
  const perguntas = [
    { p: "Qual é o nome da rena de nariz vermelho?", o: ["Corredora", "Rodolfo", "Cometa", "Trovão"], c: 1 },
    { p: "Em que cidade, segundo a tradição, Jesus nasceu?", o: ["Nazaré", "Jerusalém", "Belém", "Roma"], c: 2 },
    { p: "Quantos Reis Magos visitaram o Menino Jesus?", o: ["Dois", "Três", "Quatro", "Doze"], c: 1 },
    { p: "Onde, segundo a lenda, mora o Papai Noel?", o: ["Polo Sul", "Lapônia / Polo Norte", "Groenlândia do Sul", "Alpes Suíços"], c: 1 },
    { p: "Qual doce italiano é tradição no Natal brasileiro?", o: ["Tiramisù", "Cannoli", "Panetone", "Gelato"], c: 2 },
    { p: "A canção “Noite Feliz” foi composta originalmente em qual país?", o: ["Áustria", "Brasil", "Estados Unidos", "França"], c: 0 },
    { p: "Quais presentes os Reis Magos levaram?", o: ["Ouro, incenso e mirra", "Prata, pão e vinho", "Ouro, prata e bronze", "Mel, leite e trigo"], c: 0 },
    { p: "Em que dia se comemora o Dia de Reis?", o: ["25 de dezembro", "31 de dezembro", "1º de janeiro", "6 de janeiro"], c: 3 },
  ];
  const box = $("#quizBox");
  let atual = 0, pontos = 0;

  function mostrar() {
    box.innerHTML = "";
    if (atual >= perguntas.length) {
      const nota = pontos / perguntas.length;
      const titulo = nota === 1 ? "🏆 Duende-Chefe do Polo Norte!" : nota >= 0.6 ? "🎅 Ajudante oficial do Papai Noel!" : "⛄ Aprendiz de duende — tente de novo!";
      box.innerHTML = `<p class="pergunta">Você acertou ${pontos} de ${perguntas.length}!</p><p class="destaque">${titulo}</p>`;
      const b = document.createElement("button");
      b.className = "botao";
      b.textContent = "🔄 Jogar de novo";
      b.style.marginTop = "1rem";
      b.addEventListener("click", () => { atual = 0; pontos = 0; mostrar(); });
      box.appendChild(b);
      if (nota === 1) confete(60);
      return;
    }
    const q = perguntas[atual];
    const p = document.createElement("p");
    p.className = "pergunta";
    p.textContent = `${atual + 1}/${perguntas.length} — ${q.p}`;
    const ops = document.createElement("div");
    ops.className = "opcoes";
    q.o.forEach((txt, i) => {
      const b = document.createElement("button");
      b.className = "opcao";
      b.textContent = txt;
      b.addEventListener("click", () => {
        [...ops.children].forEach((x) => (x.disabled = true));
        if (i === q.c) { b.classList.add("certa"); pontos++; tocarSino(1318, 0.3); }
        else { b.classList.add("errada"); ops.children[q.c].classList.add("certa"); }
        setTimeout(() => { atual++; mostrar(); }, 1200);
      });
      ops.appendChild(b);
    });
    const placar = document.createElement("p");
    placar.className = "placar";
    placar.textContent = `⭐ Pontos: ${pontos}`;
    box.append(p, ops, placar);
  }
  mostrar();
})();

/* ---------------- Sons natalinos (Web Audio) ---------------- */
let audioCtx = null;
function ctxAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function tocarSino(freq, dur = 0.5, quando = 0, volume = 0.18) {
  try {
    const ctx = ctxAudio();
    const t = ctx.currentTime + quando;
    [1, 2.01, 3.02].forEach((mult, k) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq * mult;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(volume / (k + 1), t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur * (k === 0 ? 1.6 : 0.8));
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + dur * 1.7);
    });
  } catch (e) {}
}

function tocarHoHoHo() {
  try {
    const ctx = ctxAudio();
    [0, 0.35, 0.7].forEach((d) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const t = ctx.currentTime + d;
      o.type = "sawtooth";
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(95, t + 0.25);
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.3);
    });
  } catch (e) {}
}

/* "Jingle Bells" (domínio público) tocada com sininhos */
(function musica() {
  const N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, G4: 392 };
  // [nota, duração em batidas]
  const melodia = [
    ["E5", 1], ["E5", 1], ["E5", 2],
    ["E5", 1], ["E5", 1], ["E5", 2],
    ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5], ["E5", 4],
    ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
    ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
    ["E5", 1], ["D5", 1], ["D5", 1], ["E5", 1], ["D5", 2], ["G5", 2],
    ["E5", 1], ["E5", 1], ["E5", 2],
    ["E5", 1], ["E5", 1], ["E5", 2],
    ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5], ["E5", 4],
    ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
    ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
    ["G5", 1], ["G5", 1], ["F5", 1], ["D5", 1], ["C5", 4],
  ];
  const batida = 0.28;
  const btn = $("#btnMusica");
  let tocando = false, timer = null;

  function tocarUmaVez() {
    let t = 0;
    melodia.forEach(([n, d]) => {
      tocarSino(N[n], Math.min(0.6, d * batida + 0.1), t, 0.15);
      t += d * batida;
    });
    return t;
  }
  function loop() {
    if (!tocando) return;
    const dur = tocarUmaVez();
    timer = setTimeout(loop, (dur + 0.8) * 1000);
  }
  btn.addEventListener("click", () => {
    tocando = !tocando;
    btn.classList.toggle("tocando", tocando);
    btn.textContent = tocando ? "🔕 Parar" : "🔔 Música";
    if (tocando) { ctxAudio(); loop(); }
    else {
      clearTimeout(timer);
      if (audioCtx) { audioCtx.close(); audioCtx = null; }
    }
  });
})();

/* ---------------- Easter egg: digite "noel" ---------------- */
(function easterEgg() {
  let buffer = "";
  const treno = $("#treno");
  function voar() {
    treno.classList.remove("voando");
    void treno.offsetWidth;
    treno.classList.add("voando");
    tocarHoHoHo();
    toast("🎅 Ho ho ho! Feliz Natal!");
    confete(40);
  }
  document.addEventListener("keydown", (ev) => {
    if (ev.target.matches("input, textarea, select")) return;
    buffer = (buffer + ev.key.toLowerCase()).slice(-4);
    if (buffer === "noel") voar();
  });
  // o trenó também passa sozinho de vez em quando
  function passar() {
    treno.classList.remove("voando");
    void treno.offsetWidth;
    treno.classList.add("voando");
  }
  setTimeout(passar, 8000);
  setInterval(passar, 45000);
})();
