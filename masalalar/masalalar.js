/* Masalalar töplami: manzil #semestr-mavzu (#1-7), til ?til=c yoki ?til=cpp. Yeçilganlar şu brauzerda saqlanadi. */
(() => {
    const OK_KEY = "prog_masala_v1", TIL_KEY = "prog_masala_til";
    const SEM = { 1: "1-semestr", 2: "2-semestr" };
    const el = id => document.getElementById(id);
    const ol = (k, b) => { try { return localStorage.getItem(k) || b; } catch (e) { return b; } };
    const saqla = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* xotira yopiq bölsa belgi saqlanmaydi */ } };
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const boy = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

    let til = new URLSearchParams(location.search).get("til") || ol(TIL_KEY, "c");
    if (!MASALALAR[til]) til = "c";
    let yechilgan = {};
    try { yechilgan = JSON.parse(ol(OK_KEY, "{}")) || {}; } catch (e) { /* buzuq yozuv: böşdan */ }
    const R = () => MASALALAR[til];
    const id = k => `${k.s}-${k.n}`;
    const joriy = () => Math.max(0, R().findIndex(k => "#" + id(k) === location.hash));
    const soni = k => k.p.reduce((a, _, i) => a + (yechilgan[`${id(k)}-${i + 1}`] ? 1 : 0), 0);

    const kod = (matn, nom) => `<figure class="ms-kod">${nom ? `<figcaption>${esc(nom)}</figcaption>` : ""}<pre tabindex="0"><code class="language-${til}">${esc(matn)}</code></pre><button type="button" data-nusxa>Nusxa oliş</button></figure>`;
    const io = q => `<div class="ms-io">${q.filter(x => x[1]).map(([a, b]) => `<div><span>${esc(a)}</span><pre tabindex="0">${esc(b)}</pre></div>`).join("")}</div>`;
    function namuna(x, i) {
        let t;
        if (x.q) t = io([["Yeçim", x.q.join("\n")]]);
        else {
            t = (x.kf ? x.f.map(([a, b]) => kod(b, a)).join("") : "") + kod(x.k, x.kf ? "main." + til : "");
            t += io([...(x.kf ? [] : x.f.map(([a, b]) => [x.ch && x.ch[0] === a ? a + " (oldin)" : a, b])), ["Kiritiş", x.kir], ["Natija", x.nat], ...(x.ch ? [x.ch] : [])]);
        }
        return `<h3>${i + 1}-namuna. ${esc(x.nom)}</h3><p>${boy(x.t)}</p>${t}<p class="ms-son">${boy(x.iz)}</p>`;
    }
    function masala(k, [t, kir, nat, h, kn, f], i) {
        const key = `${id(k)}-${i + 1}`, ok = !!yechilgan[key];
        return `<li class="${ok ? "ok" : ""}"><b>${i + 1}</b><div><p>${boy(t)}</p>${io([[kn || "Kiritiş", kir], [f || "Natija", nat]])}
            <div class="ms-past"><label><input type="checkbox" data-m="${key}" aria-label="${i + 1}-masalani yeçdim"${ok ? " checked" : ""}>Yeçdim</label>${h ? `<details><summary>Maslahat</summary>${boy(h)}</details>` : ""}</div></div></li>`;
    }
    function yol() {
        const j = joriy();
        const band = (k, i) => `<li><a href="#${id(k)}" class="${soni(k) === k.p.length ? "bor" : ""}"${i === j ? ' aria-current="page"' : ""}><b>${k.n}</b><span class="nm">${esc(k.nom)}</span><small aria-label="${soni(k)} ta yeçilgan, jami ${k.p.length}">${soni(k)}/${k.p.length}</small></a></li>`;
        el("yol").innerHTML = `<label class="ms-tanla">Mavzu<select id="tanla">${[1, 2].map(s => `<optgroup label="${SEM[s]}">${R().map((k, i) => k.s === s ? `<option value="${id(k)}"${i === j ? " selected" : ""}>${k.n}. ${esc(k.nom)} (${soni(k)}/${k.p.length})</option>` : "").join("")}</optgroup>`).join("")}</select></label>`
            + [1, 2].map(s => `<section class="y${s}"><h2>${SEM[s]}</h2><ol>${R().map((k, i) => k.s === s ? band(k, i) : "").join("")}</ol></section>`).join("");
    }
    function chiz() {
        const j = joriy(), k = R()[j], a = R()[j - 1], b = R()[j + 1], nom = til === "c" ? "C" : "C++";
        document.querySelectorAll("[data-til]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.til === til)));
        document.title = `${k.nom}: masalalar - C va C++ darsligi`;
        const y = el("yol"), joy = y.scrollTop;
        yol(); y.scrollTop = joy;
        const q = (x, s) => x ? `<a class="y${x.s}" href="#${id(x)}"><small>${s}</small>${x.n}. ${esc(x.nom)}</a>` : "";
        el("asosiy").className = "y" + k.s;
        el("asosiy").innerHTML = `<p class="ms-sem">${nom} masalalar töplami, ${SEM[k.s]}</p><h1>${k.n}-mavzu. ${esc(k.nom)}</h1>
            <h2>Eslab qoling</h2><ul class="ms-eslab">${k.e.map(x => `<li>${boy(x)}</li>`).join("")}</ul>
            <h2>Yeçilgan namunalar</h2>${k.m.map(namuna).join("")}
            <h2>Oson masalalar</h2>${k.i ? `<p class="ms-son" style="margin-bottom:16px">${boy(k.i)}</p>` : ""}<ol class="ms-list">${k.p.slice(0, 10).map((p, i) => masala(k, p, i)).join("")}</ol>
            <h2>Örtaça masalalar</h2><ol class="ms-list" start="11">${k.p.slice(10).map((p, i) => masala(k, p, i + 10)).join("")}</ol>
            <nav class="ms-ot" aria-label="Qöşni mavzular">${q(a, "Oldingi mavzu")}${q(b, "Keyingi mavzu")}</nav>
            <p class="ms-yukla"><a href="${til}-masalalar-toplami.pdf" download>${nom} kitobini PDF qilib yuklab oliş</a> (1 MB)</p>`;
        if (window.hljs) el("asosiy").querySelectorAll("pre code").forEach(c => hljs.highlightElement(c));
    }

    // Çapdagi röyxatni joriy mavzugaça suradi
    function korsat() {
        const y = el("yol"), t = y.querySelector("[aria-current]");
        if (!t || !t.offsetParent) return;
        const a = t.getBoundingClientRect(), b = y.getBoundingClientRect();
        if (a.top < b.top || a.bottom > Math.min(b.bottom, innerHeight)) y.scrollTop += a.top - b.top - y.clientHeight / 2;
    }
    addEventListener("hashchange", () => {
        chiz();
        scrollTo({ top: 0, behavior: "instant" });
        el("asosiy").focus({ preventScroll: true });
        korsat();
    });
    document.addEventListener("change", e => {
        if (e.target.id === "tanla") location.hash = e.target.value;
        const m = e.target.dataset.m;
        if (!m) return;
        if (e.target.checked) yechilgan[m] = 1; else delete yechilgan[m];
        saqla(OK_KEY, JSON.stringify(yechilgan));
        e.target.closest("li").classList.toggle("ok", e.target.checked);
        const y = el("yol"), joy = y.scrollTop; yol(); y.scrollTop = joy;
    });
    document.addEventListener("click", async e => {
        const t = e.target.closest("[data-til]"), n = e.target.closest("[data-nusxa]");
        if (t && t.dataset.til !== til) {
            til = t.dataset.til; saqla(TIL_KEY, til);
            const u = new URL(location.href); u.searchParams.set("til", til); history.replaceState(null, "", u);
            const y = scrollY; chiz(); scrollTo({ top: y, behavior: "instant" });
        }
        if (n) {
            try { await navigator.clipboard.writeText(n.parentNode.querySelector("code").textContent); n.textContent = "Nusxa olindi"; }
            catch (x) { n.textContent = "Nusxa olinmadi"; }
            setTimeout(() => { n.textContent = "Nusxa oliş"; }, 1600);
        }
    });
    const tun = el("tun"), qorongi = () => document.documentElement.dataset.theme === "dark";
    const tunYozuv = () => { tun.textContent = qorongi() ? "Kunduzgi rejim" : "Tungi rejim"; };
    tun.addEventListener("click", () => { document.documentElement.dataset.theme = qorongi() ? "light" : "dark"; saqla("prog_theme", document.documentElement.dataset.theme); tunYozuv(); });
    tunYozuv(); chiz(); korsat();
})();
