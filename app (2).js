/* منصة تصميم البرامج — منطق الواجهة */
const CHAPTERS = [window.CH1, window.CH2].filter(Boolean);
let current = CHAPTERS[0];
let quizType = null;
let quizQuestions = [];

const STORE_READ = n => 'tp_read_' + n;
const STORE_CH = 'tp_last_chapter';

function readSet() {
    try { return JSON.parse(localStorage.getItem(STORE_READ(current.num)) || '[]'); } catch (e) { return []; }
}
function saveReadSet(arr) {
    try { localStorage.setItem(STORE_READ(current.num), JSON.stringify(arr)); } catch (e) {}
}

/* ---------- النجوم ---------- */
function createStars() {
    const host = document.getElementById('stars');
    if (!host) return;
    for (let i = 0; i < 40; i++) {
        const s = document.createElement('span');
        s.className = 'star';
        const size = 2 + Math.random() * 4;
        s.style.width = size + 'px'; s.style.height = size + 'px';
        s.style.top = Math.random() * 100 + '%'; s.style.left = Math.random() * 100 + '%';
        s.style.animationDelay = (Math.random() * 6) + 's';
        host.appendChild(s);
    }
}

/* ---------- الفصول ---------- */
function buildNav() {
    const nav = document.getElementById('chapter-nav');
    nav.innerHTML = CHAPTERS.map((c, i) =>
        `<button class="ch-btn${i === 0 ? ' active' : ''}" onclick="loadChapter(${c.num}, this)">الفصل ${c.num}</button>`
    ).join('');
}

