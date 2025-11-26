(() => {
  const FIXO = {
    cliente: "S4lus",
    projeto: "",
    atividade:
      "Trabalhando em adaptações e melhorias de Backend e Frontend, Deploys, configurações, criação de Endpoints e componentes de UI, bem como preparo de diferentes ambientes para apresentações de demonstração do produto para potenciais clientes",
    observacao: "",
  };

  const ENTRIES = [
    { data: "03/11/2025", inicio: "08:22", fim: "12:52" },
    { data: "03/11/2025", inicio: "13:57", fim: "17:23" },

    { data: "04/11/2025", inicio: "08:29", fim: "12:59" },
    { data: "04/11/2025", inicio: "14:00", fim: "19:22" },

    { data: "05/11/2025", inicio: "07:26", fim: "12:43" },
    { data: "05/11/2025", inicio: "13:54", fim: "18:41" },

    { data: "06/11/2025", inicio: "07:07", fim: "12:40" },
    { data: "06/11/2025", inicio: "13:54", fim: "17:20" },

    { data: "07/11/2025", inicio: "08:45", fim: "12:48" },
    { data: "07/11/2025", inicio: "13:57", fim: "16:37" },

    { data: "10/11/2025", inicio: "07:52", fim: "12:48" },
    { data: "10/11/2025", inicio: "14:07", fim: "18:33" },

    { data: "11/11/2025", inicio: "08:40", fim: "14:30" },
    { data: "11/11/2025", inicio: "15:45", fim: "19:30" },

    { data: "12/11/2025", inicio: "08:31", fim: "12:29" },
    { data: "12/11/2025", inicio: "13:31", fim: "17:59" },

    { data: "13/11/2025", inicio: "07:31", fim: "12:42" },
    { data: "13/11/2025", inicio: "13:42", fim: "17:31" },

    { data: "14/11/2025", inicio: "08:03", fim: "13:24" },
    { data: "14/11/2025", inicio: "14:28", fim: "17:15" },

    { data: "17/11/2025", inicio: "08:01", fim: "13:10" },
    { data: "17/11/2025", inicio: "14:17", fim: "17:00" },

    { data: "18/11/2025", inicio: "07:46", fim: "13:35" },
    { data: "18/11/2025", inicio: "14:43", fim: "17:14" },

    { data: "19/11/2025", inicio: "08:04", fim: "12:06" },
    { data: "19/11/2025", inicio: "13:31", fim: "17:40" },

    { data: "21/11/2025", inicio: "08:40", fim: "13:57" },
    { data: "21/11/2025", inicio: "15:04", fim: "18:04" },

    { data: "24/11/2025", inicio: "10:43", fim: "13:07" },
    { data: "24/11/2025", inicio: "14:10", fim: "18:26" },

    { data: "25/11/2025", inicio: "08:43", fim: "13:11" },
    { data: "25/11/2025", inicio: "14:11", fim: "18:07" },

    { data: "26/11/2025", inicio: "07:22", fim: "13:07" },
    // { data: "26/11/2025", inicio: "14:17", fim: "" } // turno aberto (omitido)
  ];

  // =================== HELPERS ===================
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (fn, { timeout = 8000, interval = 120 } = {}) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      const v = fn();
      if (v) return v;
      await sleep(interval);
    }
    return null;
  };
  const visible = (el) => !!(el && el.offsetParent !== null);
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();

  function setNativeValue(el, value) {
    const proto =
      el.tagName === "TEXTAREA"
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    setter?.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  async function typeInto(el, value, { blur = true } = {}) {
    if (!el) return false;
    el.focus();
    await sleep(20);
    try { el.setSelectionRange?.(0, el.value?.length ?? 0); } catch {}
    setNativeValue(el, "");
    await sleep(10);
    setNativeValue(el, value);
    await sleep(90);
    if (blur) { el.blur(); el.dispatchEvent(new Event("blur", { bubbles: true })); await sleep(40); }
    return true;
  }

  function findField(labelText) {
    const q = (s) => Array.from(document.querySelectorAll(s));
    const lower = labelText.toLowerCase();
    let cands = [
      ...q(`input[placeholder^="${labelText}"], textarea[placeholder^="${labelText}"]`),
      ...q(`input[placeholder^="${labelText}*"], textarea[placeholder^="${labelText}*"]`),
    ];
    if (!cands.length)
      cands = [...q(`input[aria-label*="${labelText}"], textarea[aria-label*="${labelText}"]`)];
    if (!cands.length) {
      const labels = q("label").filter((l) => (l.textContent || "").toLowerCase().includes(lower));
      for (const lab of labels) {
        const forId = lab.getAttribute("for");
        if (forId) {
          const byId = document.getElementById(forId);
          if (byId) cands.push(byId);
        } else {
          cands.push(...lab.querySelectorAll("input,textarea"));
        }
        const sib = lab.parentElement?.querySelector("input,textarea");
        if (sib) cands.push(sib);
      }
    }
    return cands.find((el) =>
      el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA") && visible(el) && !el.disabled
    );
  }

  // ---------- Autocomplete (Cliente/Projeto) – abrir painel e clicar na opção ----------
  async function openPanelForInput(input) {
    input.click();
    input.focus();
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keyup", { key: "ArrowDown", bubbles: true }));
    await sleep(60);
    if (!(input.getAttribute("aria-expanded") === "true")) {
      setNativeValue(input, input.value || " ");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      await sleep(60);
    }
  }
  function getPanelForInput(input) {
    const panelId = input.getAttribute("aria-controls") || input.getAttribute("aria-owns");
    if (panelId) {
      const el = document.getElementById(panelId);
      if (el && visible(el)) return el;
    }
    const panels = [
      ".mat-autocomplete-panel",
      ".cdk-overlay-pane .mat-autocomplete-panel",
      ".p-autocomplete-panel",
      ".MuiAutocomplete-popper",
      ".react-select__menu",
      "[role='listbox']",
    ];
    for (const sel of panels) {
      const p = Array.from(document.querySelectorAll(sel)).find(visible);
      if (p) return p;
    }
    return null;
  }
  function findOptionInPanel(panel, textWanted) {
    const wanted = norm(textWanted);
    let opts = Array.from(panel.querySelectorAll(".mat-option"));
    if (opts.length) return opts.find((o) => norm(o.textContent).includes(wanted));
    opts = Array.from(
      panel.querySelectorAll(".p-autocomplete-items li, .p-dropdown-items li, [role='option'], .option, li, [data-value]")
    );
    return opts.find((o) => norm(o.textContent).includes(wanted));
  }
  async function selectAutocompleteExact(labelText, value) {
    const input = findField(labelText) || findField(labelText + "*");
    if (!input) throw new Error(`Input "${labelText}" não encontrado`);
    await typeInto(input, value, { blur: false });
    await openPanelForInput(input);
    const panel = await until(() => getPanelForInput(input), { timeout: 3000, interval: 100 });
    if (!panel) throw new Error(`Painel de opções de "${labelText}" não abriu`);
    const opt = await until(() => findOptionInPanel(panel, value), { timeout: 3000, interval: 100 });
    if (!opt) throw new Error(`Opção "${value}" não encontrada em "${labelText}"`);
    opt.click();
    await sleep(120);
    input.blur();
    input.dispatchEvent(new Event("blur", { bubbles: true }));
    await sleep(60);
    const stillError = !!nearestMatError(input, "selecionar um valor da lista");
    if (stillError) throw new Error(`"${labelText}": ainda exige seleção da lista`);
    return true;
  }
  function nearestMatError(input, snippet) {
    const host = input.closest(".mat-form-field, .po-field-container, form, div");
    const all = Array.from((host || document).querySelectorAll(".mat-error, .po-field-help, .p-error"));
    return all.find((el) => norm(el.textContent).includes(norm(snippet)));
  }

  function findButtonByText(text) {
    const t = norm(text);
    return Array.from(document.querySelectorAll("button, input[type=button], input[type=submit]"))
      .find((b) => norm(b.textContent || b.value).includes(t));
  }
  async function waitSaved() {
    const ok = await until(() => {
      const toast = Array.from(document.querySelectorAll("*")).find((n) => {
        const t = norm(n.textContent);
        return visible(n) && (t.includes("sucesso") || t.includes("registr") || t.includes("apropr"));
      });
      return toast ? true : null;
    }, { timeout: 6000 });
    if (ok) return true;
    const btn = findButtonByText("Apropriar");
    if (btn) {
      const disabled = await until(() => (btn.disabled ? true : null), { timeout: 2500 });
      if (disabled) {
        const re = await until(() => (!btn.disabled ? true : null), { timeout: 6000 });
        if (re) return true;
      }
    }
    return false;
  }
  async function clearIfAvailable() {
    const limpar = findButtonByText("Limpar");
    if (limpar) { limpar.click(); await sleep(250); }
  }

  // =================== FLUXO POR REGISTRO ===================
  async function preencherEEnviar({ data, inicio, fim }) {
    await selectAutocompleteExact("Cliente", FIXO.cliente);
    await selectAutocompleteExact("Projeto", FIXO.projeto);

    const atv = findField("Atividade") || findField("Atividade*");
    if (!atv) throw new Error("Campo 'Atividade' não encontrado.");
    await typeInto(atv, FIXO.atividade);

    const obs = findField("Observação") || findField("Observacao");
    if (obs) await typeInto(obs, FIXO.observacao);

    const dataEl = findField("Data");
    const iniEl  = findField("Início") || findField("Inicio");
    const fimEl  = findField("Fim");
    if (dataEl) await typeInto(dataEl, data);
    if (iniEl)  await typeInto(iniEl,  inicio);
    if (fimEl)  await typeInto(fimEl,  fim);

    const apropriar = await until(() => {
      const b = findButtonByText("Apropriar");
      return b && !b.disabled ? b : null;
    }, { timeout: 7000 });
    if (!apropriar) throw new Error("Botão 'Apropriar' não disponível/habilitado.");
    apropriar.click();

    const ok = await waitSaved();
    if (!ok) await sleep(1000);
  }

  // =================== RUN LOOP ===================
  let running = false;
  async function run() {
    if (running) return;
    running = true;
    console.log(`Lançando ${ENTRIES.length} registro(s)...`);
    await clearIfAvailable();

    for (let i = 0; i < ENTRIES.length; i++) {
      const r = ENTRIES[i];
      console.log(`(${i + 1}/${ENTRIES.length}) ${r.data} ${r.inicio}-${r.fim}`);
      try {
        await preencherEEnviar(r);
        // se a tela não limpar sozinha: await clearIfAvailable();
      } catch (e) {
        console.error("Erro ao lançar", r, e);
        alert(`Erro: ${e.message || e}`);
      }
      await sleep(300);
    }

    console.log("Concluído.");
    running = false;
  }

  window.run = run;
  console.log("Script carregado. Digite run() para lançar.");
})();
