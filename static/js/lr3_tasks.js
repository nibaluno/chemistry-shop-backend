(function () {
    'use strict';

    //ЗАДАНИЕ 4
    const STORAGE_KEY_T4 = 'himtorg_lr3_task4_checkboxes_v10';

    function initTask4CheckboxGenerator() {
        const container = document.getElementById('generated-elements-container');
        if (!container) return;
        let items = [];
       
        try { items = JSON.parse(localStorage.getItem(STORAGE_KEY_T4)) || []; } catch (e) {}
        if (!Array.isArray(items) || !items.length) {
            items = [{ id: 'cb_1', name: 'eco_option', value: 'yes', checked: true, required: true, disabled: false, del: false }];
        }

        const save = () => { try { localStorage.setItem(STORAGE_KEY_T4, JSON.stringify(items)); } catch (e) {} };
        const codeStr = (it) => `<input type="checkbox"${it.name ? ` name="${it.name}"` : ''}${it.value ? ` value="${it.value}"` : ''}${it.checked ? ' checked' : ''}${it.required ? ' required' : ''}${it.disabled ? ' disabled' : ''}>`;

        const render = () => {
            container.innerHTML = items.length ? '' : '<p class="muted-hint">Список пуст. Отметьте флажок генерации выше.</p>';

            items.forEach((it, idx) => {
                const card = document.createElement('div');
                card.className = 'gen-element-card';
                card.innerHTML = `
                    <div class="gen-preview-row">
                        <div class="gen-live-wrap">
                            <span class="gen-index-badge">#${idx + 1}</span>
                            <label class="gen-live-checkbox-label">
                                <input type="checkbox" class="live-cb" name="${it.name}" value="${it.value}" ${it.checked ? 'checked' : ''} ${it.required ? 'required' : ''} ${it.disabled ? 'disabled' : ''}>
                                <span class="live-title"> Флажок (${it.name || 'без имени'} = ${it.value || '""'})</span>
                            </label>
                            <code class="gen-code-preview">${codeStr(it).replace(/</g, '&lt;')}</code>
                        </div>
                        <div class="gen-delete-controls">
                            <label class="checkbox-inline"><input type="checkbox" class="del-mark" ${it.del ? 'checked' : ''}><span>Выбрать</span></label>
                            <button type="button" class="btn btn-danger single-del">Удалить</button>
                        </div>
                    </div>
                    <div class="gen-attrs-grid">
                        <label><span>Атрибут <code>name</code>:</span><input type="text" class="attr-name" value="${it.name}"></label>
                        <label><span>Атрибут <code>value</code>:</span><input type="text" class="attr-val" value="${it.value}"></label>
                        <label class="checkbox-inline"><input type="checkbox" class="attr-chk" ${it.checked ? 'checked' : ''}><span><code>checked</code></span></label>
                        <label class="checkbox-inline"><input type="checkbox" class="attr-req" ${it.required ? 'checked' : ''}><span><code>required</code></span></label>
                        <label class="checkbox-inline"><input type="checkbox" class="attr-dis" ${it.disabled ? 'checked' : ''}><span><code>disabled</code></span></label>
                    </div>`;

                const liveCb = card.querySelector('.live-cb');
                const liveTitle = card.querySelector('.live-title');
                const codeEl = card.querySelector('.gen-code-preview');

                const sync = () => {
                    liveCb.name = it.name; liveCb.value = it.value;
                    liveCb.checked = it.checked; liveCb.required = it.required; liveCb.disabled = it.disabled;
                    liveTitle.textContent = ` Флажок (${it.name || 'без имени'} = ${it.value || '""'})`;
                    codeEl.textContent = codeStr(it);
                    save();
                };

                liveCb.addEventListener('change', () => { it.checked = liveCb.checked; card.querySelector('.attr-chk').checked = it.checked; sync(); });
                card.querySelector('.attr-name').addEventListener('input', (e) => { it.name = e.target.value.trim(); sync(); });
                card.querySelector('.attr-val').addEventListener('input', (e) => { it.value = e.target.value; sync(); });
                card.querySelector('.attr-chk').addEventListener('change', (e) => { it.checked = e.target.checked; sync(); });
                card.querySelector('.attr-req').addEventListener('change', (e) => { it.required = e.target.checked; sync(); });
                card.querySelector('.attr-dis').addEventListener('change', (e) => { it.disabled = e.target.checked; sync(); });
                card.querySelector('.del-mark').addEventListener('change', (e) => { it.del = e.target.checked; save(); });
                card.querySelector('.single-del').addEventListener('click', () => { items = items.filter((x) => x.id !== it.id); save(); render(); });
                container.appendChild(card);
            });
        };

        const addItem = () => {
            const n = items.length + 1;
            items.push({ id: `cb_${Date.now()}_${n}`, name: `checkbox_v10_${n}`, value: `val_${n}`, checked: false, required: false, disabled: false, del: false });
            save(); render();
        };

        document.getElementById('spawn-checkbox-trigger')?.addEventListener('change', (e) => {
            if (e.target.checked) { addItem(); setTimeout(() => { e.target.checked = false; }, 200); }
        });
        document.getElementById('add-checkbox-element-btn')?.addEventListener('click', addItem);
        document.getElementById('delete-selected-elements-btn')?.addEventListener('click', () => { items = items.filter((x) => !x.del); save(); render(); });
        document.getElementById('clear-all-elements-btn')?.addEventListener('click', () => { items = []; save(); render(); });
        save(); render();
    }


    //ЗАДАНИЕ 7: 
    function initTask7BirthdateChecker() {
        const inp = document.getElementById('birthdate-input');
        const box = document.getElementById('birthdate-result-box');
        if (!box) return;
        const days = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];

        const check = (str) => {
            const parts = (str || '').split('-').map(Number);
            const d = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
            const now = new Date();
            if (parts.length !== 3 || isNaN(d.getTime()) || d > now) {
                box.className = 'task-output-box is-invalid';
                box.textContent = '⚠️ Укажите корректную дату рождения (ГГГГ-ММ-ДД) не в будущем.';
                return;
            }
            let age = now.getFullYear() - d.getFullYear();
            if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) age--;
            const dayName = days[d.getDay()];

            if (age >= 18) {
                box.className = 'task-output-box is-valid';
                box.innerHTML = `✅ <strong>Совершеннолетний пользователь:</strong> полных лет — <strong>${age}</strong>. День недели вашего рождения (${d.toLocaleDateString('ru-RU')}): <strong>${dayName}</strong>.`;
            } else {
                window.alert(`Внимание! Вам ${age} лет. Для использования сайта несовершеннолетним необходимо разрешение родителей!`);
                box.className = 'task-output-box is-invalid';
                box.innerHTML = `⚠️ <strong>Несовершеннолетний (${age} лет).</strong> Выведен alert о необходимости разрешения родителей.`;
            }
        };

        document.getElementById('check-birthdate-btn')?.addEventListener('click', () => check(inp?.value));
        document.getElementById('prompt-birthdate-btn')?.addEventListener('click', () => {
            const val = window.prompt('Введите дату рождения (ГГГГ-ММ-ДД):', inp?.value || '2009-05-15');
            if (val !== null) { if (inp) inp.value = val.trim(); check(val.trim()); }
        });
    }

    
     // ЗАДАНИЕ 8 
    function calcCourseMaleStats(list) {
        const stats = { 1: { t: 0, m: 0 }, 2: { t: 0, m: 0 }, 3: { t: 0, m: 0 }, 4: { t: 0, m: 0 }, 5: { t: 0, m: 0 } };
        list.forEach((st) => {
            const c = st.getCourse();
            stats[c].t++;
            if (st.isMale()) stats[c].m++;
        });
        let bestCourse = 1, maxPct = -1, parts = [];
        for (let c = 1; c <= 5; c++) {
            const pct = stats[c].t ? (stats[c].m / stats[c].t) * 100 : 0;
            if (stats[c].t && pct > maxPct) { maxPct = pct; bestCourse = c; }
            parts.push(`${c} курс: ${stats[c].m}/${stats[c].t} (${pct.toFixed(1)}%)`);
        }
        return { bestCourse, maxPct, summary: parts.join(' | ') };
    }

    function renderStudentsTable(list, tbody, tag) {
        if (!tbody) return;
        tbody.innerHTML = list.map((s, i) => `
            <tr>
                <td>${i + 1}</td>
                <td><strong>${s.getFullName()}</strong></td>
                <td>${s.getGender()}</td>
                <td>${s.getAge()} лет</td>
                <td>${s.getCourse()} курс</td>
                <td><code>${tag}</code></td>
            </tr>`).join('');
    }


    function PersonProto(ln, fn, pt, gender, age) {
        this._ln = ln; this._fn = fn; this._pt = pt;
        this._gender = gender === 'женский' ? 'женский' : 'мужской';
        this.setAge(age);
    }
    PersonProto.prototype.getFullName = function () { return `${this._ln} ${this._fn} ${this._pt}`; };
    PersonProto.prototype.setFullName = function (ln, fn, pt) { this._ln = ln; this._fn = fn; this._pt = pt; };
    PersonProto.prototype.getGender = function () { return this._gender; };
    PersonProto.prototype.getAge = function () { return this._age; };
    PersonProto.prototype.setAge = function (a) { this._age = Math.max(16, Math.min(35, parseInt(a, 10) || 18)); };
    PersonProto.prototype.isMale = function () { return this._gender === 'мужской'; };

    function StudentProto(ln, fn, pt, gender, age, course) {
        PersonProto.call(this, ln, fn, pt, gender, age);
        this.setCourse(course);
    }

    StudentProto.prototype = Object.create(PersonProto.prototype);
    StudentProto.prototype.constructor = StudentProto;


    StudentProto.prototype.getCourse = function () { return this._course; };
    StudentProto.prototype.setCourse = function (c) { this._course = Math.max(1, Math.min(5, parseInt(c, 10) || 1)); };
    StudentProto.prototype.addFromForm = function (list) {
        const el = (id) => document.getElementById(id)?.value.trim();
        const st = new StudentProto(el('st-last-name') || 'Орлов', el('st-first-name') || 'Максим', el('st-patronymic') || 'Игоревич', el('st-gender'), el('st-age'), el('st-course'));
        list.push(st); return st;
    };
    StudentProto.prototype.renderAllObjects = function (list, tbody) { renderStudentsTable(list, tbody, 'StudentProto (prototype)'); };
    StudentProto.prototype.renderResult = function (list, out) {
        const res = calcCourseMaleStats(list);
        out.innerHTML = `<p><strong>Стиль:</strong> Прототипное наследование</p><p>🏆 <strong>Наибольший процент мужчин:</strong> <strong>${res.bestCourse} курс (${res.maxPct.toFixed(1)}%)</strong></p><p>${res.summary}</p>`;
    };



    class PersonES6 {
        constructor(ln, fn, pt, gender, age) {
            this._ln = ln; this._fn = fn; this._pt = pt;
            this._gender = gender === 'женский' ? 'женский' : 'мужской';
            this.age = age;
        }
        get fullName() { return `${this._ln} ${this._fn} ${this._pt}`; }
        set fullName(v) { [this._ln, this._fn, this._pt] = String(v).split(/\s+/); }
        get age() { return this._age; }
        set age(a) { this._age = Math.max(16, Math.min(35, parseInt(a, 10) || 18)); }
        isMale() { return this._gender === 'мужской'; }
        getFullName() { return this.fullName; }
        getGender() { return this._gender; }
        getAge() { return this.age; }
    }

    class StudentES6 extends PersonES6 {
        constructor(ln, fn, pt, gender, age, course) { super(ln, fn, pt, gender, age); this.course = course; }
        get course() { return this._course; }
        set course(c) { this._course = Math.max(1, Math.min(5, parseInt(c, 10) || 1)); }
        getCourse() { return this.course; }
        addFromForm(list) {
            const el = (id) => document.getElementById(id)?.value.trim();
            const st = new StudentES6(el('st-last-name') || 'Орлов', el('st-first-name') || 'Максим', el('st-patronymic') || 'Игоревич', el('st-gender'), el('st-age'), el('st-course'));
            list.push(st); return st;
        }
        renderAllObjects(list, tbody) { renderStudentsTable(list, tbody, 'StudentES6 (class / extends)'); }
        renderResult(list, out) {
            const res = calcCourseMaleStats(list);
            out.innerHTML = `<p><strong>Стиль:</strong> Конструкция class / extends</p><p>🏆 <strong>Наибольший процент мужчин:</strong> <strong>${res.bestCourse} курс (${res.maxPct.toFixed(1)}%)</strong></p><p>${res.summary}</p>`;
        }
    }

    function initTask8StudentsOOP() {
        const tbody = document.getElementById('students-table-body');
        const out = document.getElementById('students-result-output');
        const sel = document.getElementById('oop-mode-select');
        const badge = document.getElementById('oop-mode-badge');
        if (!tbody || !out) return;

        const seed = [
            ['Александров', 'Артём', 'Сергеевич', 'мужской', 18, 1],
            ['Белова', 'Дарья', 'Викторовна', 'женский', 18, 1],
            ['Васильев', 'Илья', 'Андреевич', 'мужской', 19, 2],
            ['Громова', 'Алина', 'Павловна', 'женский', 19, 2],
            ['Данилова', 'София', 'Игоревна', 'женский', 20, 2],
            ['Ермаков', 'Кирилл', 'Дмитриевич', 'мужской', 20, 3],
            ['Жуков', 'Роман', 'Олегович', 'мужской', 21, 3],
            ['Зайцев', 'Матвей', 'Николаевич', 'мужской', 21, 3],
            ['Калинина', 'Полина', 'Алексеевна', 'женский', 21, 3],
            ['Лазарев', 'Денис', 'Владимирович', 'мужской', 22, 4],
            ['Макарова', 'Вероника', 'Сергеевна', 'женский', 22, 4],
            ['Никитин', 'Тимур', 'Евгеньевич', 'мужской', 23, 5]
        ];
        let raw = seed.slice();
        const build = () => {
            const isProto = sel?.value === 'proto';
            const Cls = isProto ? StudentProto : StudentES6;
            const list = raw.map((r) => new Cls(...r));
            const ctrl = list[0] || new Cls(...seed[0]);
            ctrl.renderAllObjects(list, tbody);
            ctrl.renderResult(list, out);
            if (badge) badge.textContent = isProto ? 'Активен: Прототипы' : 'Активен: class / extends';
            return { ctrl, list };
        };

        sel?.addEventListener('change', build);
        document.getElementById('st-add-btn')?.addEventListener('click', () => {
            const { ctrl, list } = build();
            const added = ctrl.addFromForm(list);
            const [ln, fn, pt] = added.getFullName().split(/\s+/);
            raw.push([ln, fn, pt, added.getGender(), added.getAge(), added.getCourse()]);
            build();
        });
        document.getElementById('st-calc-btn')?.addEventListener('click', build);
        document.getElementById('st-reset-btn')?.addEventListener('click', () => { raw = seed.slice(); build(); });
        build();
    }

  
     // ЗАДАНИЕ 9
    function initTask9WebAPIs() {
        const spStatus = document.getElementById('speech-status');
        document.getElementById('speech-speak-btn')?.addEventListener('click', () => {
            if (!('speechSynthesis' in window)) return;
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(document.getElementById('speech-text-input')?.value || 'ХимТорг');
            u.lang = 'ru-RU';
            u.rate = parseFloat(document.getElementById('speech-rate')?.value || '1');
            u.pitch = parseFloat(document.getElementById('speech-pitch')?.value || '1');
            u.onstart = () => { if (spStatus) spStatus.textContent = '🔊 Озвучивание…'; };
            u.onend = () => { if (spStatus) spStatus.textContent = '✅ Завершено.'; };
            window.speechSynthesis.speak(u);
        });
        document.getElementById('speech-stop-btn')?.addEventListener('click', () => window.speechSynthesis?.cancel());

        const geoOut = document.getElementById('geo-output');
        document.getElementById('geo-locate-btn')?.addEventListener('click', () => {
            if (!navigator.geolocation || !geoOut) return;
            geoOut.textContent = '⏳ Запрос координат…';
            navigator.geolocation.getCurrentPosition(
                (p) => {
                    const lat = p.coords.latitude.toFixed(5), lon = p.coords.longitude.toFixed(5);
                    geoOut.innerHTML = `✅ Широта: <code>${lat}°</code>, Долгота: <code>${lon}°</code> (±${Math.round(p.coords.accuracy)} м) — <a href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=15/${lat}/${lon}" target="_blank">Карта ↗</a>`;
                },
                (err) => { geoOut.innerHTML = `⚠️ Геопозиция недоступна (${err.message}). Координаты склада в Минске: <code>53.9045° N, 27.5615° E</code>`; }
            );
        });

        const batOut = document.getElementById('battery-output');
        const checkBat = () => {
            if (!batOut) return;
            if (navigator.getBattery) {
                navigator.getBattery().then((b) => {
                    const pct = Math.round(b.level * 100);
                    batOut.innerHTML = `Заряд: <strong>${pct}%</strong> (${b.charging ? '⚡ Заряжается' : '🔋 От батареи'})<br><progress value="${pct}" max="100" style="width:100%"></progress>`;
                });
            } else {
                batOut.innerHTML = `Battery API скрыт браузером. Ядер CPU: <strong>${navigator.hardwareConcurrency || 4}</strong>, сеть: <strong>${navigator.onLine ? 'Online' : 'Offline'}</strong>.`;
            }
        };
        document.getElementById('battery-check-btn')?.addEventListener('click', checkBat);
        checkBat();
    }

  
     // ЗАДАНИЕ 10 
    function initTask10ChartJs() {
        const canvas = document.getElementById('taylor-series-chart');
        const tbody = document.getElementById('taylor-series-tbody');
        if (!canvas || !tbody) return;
        let chart = null, timer = null;

        const computeData = () => {
            let xMin = Math.max(-0.9, parseFloat(document.getElementById('series-x-start')?.value) || -0.75);
            let xMax = Math.min(0.9, parseFloat(document.getElementById('series-x-end')?.value) || 0.75);
            let step = Math.max(0.02, parseFloat(document.getElementById('series-x-step')?.value) || 0.15);
            let eps = Math.max(1e-6, parseFloat(document.getElementById('series-eps')?.value) || 0.01);
            const pts = [];
            for (let x = xMin; x <= xMax + 1e-9; x += step) {
                const cx = Math.round(x * 1000) / 1000;
                let sum = 0, term = 1, n = 0;
                while (n < 500) {
                    sum += term; n++; term *= cx;
                    if (Math.abs(term) <= eps) { sum += term; n++; break; }
                }
                pts.push({ x: cx, n, fx: sum, mathFx: 1 / (1 - cx), eps });
            }
            return pts;
        };

        const render = (animate) => {
            if (timer) { clearInterval(timer); timer = null; }
            const pts = computeData();
            tbody.innerHTML = pts.map((p) => `<tr><td>${p.x.toFixed(3)}</td><td>${p.n}</td><td>${p.fx.toFixed(6)}</td><td>${p.mathFx.toFixed(6)}</td><td>${p.eps}</td></tr>`).join('');
            if (!window.Chart) return;
            if (chart) chart.destroy();

            const labels = pts.map((p) => p.x.toFixed(2));
            const sData = pts.map((p) => Number(p.fx.toFixed(6)));
            const mData = pts.map((p) => Number(p.mathFx.toFixed(6)));

            chart = new window.Chart(canvas.getContext('2d'), {
                type: 'line',
                data: {
                    labels: animate ? [] : labels,
                    datasets: [

                        { label: 'F(x) — Разложение в ряд Σ x^n', data: animate ? [] : sData, borderColor: 'rgba(255,111,0,0.75)', backgroundColor: 'rgba(255,111,0,0.18)', borderWidth: 5, pointRadius: 5, pointBackgroundColor: '#ff6f00', tension: 0.25, order: 2 },
                        { label: 'Math F(x) = 1 / (1 - x)', data: animate ? [] : mData, borderColor: '#1565c0', borderDash: [8, 5], borderWidth: 2.5, pointRadius: 3, pointBackgroundColor: '#1565c0', tension: 0.25, order: 1 }
                    ]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: { display: true, text: 'Вариант 10: F(x) = 1 / (1 - x) = Σ x^n (|x| < 1)' },
                        subtitle: { display: true, text: 'Аннотация: F(0) = 1.000000 — пересечение с осью OY' },
                        legend: { display: true, position: 'top' },
                        annotation: {
                            annotations: {
                                refLine: { type: 'line', yMin: 1, yMax: 1, borderColor: 'rgba(46,125,50,0.6)', borderWidth: 1.5, borderDash: [4, 4], label: { display: true, content: 'F(0) = 1' } }
                            }
                        }
                    },
                    scales: {
                        x: { title: { display: true, text: 'x (|x| < 1)' } },
                        y: { title: { display: true, text: 'F(x) / Math F(x)' } }
                    }
                }
            });

            if (animate) {
                let i = 0;
                timer = setInterval(() => {
                    if (i >= labels.length) { clearInterval(timer); return; }
                    chart.data.labels.push(labels[i]);
                    chart.data.datasets[0].data.push(sData[i]);
                    chart.data.datasets[1].data.push(mData[i]);
                    chart.update(); i++;
                }, 160);
            }
        };

        document.getElementById('build-chart-btn')?.addEventListener('click', () => render(false));
        document.getElementById('animate-chart-btn')?.addEventListener('click', () => render(true));
        document.getElementById('save-chart-btn')?.addEventListener('click', () => {
            const a = document.createElement('a');
            a.download = 'chart_variant10_1_minus_x.png';
            a.href = canvas.toDataURL('image/png');
            a.click();
        });
        render(false);
    }

  
     // ЗАДАНИЕ 11 
    function initTask11BubblesCanvas() {
        const c = document.getElementById('bubbles-anim-canvas');
        if (!c) return;
        const ctx = c.getContext('2d');
        let run = true, speed = 1;
        const makeBubble = (x = Math.random() * c.width, y = c.height + 20) => ({
            x, y, r: 8 + Math.random() * 20, vy: -(0.8 + Math.random() * 1.6), phase: Math.random() * 6.28
        });
        const bubbles = Array.from({ length: 24 }, () => makeBubble(Math.random() * c.width, Math.random() * c.height));

        const loop = () => {
            if (run) {
                const g = ctx.createLinearGradient(0, 0, c.width, c.height);
                g.addColorStop(0, '#0d47a1'); g.addColorStop(1, '#1b5e20');
                ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height);
                ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Roboto, sans-serif';
                ctx.fillText('🫧 Активная пена «ХимТорг» (кликните по холсту для залпа пузырей)', 16, 26);

                bubbles.forEach((b) => {
                    b.phase += 0.04 * speed; b.y += b.vy * speed; b.x += Math.sin(b.phase) * 0.6 * speed;
                    if (b.y + b.r < 0) { b.y = c.height + b.r; b.x = Math.random() * c.width; }
                    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
                    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
                    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.stroke();
                });
            }
            requestAnimationFrame(loop);
        };
        c.addEventListener('click', (e) => {
            const r = c.getBoundingClientRect();
            for (let i = 0; i < 6; i++) bubbles.push(makeBubble((e.clientX - r.left) * (c.width / r.width), (e.clientY - r.top) * (c.height / r.height)));
        });
        document.getElementById('bubbles-toggle-btn')?.addEventListener('click', (e) => { run = !run; e.target.textContent = run ? '⏸ Пауза анимации' : '▶ Продолжить'; });
        document.getElementById('bubbles-burst-btn')?.addEventListener('click', () => { for (let i = 0; i < 8; i++) bubbles.push(makeBubble()); });
        document.getElementById('bubbles-speed-btn')?.addEventListener('click', (e) => { speed = speed === 1 ? 2.2 : 1; e.target.textContent = speed === 1 ? '⚡ Ускорить (x2)' : '🐢 Скорость x1'; });
        requestAnimationFrame(loop);
    }

    
    document.addEventListener('DOMContentLoaded', () => {
        initTask4CheckboxGenerator();
        initTask7BirthdateChecker();
        initTask8StudentsOOP();
        initTask9WebAPIs();
        initTask10ChartJs();
        initTask11BubblesCanvas();
    });
})();