function loadChapter(num, btn) {
    const ch = CHAPTERS.find(c => c.num === num);
    if (!ch) return;
    current = ch;
    try { localStorage.setItem(STORE_CH, String(num)); } catch (e) {}
    document.querySelectorAll('.ch-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    else {
        const btns = document.querySelectorAll('.ch-btn');
        if (btns[num - 1]) btns[num - 1].classList.add('active');
    }
    document.getElementById('ch-title').textContent = ch.title + (ch.pages ? ' · ص ' + ch.pages : '');
    renderVideo();
    renderStudy();
    renderPractical();
    renderModes();
    backToModes();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- التابات ---------- */
function showTab(id, btn) {
    document.querySelectorAll('.content-sec').forEach(s => s.style.display = 'none');
    document.getElementById(id + '-sec').style.display = 'block';
    document.querySelectorAll('.main-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
}

/* ---------- فيديو الشرح ---------- */
function renderVideo() {
    const host = document.getElementById('chapter-video');
    if (!host) return;
    if (!current.video) { host.innerHTML = ''; return; }
    host.innerHTML = `
        <div class="chapter-video" id="video-wrap">
            <div class="audio-head"><span>🎬 شرح الفصل ${current.num} بالفيديو</span><span class="audio-badge">اتفرجي واقرأي</span></div>
            <div class="video-box">
                <video id="ch-video" controls preload="metadata" playsinline src="${current.video}"></video>
                <button type="button" class="video-expand" onclick="toggleBig('video-wrap', this)">⤢ تكبير</button>
            </div>
        </div>`;
    const v = document.getElementById('ch-video');
    const wrap = document.getElementById('video-wrap');
    v.addEventListener('error', () => { if (wrap) wrap.style.display = 'none'; });
}

function toggleBig(wrapId, btn) {
    const wrap = document.getElementById(wrapId);
    if (!wrap) return;
    const big = wrap.classList.toggle('expanded');
    btn.textContent = big ? '⤡ تصغير' : '⤢ تكبير';
}

/* ---------- الشرح ---------- */
function renderStudy() {
    const area = document.getElementById('study-area');
    const done = readSet();
    area.innerHTML = (current.study || []).map((sec, i) => {
        const on = done.includes(i);
        return `
        <div class="accordion${i === 0 ? ' open' : ''}" data-i="${i}">
            <div class="acc-header" onclick="toggleAcc(this, event)">
                <span class="acc-title">${sec.title}${sec.page ? `<span class="page-chip">ص ${sec.page}</span>` : ''}</span>
                <button type="button" class="read-tick${on ? ' on' : ''}" onclick="toggleRead(event, ${i}, this)" title="علّمي إنك خلصتي الجزء ده">✓</button>
                <span class="arrow">▼</span>
            </div>
            <div class="acc-content"><ul class="pt-list">${(sec.points || []).map(p => `<li>${p}</li>`).join('')}</ul></div>
        </div>`;
    }).join('');
    updateProgress();
}

function toggleAcc(header, ev) {
    if (ev && ev.target.closest('.read-tick')) return;
    header.parentElement.classList.toggle('open');
}

function toggleRead(ev, i, btn) {
    ev.stopPropagation();
    const done = readSet();
    const at = done.indexOf(i);
    if (at === -1) { done.push(i); btn.classList.add('on'); } else { done.splice(at, 1); btn.classList.remove('on'); }
    saveReadSet(done);
    updateProgress();
}

function updateProgress() {
    const total = (current.study || []).length;
    const done = readSet().filter(i => i < total).length;
    const fill = document.getElementById('progress-fill');
    const text = document.getElementById('progress-text');
    if (!fill || !text) return;
    fill.style.width = total ? Math.round(done / total * 100) + '%' : '0';
    text.textContent = done + ' / ' + total + ' أجزاء';
}

/* ---------- العملي ---------- */
function renderPractical() {
    const host = document.getElementById('practical-video');
    const area = document.getElementById('practical-area');
    if (current.practicalVideo) {
        host.innerHTML = `
        <div class="chapter-video" id="prac-wrap">
            <div class="audio-head"><span>🎬 شرح الفصل ${current.num} عملي</span><span class="audio-badge">خطوة بخطوة</span></div>
            <div class="video-box">
                <video id="prac-video" controls preload="metadata" playsinline src="${current.practicalVideo}"></video>
                <button type="button" class="video-expand" onclick="toggleBig('prac-wrap', this)">⤢ تكبير</button>
            </div>
        </div>`;
        const v = document.getElementById('prac-video');
        const wrap = document.getElementById('prac-wrap');
        v.addEventListener('error', () => { if (wrap) wrap.style.display = 'none'; });
    } else host.innerHTML = '';

    const items = current.practical || [];
    if (!items.length) {
        area.innerHTML = '<p style="text-align:center;font-weight:800;color:var(--muted)">الفصل ده مفيهوش عملي.</p>';
        return;
    }
    area.innerHTML = items.map((p, i) => `
        <div class="practical-item">
            <div class="example-head">
                <b>${p.title || ('مثال ' + (i + 1))}</b>
                ${p.page ? `<span class="example-page">ص ${p.page}</span>` : ''}
            </div>
            ${p.problem ? `<div class="example-problem">${p.problem}</div>` : ''}
            ${(p.steps && p.steps.length) ? `<div class="example-steps">${p.steps.map((s, si) => `<div class="step"><span class="step-n">${si + 1}</span><span class="step-t" dir="auto">${s}</span></div>`).join('')}</div>` : ''}
            ${p.answer ? `<div class="example-answer">النتيجة: ${p.answer}</div>` : ''}
        </div>`).join('');
}

/* ---------- الاختبار ---------- */
const MODES = {
    tf: { name: 'صح وغلط', emoji: '✅', hint: 'قرار سريع' },
    mcq: { name: 'اختيار من متعدد', emoji: '🔤', hint: 'اختاري الإجابة الصح' },
    essay: { name: 'مقالي', emoji: '✍️', hint: 'اكتبي وإحنا نوريكي الإجابة النموذجية' }
};

function renderModes() {
    const host = document.getElementById('quiz-modes');
    host.innerHTML = '<div class="mode-grid">' + Object.keys(MODES).map(k => {
        const list = (current.quiz || []).filter(q => q.type === k);
        return `<div class="mode-card" onclick="startMode('${k}')">
            <span class="mode-emoji">${MODES[k].emoji}</span>
            <span class="mode-name">${MODES[k].name}</span>
            <div class="mode-count">${list.length} سؤال · ${MODES[k].hint}</div>
        </div>`;
    }).join('') + '</div>';
}

function startMode(k) {
    quizType = k;
    quizQuestions = (current.quiz || []).filter(q => q.type === k);
    document.getElementById('quiz-modes').style.display = 'none';
    document.getElementById('quiz-runner').style.display = 'block';
    document.getElementById('quiz-mode-title').textContent = MODES[k].name + ' — ' + quizQuestions.length + ' سؤال';
    document.getElementById('quiz-score').textContent = '';
    const area = document.getElementById('quiz-area');
    area.innerHTML = quizQuestions.map((q, i) => {
        if (k === 'essay') {
            return `<div class="quiz-card" data-i="${i}">
                <p class="q-text">${i + 1}) ${q.q}${q.page ? `<span class="page-chip">ص ${q.page}</span>` : ''}</p>
                <textarea class="essay-input" placeholder="اكتبي إجابتك هنا..."></textarea>
                <div class="model-answer" id="model${i}"><b>الإجابة النموذجية:</b> ${q.model || q.explanation || ''}${q.page ? ` <span class="page-chip">ص ${q.page}</span>` : ''}</div>
            </div>`;
        }
        return `<div class="quiz-card" data-i="${i}">
            <p class="q-text">${i + 1}) ${q.q}${q.page ? `<span class="page-chip">ص ${q.page}</span>` : ''}</p>
            ${q.options.map((opt, oi) => `<label class="option-label"><input type="radio" name="q${i}" value="${oi}"><span>${opt}</span></label>`).join('')}
            <div class="feedback" id="fb${i}"></div>
            <div class="explanation-box" id="ex${i}"></div>
        </div>`;
    }).join('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function backToModes() {
    document.getElementById('quiz-modes').style.display = 'block';
    document.getElementById('quiz-runner').style.display = 'none';
    document.getElementById('quiz-score').textContent = '';
    quizType = null; quizQuestions = [];
}

function checkAnswers() {
    const cards = document.querySelectorAll('#quiz-area .quiz-card');
    if (!cards.length) return;

    if (quizType === 'essay') {
        cards.forEach((card, i) => {
            const model = document.getElementById('model' + i);
            if (model) model.classList.add('show');
            const q = quizQuestions[i];
            const ex = document.createElement('div');
            ex.className = 'explanation-box show';
            ex.innerHTML = '<b>💡 ليه؟</b> ' + (q.explanation || '');
            if (!card.querySelector('.explanation-box')) card.appendChild(ex);
        });
        document.getElementById('quiz-score').textContent = 'راجعي إجابتك على النموذج فوق ✍️';
        return;
    }

    let missing = null;
    cards.forEach(card => {
        card.classList.remove('unanswered');
        if (!card.querySelector('input:checked')) {
            card.classList.add('unanswered');
            if (!missing) missing = card;
        }
    });
    if (missing) { missing.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }

    let score = 0;
    cards.forEach((card, i) => {
        const q = quizQuestions[i];
        const picked = parseInt(card.querySelector('input:checked').value, 10);
        const ok = picked === q.correctIndex;
        if (ok) score++;
        const fb = document.getElementById('fb' + i);
        fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
        fb.textContent = ok ? '✔ إجابة صح' : '✘ الإجابة الصح: ' + q.options[q.correctIndex];
        const ex = document.getElementById('ex' + i);
        ex.classList.add('show');
        ex.innerHTML = '<b>💡 ليه؟</b> ' + (q.explanation || '') + (q.page ? ` <span class="page-chip">ص ${q.page}</span>` : '');
    });
    const pct = Math.round(score / cards.length * 100);
    const msg = pct === 100 ? '🎉 كاملة! برافو' : pct >= 80 ? '👏 ممتاز' : pct >= 60 ? '💪 كويس، راجعي الغلط' : '📖 راجعي الشرح تاني';
    document.getElementById('quiz-score').textContent = `نتيجتك: ${score} من ${cards.length} (${pct}%) — ${msg}`;
    document.getElementById('quiz-score').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/* ---------- المظهر ---------- */
const SUN = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 7a5 5 0 100 10 5 5 0 000-10zM2 13h2a1 1 0 100-2H2a1 1 0 100 2zm18 0h2a1 1 0 100-2h-2a1 1 0 100 2zM11 2v2a1 1 0 102 0V2a1 1 0 10-2 0zm0 18v2a1 1 0 102 0v-2a1 1 0 10-2 0zM5.99 4.58a1 1 0 00-1.41 1.41l1.06 1.06a1 1 0 001.41-1.41L5.99 4.58zm12.37 12.37a1 1 0 00-1.41 1.41l1.06 1.06a1 1 0 001.41-1.41l-1.06-1.06zm1.06-12.37l-1.06 1.06a1 1 0 001.41 1.41l1.06-1.06a1 1 0 00-1.41-1.41zM7.05 18.36l-1.06 1.06a1 1 0 001.41 1.41l1.06-1.06a1 1 0 00-1.41-1.41z"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>';
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    document.getElementById('theme-icon').innerHTML = document.body.classList.contains('dark-mode') ? MOON : SUN;
}

/* ---------- البداية ---------- */
function boot() {
    createStars();
    buildNav();
    document.getElementById('theme-icon').innerHTML = SUN;
    let last = 1;
    try { last = parseInt(localStorage.getItem(STORE_CH) || '1', 10) || 1; } catch (e) {}
    loadChapter(CHAPTERS.some(c => c.num === last) ? last : CHAPTERS[0].num);
}
document.addEventListener('DOMContentLoaded', boot);
