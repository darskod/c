/**
 * Metro dizayni: yöl xaritasi (#/xarita), bekat taxtasi, bekatlar tasmasi va mavzu bölimlari.
 * Mavzu mazmunini script.js çizadi, bu fayl faqat yönalişni körsatadi.
 */
const Metro = (() => {
    const YOL = { 1: "1-semestr", 2: "2-semestr", 3: "Qöşimça" };
    const OTGAN_KEY = "prog_bekat_v1", JOY_KEY = "prog_last_topic";
    const el = id => document.getElementById(id);
    const oqi = (k, b) => { try { return JSON.parse(localStorage.getItem(k)) || b; } catch (e) { return b; } };
    const yoz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* xotira yopiq bölsa belgi saqlanmaydi */ } };

    const sem = m => m.sem || 1;
    const nomi = m => m.shortTitle.uz.replace(/^[\d-]+\.\s*/, "");
    const manzil = s => subIdToHash(s.id);

    // Mavzu ötilgan: tugma bosilgan yoki hamma misoli örganilgan. Bekat ötilgan: hamma mavzusi yoki modul testi topşirilgan.
    const mavzuOtdi = (s, b = oqi(OTGAN_KEY, {}), o = oqi("prog_learned_v1", {})) => !!b[s.id] || s.examples.every((_, i) => o[`${s.id}#${i}`]);
    function testOtdi(num) {
        const ts = USER_GAME_STATE.trackScores || {};
        return !!(USER_GAME_STATE.levelScores || {})[num] || ["c", "cpp", "dual"].some(t => ts[`${num}_${t}`]);
    }
    const holat = m => m.id === currentModuleId ? " joy" : (testOtdi(m.num) || m.subtopics.every(s => mavzuOtdi(s))) ? " otdi" : "";
    const holatSoz = m => ({ " joy": ", siz şu yerdasiz", " otdi": ", ötilgan" }[holat(m)] || "");

    // ---------- Xarita ----------
    function qatorlar(t, n = 16) {
        const q = [""];
        t.split(" ").forEach(s => {
            const k = q.length - 1;
            if (q[k] && (q[k] + " " + s).length > n) q.push(s); else q[k] = (q[k] + " " + s).trim();
        });
        return q;
    }
    function bekat(m, x, y, tepada) {
        const q = qatorlar(nomi(m)), w = modLabel(m.num).length > 2 ? 66 : 34;
        const yozuv = q.map((s, i) => `<text class="l" x="${x}" y="${tepada ? y - 28 - (q.length - 1 - i) * 17 : y + 38 + i * 17}">${escapeHtml(s)}</text>`).join("");
        return `<a class="bek y${sem(m)}${holat(m)}" href="${manzil(m.subtopics[0])}" aria-label="${escapeHtml(`${YOL[sem(m)]}, ${modLabel(m.num)}: ${nomi(m)}${holatSoz(m)}`)}">
            <rect x="${x - 36}" y="${tepada ? y - 78 : y - 20}" width="72" height="98" fill="transparent"/>
            <rect class="d" x="${x - w / 2}" y="${y - 17}" width="${w}" height="34" rx="17"/><text class="r" x="${x}" y="${y + 5}">${modLabel(m.num)}</text>${yozuv}</a>`;
    }
    const belgi = (n, x, y) => `<g class="belgi y${n}"><rect x="${x}" y="${y}" width="112" height="32"/><text x="${x + 56}" y="${y + 22}">${YOL[n]}</text></g>`;

    function xarita() {
        const g = n => PROGRAMMING_COURSE.filter(m => sem(m) === n);
        const [a, b, c] = [g(1), g(2), g(3)];
        const x2 = i => 1084 - i * 84.5, tx = x2(2);
        const svg = `<svg class="reja" viewBox="0 0 1200 560" role="group" aria-label="Mavzular xaritasi">
            <path class="yol y1" pathLength="1" d="M62 112H224L270 158H1084"/>
            <path class="yol y2" pathLength="1" d="M1084 158H1110Q1150 158 1150 198V312Q1150 352 1110 352H${x2(b.length - 1)}"/>
            <path class="yol y3" pathLength="1" d="M${tx} 352V460Q${tx} 500 ${tx - 40} 500H560"/>
            ${belgi(1, 24, 8)}${belgi(2, 1022, 238)}${belgi(3, 400, 484)}
            ${a.map((m, i) => bekat(m, 62 + i * 73, i < 3 ? 112 : 158, i < 3 ? i % 2 === 1 : i % 2 === 0)).join("")}
            ${b.map((m, i) => bekat(m, x2(i), 352, i % 2 === 0)).join("")}
            ${c.map((m, i) => bekat(m, 740 - i * 180, 500, false)).join("")}</svg>`;
        const tik = [1, 2, 3].map(n => `<h2 class="y${n}">${YOL[n]}</h2><ol class="y${n}">${g(n).map(m => `<li class="${holat(m)}"><a href="${manzil(m.subtopics[0])}"><b><span>${modLabel(m.num)}</span></b>${escapeHtml(nomi(m))}</a></li>`).join("")}</ol>`).join("");
        const mod = PROGRAMMING_COURSE.find(m => m.id === currentModuleId), sub = mod.subtopics.find(s => s.id === currentSubtopicId);
        const yangi = !oqi(JOY_KEY, "");
        el("metroXarita").innerHTML = `<h1>C va C++ yöl xaritasi</h1>
            <p>Har bir mavzu bitta bekat. 1-semestr oxirgi bekatda 2-semestrga ulanadi, OOP esa strukturalardan boşlanadi.</p>
            <a class="davom" href="${manzil(sub)}">${yangi ? "Birinçi bekatdan boşlaş" : `Davom etiş: ${escapeHtml(nomi(mod))}`}</a> <a class="masala-yol" href="masalalar/" data-masala>Masalalar töplami</a>
            ${svg}<div class="tik">${tik}</div>
            <div class="izoh"><span class="b"><i></i>Siz şu yerdasiz</span><span class="a"><i></i>Ötilgan bekat</span><span><i></i>Oldinda</span></div>`;
    }
    function ochXarita(manzilni = true) {
        if (document.body.classList.contains("in-quiz-arena")) toggleQuizArena(false);
        toggleSidebar(false);
        xarita();
        document.body.classList.add("in-map");
        document.title = "C va C++ yöl xaritasi - KIUT";
        if (manzilni && location.hash !== "#/xarita") history.pushState(null, "", "#/xarita");
        window.scrollTo({ top: 0, behavior: "instant" });
    }

    // ---------- Bekat: nom taxtasi, tasma, bölimlar ----------
    const BOLIM = [["whyNeededBox", "Nima uçun kerak"], ["theoryMainCard", "Qoidalar"], ["jonliSlot", "Qadamma-qadam"], ["examplesContainer", "Misollar"], ["pitfallsCard", "Köp uçraydigan xatolar"], ["topicExerciseSection", "Maşqlar va test"]];
    function qoshni(q, m, soz) {
        if (!q) return `<a href="#/xarita"><small>Yöl oxiri</small><span>Xaritaga qaytiş</span></a>`;
        return `<a href="${subIdToHash(q.subId)}"><small>${soz}</small><span>${escapeHtml(q.moduleId === m.id ? q.subTitle : nomi(modByNum(q.moduleNum)))}</span></a>`;
    }
    function tasma() {
        const m = PROGRAMMING_COURSE.find(x => x.id === currentModuleId), n = sem(m);
        return PROGRAMMING_COURSE.filter(x => sem(x) === n).map(x => `<li class="${holat(x)}"><a href="${manzil(x.subtopics[0])}" title="${escapeHtml(nomi(x))}" aria-label="${escapeHtml(modLabel(x.num) + ": " + nomi(x) + holatSoz(x))}"${x === m ? ' aria-current="true"' : ""}><b>${modLabel(x.num)}</b></a></li>`).join("");
    }
    // Masalalar töplamidagi mos mavzu: "8-9-10" birikkan bekatda uçta havola, qöşimça bekatlarda yöq
    function masalaYoli(m) {
        const s = sem(m);
        if (s > 2) return "";
        return `<p class="masalalar-qatori">${modLabel(m.num).split("-").map((k, _, q) => `<a class="masala-yol" href="masalalar/#${s}-${k}" data-masala>${q.length > 1 ? `${k}-mavzu masalalari` : "Şu mavzudan 20 ta masala"}</a>`).join("")}</p>`;
    }
    function bekatSahifa() {
        const m = PROGRAMMING_COURSE.find(x => x.id === currentModuleId), s = m.subtopics.find(x => x.id === currentSubtopicId) || m.subtopics[0];
        const r = getAllSubtopicsList(), i = r.findIndex(x => x.subId === s.id), n = sem(m);
        document.body.dataset.yol = n;
        const old = qoshni(r[i - 1], m, "Oldingi bekat"), key = qoshni(r[i + 1], m, "Keyingi bekat");
        el("metroBosh").innerHTML = `<div class="taxta">${old}<div><p>${semestrYozuvi(m.num)}</p><h1>${escapeHtml(s.title.uz)}</h1></div>${key}</div>
            <nav class="tasma" aria-label="${YOL[n]} bekatlari"><ol>${tasma()}</ol></nav>`;
        el("metroBolim").innerHTML = `${m.subtopics.length > 1 ? `<div class="qism">${m.subtopics.map(x => `<a href="${manzil(x)}"${x === s ? ' aria-current="page"' : ""}>${escapeHtml(x.title.uz)}</a>`).join("")}</div>` : ""}
            <nav aria-label="Mavzu bölimlari"><ol>${BOLIM.map(([k, v]) => `<li><button type="button" data-bolim="${k}">${v}</button></li>`).join("")}</ol></nav>`;
        const bor = mavzuOtdi(s);
        el("metroYakun").innerHTML = `${masalaYoli(m)}<button type="button" class="otdim" id="otdimBtn" aria-pressed="${bor}">${bor ? "Bekat ötildi" : "Bekatni ötdim"}</button><div class="taxta kichik">${old}${key}</div>`;
        markaz();
        if (!document.body.classList.contains("in-map")) document.title = `${s.title.uz} - C va C++ darsligi`;
    }
    function markaz() {
        const t = document.querySelector("#metroBosh .tasma"), j = t && t.querySelector(".joy");
        if (j) t.scrollLeft = j.offsetLeft - t.clientWidth / 2 + j.offsetWidth / 2;
    }
    function yangilaTasma() { const o = document.querySelector("#metroBosh .tasma ol"); if (o) o.innerHTML = tasma(); }

    document.addEventListener("click", e => {
        const ms = e.target.closest("a[data-masala]");
        if (ms) { ms.search = currentLanguageMode === "dual" ? "" : "?til=" + currentLanguageMode; return; }
        const b = e.target.closest("[data-bolim], #otdimBtn, [data-xarita]");
        if (!b) return;
        if (b.dataset.bolim) {
            el(b.dataset.bolim).scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        } else if (b.id === "otdimBtn") {
            const d = oqi(OTGAN_KEY, {}), yoq = b.getAttribute("aria-pressed") !== "true";
            if (yoq) d[currentSubtopicId] = 1; else delete d[currentSubtopicId];
            yoz(OTGAN_KEY, d);
            b.setAttribute("aria-pressed", String(yoq));
            b.textContent = yoq ? "Bekat ötildi" : "Bekatni ötdim";
            yangilaTasma();
        } else { e.preventDefault(); ochXarita(); }
    });

    return {
        xarita: ochXarita,
        mavzu() { document.body.classList.remove("in-map"); yoz(JOY_KEY, currentSubtopicId); bekatSahifa(); },
        chiz: bekatSahifa,
        oxirgi: () => oqi(JOY_KEY, "")
    };
})();
