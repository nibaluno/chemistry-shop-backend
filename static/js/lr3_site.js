// IIFE — немедленно вызываемая функция 
(function () {

    'use strict';

    window.HimtorgPreloader = {

        show: function (message, durationMs, callback) {

            var loader = document.getElementById('contacts-table-preloader') || document.getElementById('global-preloader');
            var msgEl = document.getElementById('contacts-preloader-msg') || document.getElementById('global-preloader-text');

            if (loader) {
                if (msgEl && message) msgEl.textContent = message;
                loader.hidden = false;
            }

            setTimeout(function () {
                if (loader) loader.hidden = true;
                if (typeof callback === 'function') callback();
            }, typeof durationMs === 'number' ? durationMs : 300);
        }
    };

    /* --- ЗАДАНИЕ 2 --- */
    function initThemeSwitcher() {
        var cb = document.getElementById('theme-toggle-checkbox');
        var lbl = document.getElementById('theme-toggle-label');
        
        function applyTheme(theme) {
            document.documentElement.setAttribute('data-theme', theme);

            try { localStorage.setItem('himtorg_theme', theme); } catch (e) {}
            if (cb) cb.checked = (theme === 'dark');

            if (lbl) lbl.textContent = (theme === 'dark') ? '🌙 Тёмная' : '☀️ Светлая';
        }
        var saved = 'light';
        try { saved = localStorage.getItem('himtorg_theme') || 'light'; } catch (e) {}
        applyTheme(saved === 'dark' ? 'dark' : 'light');
        if (cb) cb.addEventListener('change', function () { applyTheme(cb.checked ? 'dark' : 'light'); });
    }

    /* --- ЗАДАНИЕ 1 --- */
    class BannerSlider {
        constructor(selector, options = {}) {
            this.container = document.querySelector(selector);
            if (!this.container) return;
            this.slides = Array.from(this.container.querySelectorAll('.js-slide'));
            this.prevBtn = this.container.querySelector('.js-slider-prev');
            this.nextBtn = this.container.querySelector('.js-slider-next');
            this.counterEl = this.container.querySelector('.js-slider-counter');
            this.paginationEl = this.container.querySelector('.js-slider-pagination');
            this.viewport = this.container.querySelector('.js-slider-viewport');
            this.currentIndex = 0;
            this.timerId = null;
            this.isHovered = false;

            this.setOptions(options);
            ////

            if (this.prevBtn) this.prevBtn.addEventListener('click', (e) => { e.preventDefault(); this.goTo(this.currentIndex - 1); });
            if (this.nextBtn) this.nextBtn.addEventListener('click', (e) => { e.preventDefault(); this.goTo(this.currentIndex + 1); });
          
          
            // при наведении мыши 
            if (this.viewport) {
                this.viewport.addEventListener('mouseenter', () => { this.isHovered = true; if (this.auto && this.stopMouseHover) this.stopAuto(); });
                this.viewport.addEventListener('mouseleave', () => { this.isHovered = false; if (this.auto && this.stopMouseHover) this.startAuto(); });
            }
            this.render();
            this.startAuto();
        }



        setOptions(opts = {}) {
            this.loop = opts.loop !== undefined ? Boolean(opts.loop) : true;
            this.navs = opts.navs !== undefined ? Boolean(opts.navs) : true;
            this.pags = opts.pags !== undefined ? Boolean(opts.pags) : true;
            this.auto = opts.auto !== undefined ? Boolean(opts.auto) : true;
            this.stopMouseHover = opts.stopMouseHover !== undefined ? Boolean(opts.stopMouseHover) : true;
            var d = Number(opts.delay);
            this.delay = (!isNaN(d) && d > 0) ? d : 5;
        }

        // перелистывание по кругу
        goTo(index) {
            var total = this.slides.length;
            if (!total) return;
            if (index >= total) this.currentIndex = this.loop ? 0 : total - 1;
            else if (index < 0) this.currentIndex = this.loop ? total - 1 : 0;
            else this.currentIndex = index;
            this.render();
            this.startAuto();
        }

        render() {
            var total = this.slides.length;
            this.slides.forEach((s, i) => s.classList.toggle('active', i === this.currentIndex));
            if (this.counterEl) this.counterEl.textContent = (this.currentIndex + 1) + ' / ' + total; // 1 / 3
           
            // 3. Параметр navs — вывод или отключение стрелочек
            if (this.prevBtn && this.nextBtn) {
                var disp = this.navs ? 'flex' : 'none';

                this.prevBtn.style.display = disp;
                this.nextBtn.style.display = disp;

                this.prevBtn.disabled = (!this.loop && this.currentIndex === 0);
                this.nextBtn.disabled = (!this.loop && this.currentIndex === total - 1);
            }
            // 4. Параметр pags — вывод или отключение пагинации + клик по точке
            if (this.paginationEl) {
                this.paginationEl.innerHTML = '';
                this.paginationEl.style.display = this.pags ? 'flex' : 'none';
                if (this.pags) {
                    this.slides.forEach((_, idx) => {
                        var dot = document.createElement('button');
                        dot.type = 'button';
                        dot.className = 'js-slider-dot' + (idx === this.currentIndex ? ' active' : '');
                        dot.setAttribute('aria-label', 'Слайд ' + (idx + 1));
                        
                        dot.addEventListener('click', () => this.goTo(idx));
                        this.paginationEl.appendChild(dot);
                    });
                }
            }
        }

        // Запуск и остановка автопереключения
        stopAuto() {
            if (this.timerId) {
                clearInterval(this.timerId);
                this.timerId = null;
            }
        }

        startAuto() {
            this.stopAuto();
            if (!this.auto || (this.stopMouseHover && this.isHovered)) return;
            this.timerId = setInterval(() => {
                if (!this.loop && this.currentIndex >= this.slides.length - 1) {
                    this.stopAuto();
                    return;
                }
                this.goTo(this.currentIndex + 1);
            }, this.delay * 1000);
        }

        updateConfig(opts) {
            this.setOptions(opts);
            this.render();
            this.startAuto();
        }
    }

    function initHomeSlider() {
        if (!document.getElementById('js-banner-slider')) return;
        var el = (id) => document.getElementById(id);
        var cfg = { loop: true, navs: true, pags: true, auto: true, stopMouseHover: true, delay: 5 };
        try {
            var raw = localStorage.getItem('himtorg_slider_config');
            if (raw) cfg = Object.assign(cfg, JSON.parse(raw));
        } catch (e) {}

        if (el('slider-opt-delay')) el('slider-opt-delay').value = cfg.delay;
        ['loop', 'navs', 'pags', 'auto'].forEach((k) => {
            if (el('slider-opt-' + k)) el('slider-opt-' + k).checked = cfg[k];
        });
        if (el('slider-opt-hover')) el('slider-opt-hover').checked = cfg.stopMouseHover;

        var slider = new BannerSlider('#js-banner-slider', cfg);
        
        
        var apply = () => {
            var d = Number(el('slider-opt-delay')?.value);
            var opts = {
                delay: (!isNaN(d) && d > 0) ? d : 5,
                loop: el('slider-opt-loop')?.checked ?? true,
                navs: el('slider-opt-navs')?.checked ?? true,
                pags: el('slider-opt-pags')?.checked ?? true,
                auto: el('slider-opt-auto')?.checked ?? true,
                stopMouseHover: el('slider-opt-hover')?.checked ?? true
            };

            //Изменение параметров через форму администратора
            slider.updateConfig(opts);
            try {
                localStorage.setItem('himtorg_slider_config', JSON.stringify(opts));
            } catch (e) {}
            if (el('slider-status-msg')) {
                el('slider-status-msg').textContent = 'Настройки применены (интервал: ' + opts.delay + ' сек.)';
            }
        };

        el('slider-apply-btn')?.addEventListener('click', apply);
        
        ['delay', 'loop', 'navs', 'pags', 'auto', 'hover'].forEach((k) => {
            el('slider-opt-' + k)?.addEventListener('change', apply);
        });
    }

    /* --- ЗАДАНИЕ 6 --- */
    function initProductCardsTilt() {
        document.querySelectorAll('.tilt-card').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                var r = card.getBoundingClientRect();
                var rx = (((e.clientY - r.top) - r.height / 2) / (r.height / 2)) * -10;
                var ry = (((e.clientX - r.left) - r.width / 2) / (r.width / 2)) * 10;
                card.style.transform = `perspective(800px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.03,1.03,1.03)`;
                card.style.boxShadow = `${(-ry * 1.2).toFixed(1)}px ${(rx * 1.2 + 10).toFixed(1)}px 24px rgba(21,101,192,0.25)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
                card.style.boxShadow = '';
            });
        });
    }

    /* --- ЗАДАНИЕ 5: Клиентская пагинация в каталоге товаров --- */
    function initCatalogPagination() {
        var grid = document.getElementById('catalog-products-grid');
        var nav = document.getElementById('catalog-pagination-nav');
        var sel = document.getElementById('catalog-page-size');
        var sum = document.getElementById('catalog-pagination-summary');
        if (!grid || !nav) return;

        var items = Array.from(grid.querySelectorAll('.catalog-paginated-item'));
        if (!items.length) return;
        var currentPage = 1, pageSize = parseInt(sel?.value || '3', 10) || 3;

        function renderCatalogPage() {
            var totalPages = Math.max(1, Math.ceil(items.length / pageSize));
            currentPage = Math.max(1, Math.min(currentPage, totalPages));
            var start = (currentPage - 1) * pageSize, end = start + pageSize;
            items.forEach((it, idx) => { it.style.display = (idx >= start && idx < end) ? '' : 'none'; });
            if (sum) sum.textContent = `Показаны товары ${start + 1}–${Math.min(end, items.length)} из ${items.length} (стр. ${currentPage}/${totalPages})`;
            nav.innerHTML = '';
            var addBtn = (txt, p, dis, act) => {
                var b = document.createElement('button');
                b.type = 'button';
                b.className = 'btn pagination-btn' + (act ? ' btn-primary active' : '');
                b.textContent = txt;
                b.disabled = dis;
                b.addEventListener('click', () => { currentPage = p; renderCatalogPage(); });
                nav.appendChild(b);
            };
            addBtn('« Назад', currentPage - 1, currentPage === 1, false);
            for (var p = 1; p <= totalPages; p++) addBtn(String(p), p, false, p === currentPage);
            addBtn('Вперёд »', currentPage + 1, currentPage === totalPages, false);
        }
        sel?.addEventListener('change', () => { pageSize = parseInt(sel.value, 10) || 3; currentPage = 1; renderCatalogPage(); });
        renderCatalogPage();
    }

    /* --- ЗАДАНИЕ 11 --- */
    function initScrollBasketAnimation() {
        var stage = document.getElementById('scroll-basket-stage');
        if (!stage) return;
        var items = Array.from(stage.querySelectorAll('.falling-chem-item'));
        var lbl = document.getElementById('chem-basket-progress');
        var basket = document.getElementById('chem-basket');

        function updatePositions() {
            var rect = stage.getBoundingClientRect();

            var winH = window.innerHeight || document.documentElement.clientHeight;

            var p = Math.max(0, Math.min(1, (winH * 0.88 - rect.top) / (winH * 0.66)));

            items.forEach((item, i) => {
                var d = i * 0.08;
                var lp = Math.max(0, Math.min(1, (p - d) / (1 - d * 0.8)));
                var sx = parseFloat(item.getAttribute('data-start-x')) || 15, sy = parseFloat(item.getAttribute('data-start-y')) || 10;
                var ex = parseFloat(item.getAttribute('data-end-x')) || 45, ey = parseFloat(item.getAttribute('data-end-y')) || 185;
                var rot = (parseFloat(item.getAttribute('data-rot')) || 15) * Math.sin(lp * Math.PI);
                item.style.left = (sx + (ex - sx) * lp) + '%';
                item.style.top = (sy + (ey - sy) * lp * lp) + 'px';
                item.style.transform = `translateX(-50%) rotate(${rot.toFixed(1)}deg) scale(${(1 - 0.18 * lp).toFixed(2)})`;
            });
            if (lbl) lbl.textContent = 'Наполнение: ' + Math.round(p * 100) + '%';
            if (basket) basket.style.transform = `translateX(-50%) scale(${(1 + 0.05 * Math.sin(p * Math.PI)).toFixed(3)})`;
        }
      
        window.addEventListener('scroll', updatePositions, { passive: true });
        window.addEventListener('resize', updatePositions);
        updatePositions();
    }

  
    // ЗАДАНИЕ 3
    function validateContactUrlAndPhone(urlValue, phoneValue) {

        var urlRegex = /^https?:\/\/[^\s/$.?#].[^\s]*\.(php|html)$/i;
        var phoneRegex = /^(?:\+375|8)\s*\(?\d{2,3}\)?\s*\d{3}[\s-]?\d{2}[\s-]?\d{2}$/;

        var isUrlValid = urlRegex.test((urlValue || '').trim());
        var isPhoneValid = phoneRegex.test((phoneValue || '').trim());

        var messages = [];
        if ((urlValue || '').trim().length > 0) {
            messages.push(
                isUrlValid
                    ? '✅ URL корректен'
                    : '❌ URL не валиден: должен начинаться с http:// или https:// и заканчиваться на .php или .html'
            );
        } else {
            messages.push('ℹ️ Укажите URL (.php или .html)');
        }
        if ((phoneValue || '').trim().length > 0) {
            messages.push(
                isPhoneValid
                    ? '✅ Номер корректен'
                    : '❌ Номер не валиден: должен начинаться с +375 или 8, код оператора со скобками или без, далее 7 цифр с дефисами или пробелами'
            );
        } else {
            messages.push('ℹ️ Укажите номер (+375 или 8)');
        }
        return {
            isUrlValid: isUrlValid,
            isPhoneValid: isPhoneValid,
            isValid: isUrlValid && isPhoneValid,
            message: messages.join(' | ')
        };
    }

    window.validateContactUrlAndPhone = validateContactUrlAndPhone;

    function initContactsInteractiveTable() {
        var tableBody = document.getElementById('contacts-table-body');
        if (!tableBody) return;

        var filterInput = document.getElementById('contacts-filter-input');
        var filterBtn = document.getElementById('contacts-filter-btn');
        var filterResetBtn = document.getElementById('contacts-filter-reset-btn');
        var toggleAddBtn = document.getElementById('toggle-add-contact-btn');
        var addDropdown = document.getElementById('add-contact-dropdown');
        var awardBtn = document.getElementById('award-contacts-btn');
        var sortStatusEl = document.getElementById('contacts-sort-status');
        var paginationEl = document.getElementById('contacts-pagination');
        var detailsPanel = document.getElementById('contact-row-details');
        var detailsContent = document.getElementById('contact-row-details-content');
        var awardPanel = document.getElementById('contact-award-output');
        var awardText = document.getElementById('contact-award-text');
        var selectAllCheckbox = document.getElementById('select-all-contacts');

        var nameInput = document.getElementById('new-contact-name');
        var urlInput = document.getElementById('new-contact-url');
        var jobInput = document.getElementById('new-contact-job');
        var phoneInput = document.getElementById('new-contact-phone');
        var emailInput = document.getElementById('new-contact-email');
        var submitNewBtn = document.getElementById('submit-new-contact-btn');
        var validationBox = document.getElementById('contact-validation-result');

        var allContacts = [];
        var filteredContacts = [];
        var selectedIds = new Set();
        var currentPage = 1;
        var pageSize = 3;

        var sortField = null;
        var sortDirection = 'asc';

        var columnNamesRu = {
            full_name: 'ФИО',
            job_description: 'Описание выполняемых работ',
            phone: 'Телефон',
            email: 'Почта'
        };

        function loadContactsFromServer() {
            window.HimtorgPreloader.show('Загрузка таблицы Контакты с сервера…', 400, function () {
                fetch('/api/contacts/')
                    .then(function (res) { return res.json(); })
                    .then(function (data) {
                        var raw = data.contacts || data.items || [];
                        allContacts = raw;
                        filteredContacts = allContacts.slice();
                        renderTableAndPagination();
                    })
                    .catch(function () {
                        allContacts = [];
                        filteredContacts = [];
                        renderTableAndPagination();
                    });
            });
        }

        function renderTableAndPagination() {
            var total = filteredContacts.length;
            var totalPages = Math.max(1, Math.ceil(total / pageSize));
            if (currentPage > totalPages) currentPage = totalPages;
            if (currentPage < 1) currentPage = 1;

            var startIdx = (currentPage - 1) * pageSize;
            var pageItems = filteredContacts.slice(startIdx, startIdx + pageSize);

            tableBody.innerHTML = '';

            if (pageItems.length === 0) {
                var emptyTr = document.createElement('tr');
                var emptyTd = document.createElement('td');
                emptyTd.colSpan = 6;
                emptyTd.textContent = 'Сотрудники по заданному фильтру не найдены.';
                emptyTr.appendChild(emptyTd);
                tableBody.appendChild(emptyTr);
            } else {
                pageItems.forEach(function (contact) {
                    var tr = document.createElement('tr');
                    tr.className = 'contact-table-row';
                    tr.setAttribute('data-contact-id', String(contact.id));

                    //  чекбокс выбора сотрудника
                    var tdCheck = document.createElement('td');
                    tdCheck.className = 'col-checkbox';
                    var cb = document.createElement('input');
                    cb.type = 'checkbox';
                    cb.className = 'contact-row-checkbox';
                    cb.checked = selectedIds.has(contact.id);
                    cb.setAttribute('aria-label', 'Выбрать ' + contact.full_name);

                    cb.addEventListener('click', function (e) {
                        e.stopPropagation();
                    });

                    cb.addEventListener('change', function () {
                        if (cb.checked) {
                            selectedIds.add(contact.id);
                        } else {
                            selectedIds.delete(contact.id);
                        }
                        syncSelectAllCheckbox(pageItems);
                    });
                    tdCheck.appendChild(cb);
                    tr.appendChild(tdCheck);


                    var tdPhoto = document.createElement('td');
                    var img = document.createElement('img');
                    img.src = contact.photo_url || '/static/images/avatar-2.png';
                    img.alt = contact.full_name;
                    img.width = 56;
                    img.height = 56;
                    img.className = 'table-avatar-img';

                    img.onerror = function () {
                        this.src = '/static/images/product.png';
                    };
                    tdPhoto.appendChild(img);
                    tr.appendChild(tdPhoto);

                    var tdName = document.createElement('td');
                    var strongName = document.createElement('strong');
                    strongName.textContent = contact.full_name;
                    tdName.appendChild(strongName);
                    if (contact.site_url) {
                        var br = document.createElement('br');
                        var smallUrl = document.createElement('small');
                        smallUrl.className = 'contact-url-sub';
                        smallUrl.textContent = contact.site_url;
                        tdName.appendChild(br);
                        tdName.appendChild(smallUrl);
                    }
                    tr.appendChild(tdName);

                    var tdJob = document.createElement('td');
                    tdJob.textContent = contact.job_description;
                    tr.appendChild(tdJob);

                    var tdPhone = document.createElement('td');
                    tdPhone.textContent = contact.phone;
                    tr.appendChild(tdPhone);

                    var tdEmail = document.createElement('td');
                    tdEmail.textContent = contact.email;
                    tr.appendChild(tdEmail);

                    tr.addEventListener('click', function () {
                        Array.from(tableBody.querySelectorAll('tr')).forEach(function (r) {
                            r.classList.remove('selected-row');
                        });
                        tr.classList.add('selected-row');
                        showRowDetails(contact);
                    });

                    tableBody.appendChild(tr);
                });
            }

            syncSelectAllCheckbox(pageItems);
            renderPaginationControls(totalPages, total);
            updateSortIndicators();
        }

        function syncSelectAllCheckbox(pageItems) {
            if (!selectAllCheckbox) return;
            if (!pageItems || pageItems.length === 0) {
                selectAllCheckbox.checked = false;
                return;
            }
            var allChecked = pageItems.every(function (item) {
                return selectedIds.has(item.id);
            });
            selectAllCheckbox.checked = allChecked;
        }


        function showRowDetails(contact) {
            if (!detailsPanel || !detailsContent) return;
            detailsPanel.hidden = false;
            detailsContent.innerHTML =
                '<div class="details-card-layout">' +
                '  <img src="' + (contact.photo_url || '/static/images/avatar-2.png') + '" alt="' + contact.full_name + '" width="88" height="88" class="details-avatar" onerror="this.src=\'/static/images/product.png\'">' +
                '  <div class="details-fields">' +
                '    <p><strong>ФИО сотрудника:</strong> ' + contact.full_name + '</p>' +
                '    <p><strong>Описание выполняемых работ:</strong> ' + contact.job_description + '</p>' +
                '    <p><strong>Телефон:</strong> ' + contact.phone + '</p>' +
                '    <p><strong>Электронная почта:</strong> ' + contact.email + '</p>' +
                '    <p><strong>URL профиля / фото:</strong> <code>' + (contact.site_url || contact.photo_url) + '</code></p>' +
                '  </div>' +
                '</div>';
        }

        function renderPaginationControls(totalPages, totalItems) {
            if (!paginationEl) return;
            paginationEl.innerHTML = '';
            var addBtn = (txt, p, dis, act) => {
                var b = document.createElement('button');
                b.type = 'button';
                b.className = 'btn pagination-btn' + (act ? ' btn-primary active' : '');
                b.textContent = txt;
                b.disabled = dis;
                b.addEventListener('click', () => {
                    if (currentPage === p) return;
                    window.HimtorgPreloader.show('Переход на страницу ' + p + '…', 420, () => { currentPage = p; renderTableAndPagination(); });
                });
                paginationEl.appendChild(b);
            };
            addBtn('« Назад', currentPage - 1, currentPage === 1, false);
            for (var p = 1; p <= totalPages; p++) addBtn(String(p), p, false, p === currentPage);
            addBtn('Вперёд »', currentPage + 1, currentPage === totalPages, false);
            var infoSpan = document.createElement('span');
            infoSpan.className = 'pagination-summary';
            infoSpan.textContent = 'Всего записей: ' + totalItems + ' (макс. 3 на страницу)';
            paginationEl.appendChild(infoSpan);
        }

        function updateSortIndicators() {
            document.querySelectorAll('.sort-icon[data-icon-for]').forEach((icon) => {
                var field = icon.getAttribute('data-icon-for');
                icon.textContent = (field === sortField) ? ((sortDirection === 'asc') ? '▲' : '▼') : '⇅';
            });
            if (sortStatusEl) {
                sortStatusEl.innerHTML = !sortField
                    ? 'Направление сортировки: <strong>не задано (нажмите на название столбца)</strong>'
                    : 'Направление сортировки: столбец <strong>«' + (columnNamesRu[sortField] || sortField) + '» — ' + ((sortDirection === 'asc') ? 'по возрастанию ▲' : 'по убыванию ▼') + '</strong>';
            }
        }


        document.querySelectorAll('.sortable-th[data-sort-field]').forEach((th) => {
            th.addEventListener('click', () => {
                var field = th.getAttribute('data-sort-field');
                sortDirection = (sortField === field && sortDirection === 'asc') ? 'desc' : 'asc';
                sortField = field;
                window.HimtorgPreloader.show('Сортировка таблицы…', 240, () => {
                    filteredContacts.sort((a, b) => {
                        var cmp = String(a[sortField] || '').toLowerCase().localeCompare(String(b[sortField] || '').toLowerCase(), 'ru');
                        return (sortDirection === 'asc') ? cmp : -cmp;
                    });
                    currentPage = 1;
                    renderTableAndPagination();
                });
            });
        });



        function applyFilter() {
            var query = (filterInput ? filterInput.value : '').trim().toLowerCase();
            window.HimtorgPreloader.show('Фильтрация записей…', 280, function () {
                if (!query) {
                    filteredContacts = allContacts.slice();
                } else {
                    filteredContacts = allContacts.filter(function (c) {
                        var haystack = [
                            c.full_name,
                            c.job_description,
                            c.phone,
                            c.email,
                            c.site_url
                        ].join(' ').toLowerCase();
                        return haystack.indexOf(query) !== -1;
                    });
                }
                currentPage = 1;
                renderTableAndPagination();
            });
        }

        if (filterBtn) {
            filterBtn.addEventListener('click', applyFilter);
        }
        if (filterResetBtn) {
            filterResetBtn.addEventListener('click', function () {
                if (filterInput) filterInput.value = '';
                applyFilter();
            });
        }

        if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', function () {
                var startIdx = (currentPage - 1) * pageSize;
                var pageItems = filteredContacts.slice(startIdx, startIdx + pageSize);
                pageItems.forEach(function (item) {
                    if (selectAllCheckbox.checked) {
                        selectedIds.add(item.id);
                    } else {
                        selectedIds.delete(item.id);
                    }
                });
                renderTableAndPagination();
            });
        }

        // «Добавить сотрудника»
        if (toggleAddBtn && addDropdown) {
            toggleAddBtn.addEventListener('click', function () {
                var isHidden = addDropdown.hidden;
                addDropdown.hidden = !isHidden;
                toggleAddBtn.setAttribute('aria-expanded', String(isHidden));
            });
        }




        function checkAddFormValidity() {
            if (!nameInput || !urlInput || !jobInput || !phoneInput || !emailInput) return;

            var nameVal = nameInput.value.trim();
            var urlVal = urlInput.value.trim();
            var jobVal = jobInput.value.trim();
            var phoneVal = phoneInput.value.trim();
            var emailVal = emailInput.value.trim();

            var result = validateContactUrlAndPhone(urlVal, phoneVal);

            if (urlVal.length > 0) {
                urlInput.classList.toggle('input-invalid', !result.isUrlValid);
                urlInput.classList.toggle('input-valid', result.isUrlValid);
            } else {
                urlInput.classList.remove('input-invalid', 'input-valid');
            }

            if (phoneVal.length > 0) {
                phoneInput.classList.toggle('input-invalid', !result.isPhoneValid);
                phoneInput.classList.toggle('input-valid', result.isPhoneValid);
            } else {
                phoneInput.classList.remove('input-invalid', 'input-valid');
            }

            var emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
            if (emailVal.length > 0) {
                emailInput.classList.toggle('input-invalid', !emailValid);
                emailInput.classList.toggle('input-valid', emailValid);
            } else {
                emailInput.classList.remove('input-invalid', 'input-valid');
            }

            if (validationBox) {
                validationBox.textContent = result.message;
                validationBox.className = 'validation-result-box ' + (result.isValid ? 'is-valid' : 'is-invalid');
            }

            var allFilledAndValid =
                nameVal.length > 0 &&
                jobVal.length > 0 &&
                emailValid &&
                result.isUrlValid &&
                result.isPhoneValid;

            if (submitNewBtn) {
                submitNewBtn.disabled = !allFilledAndValid;
            }
        }

        [nameInput, urlInput, jobInput, phoneInput, emailInput].forEach(function (inp) {
            if (inp) {
                inp.addEventListener('input', checkAddFormValidity);
                inp.addEventListener('blur', checkAddFormValidity);
            }
        });


        if (submitNewBtn) {
            submitNewBtn.addEventListener('click', function () {
                var fullName = nameInput.value.trim();
                var siteUrl = urlInput.value.trim();
                var jobDesc = jobInput.value.trim();
                var phone = phoneInput.value.trim();
                var email = emailInput.value.trim();

                var check = validateContactUrlAndPhone(siteUrl, phone);
                if (!check.isValid) return;

                submitNewBtn.disabled = true;


                window.HimtorgPreloader.show('Сохранение сотрудника в базу данных…', 350, function () {
                    fetch('/api/contacts/', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            full_name: fullName,
                            site_url: siteUrl,
                            job_description: jobDesc,
                            phone: phone,
                            email: email
                        })
                    })
                    .then(function (res) {
                        return res.json().then(function (data) {
                            if (!res.ok) {
                                throw new Error(data.error || 'Ошибка сервера');
                            }
                            return data;
                        });
                    })
                    .then(function (data) {
                        var savedRecord = data.contact;
                        allContacts.unshift(savedRecord);
                        filteredContacts = allContacts.slice();
                        currentPage = 1;
                        renderTableAndPagination();

                        nameInput.value = '';
                        urlInput.value = '';
                        jobInput.value = '';
                        phoneInput.value = '';
                        emailInput.value = '';
                        urlInput.classList.remove('input-invalid', 'input-valid');
                        phoneInput.classList.remove('input-invalid', 'input-valid');
                        emailInput.classList.remove('input-invalid', 'input-valid');
                        submitNewBtn.disabled = true;
                        if (validationBox) {
                            validationBox.textContent = '✅ Сотрудник «' + savedRecord.full_name + '» сохранён в базе данных и добавлен в таблицу!';
                            validationBox.className = 'validation-result-box is-valid';
                        }
                    })
                    .catch(function (err) {
                        submitNewBtn.disabled = false;
                        if (validationBox) {
                            validationBox.textContent = '❌ Не удалось сохранить сотрудника в БД: ' + (err.message || 'ошибка сети');
                            validationBox.className = 'validation-result-box is-invalid';
                        }
                    });
                });
            });
        }

        if (awardBtn) {
            awardBtn.addEventListener('click', function () {
                var chosen = allContacts.filter(function (c) {
                    return selectedIds.has(c.id);
                });

                window.HimtorgPreloader.show('Формирование текста премирования…', 300, function () {
                    if (!awardPanel || !awardText) return;
                    awardPanel.hidden = false;

                    if (chosen.length === 0) {
                        awardText.textContent = 'Пожалуйста, отметьте хотя бы одного сотрудника с помощью чекбоксов в таблице для премирования.';
                        return;
                    }

                    var surnamesList = chosen.map(function (c) {
                        return c.last_name || c.full_name.split(/\s+/)[0];
                    });

                    awardText.textContent =
                        'ПРИКАЗ № ' + Math.floor(100 + Math.random() * 900) + '-П от ' + new Date().toLocaleDateString('ru-RU') + ' г.: ' +
                        'За добросовестное выполнение трудовых обязанностей, высокие показатели качества работы и вклад в развитие ЗАО «ХимТорг» ' +
                        'премировать следующих сотрудников: ' +
                        surnamesList.join(', ') + '.';
                });
            });
        }

        loadContactsFromServer();
    }


    document.addEventListener('DOMContentLoaded', function () {
        initThemeSwitcher();
        initHomeSlider();
        initProductCardsTilt();
        initCatalogPagination();
        initScrollBasketAnimation();
        initContactsInteractiveTable();
    });
})();
