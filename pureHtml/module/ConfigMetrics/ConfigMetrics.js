export default class ConfigMetrics {
    container = null;
    elements = {};
    state = {
        productTypes: {},
        activeProductTypeId: null,
        activeMetricId: null,
        editingMetricId: null,
        editingIndicatorId: null,
        indicatorPage: 1,
        indicatorItemsPerPage: 5,
        deleteAction: null,
    };

    constructor(param) {
        this.container = param.container;
        this.render();
        this.init();
        if (typeof param.onInit === 'function') {
            param.onInit(this);
        }
    }

    render() {
        const html = `
            <div class="merl-module-container config-metrics-scope">
                <div class="space-y-6">
                    <div class="header">
                        <div>
                            <h2>จัดการเกณฑ์การประเมิน</h2>
                            <p>กำหนดประเภทผลผลิต, มิติ และเกณฑ์การให้คะแนนสำหรับใช้ในการประเมินผล</p>
                        </div>
                    </div>
                    <div class="panel">
                        <div class="filter-bar">
                            <div style="flex-grow: 1;">
                                <label for="product-type-filter">ประเภทผลผลิต</label>
                                <select id="product-type-filter"></select>
                            </div>
                        </div>
                    </div>
                    <div id="metrics-content" class="hidden">
                        <div class="main-grid">
                            <div class="panel">
                                <div class="panel-header-actions">
                                    <h4>มิติการประเมิน</h4>
                                    <button data-action="add-metric" class="btn btn-primary btn-sm"><i class="fa-solid fa-plus"></i> เพิ่มมิติ</button>
                                </div>
                                <div id="metric-list-container" class="metric-list"></div>
                            </div>
                            <div id="indicator-panel" class="panel details-panel">
                                <div id="indicator-panel-placeholder" class="placeholder-text"><i class="fa-solid fa-arrow-left"></i><p>กรุณาเลือกมิติการประเมิน</p></div>
                                <div id="indicator-panel-content" class="hidden">
                                    <div class="panel-header-actions"><h4 id="selected-metric-name"></h4><button data-action="add-indicator" class="btn btn-primary btn-sm"><i class="fa-solid fa-plus"></i> เพิ่มเกณฑ์</button></div>
                                    <div class="table-wrapper"><table class="indicator-table"><thead><tr><th>ตัวชี้วัด (เกณฑ์การประเมิน)</th><th style="width:120px;">จัดการ</th></tr></thead><tbody id="indicator-table-body"></tbody></table></div>
                                    <div id="indicator-pagination-container"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                     <div id="no-product-type-placeholder" class="panel placeholder-text">
                        <i class="fa-solid fa-box-open"></i>
                        <p>ยังไม่มีประเภทผลผลิตในระบบ</p>
                        <p style="font-size: 0.875rem;">กรุณาไปที่เมนู "จัดการประเภทผลผลิต" เพื่อเพิ่มข้อมูล</p>
                    </div>
                </div>
                
                <div id="metric-modal" class="modal-backdrop"><div class="modal-content" style="max-width: 512px;"><div class="modal-header"><h3 id="metric-modal-title"></h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><form id="metric-form" class="modal-body"><div><label for="metric-name">ชื่อมิติ</label><input type="text" id="metric-name" required></div><div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึก</button></div></form></div></div>
                <div id="indicator-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3 id="indicator-modal-title"></h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><form id="indicator-form" class="modal-body"><div class="form-grid"><div><label for="indicator-name">ตัวชี้วัด (เกณฑ์การประเมิน)</label><input type="text" id="indicator-name" required></div><div><label for="indicator-score-type">ประเภทคะแนน</label><select id="indicator-score-type"><option value="1-5">1-5</option><option value="1-4">1-4</option><option value="1-3">1-3</option><option value="1-2">1-2</option><option value="Yes/No">มี/ไม่มี</option></select></div></div><div style="margin-top: 1.5rem;"><label>รายละเอียดเกณฑ์คะแนน</label><div id="score-criteria-container"></div></div><div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึก</button></div></form></div></div>
                <div id="delete-confirm-modal" class="modal-backdrop"><div class="modal-content confirm-modal-content" style="max-width: 400px;"><div class="modal-body"><i class="fa-solid fa-triangle-exclamation"></i><h3>ยืนยันการลบ</h3><p id="delete-confirm-text"></p><div class="button-group" style="justify-content: center;"><button data-action="close-modal" class="btn btn-secondary">ยกเลิก</button><button id="confirm-delete-btn" class="btn btn-danger">ยืนยันการลบ</button></div></div></div></div>
                <div id="toast-notification" class="toast"><i id="toast-icon"></i><span id="toast-message"></span></div>
            </div>
        `;
        this.container.html(html);
    }

    init() {
        this.elements = {
            productTypeFilter: this.container.find('#product-type-filter'),
            metricsContent: this.container.find('#metrics-content'),
            noProductPlaceholder: this.container.find('#no-product-type-placeholder'),
            metricListContainer: this.container.find('#metric-list-container'),
            indicatorPanel: this.container.find('#indicator-panel'),
            indicatorPlaceholder: this.container.find('#indicator-panel-placeholder'),
            indicatorContent: this.container.find('#indicator-panel-content'),
            selectedMetricName: this.container.find('#selected-metric-name'),
            indicatorTableBody: this.container.find('#indicator-table-body'),
            indicatorPagination: this.container.find('#indicator-pagination-container'),
            metricModal: this.container.find('#metric-modal'),
            metricForm: this.container.find('#metric-form'),
            indicatorModal: this.container.find('#indicator-modal'),
            indicatorForm: this.container.find('#indicator-form'),
            scoreTypeSelect: this.container.find('#indicator-score-type'),
            scoreCriteriaContainer: this.container.find('#score-criteria-container'),
            deleteConfirmModal: this.container.find('#delete-confirm-modal'),
            toast: this.container.find('#toast-notification'),
        };
        this._loadInitialData();
        this._renderAll();
        this._setupEventListeners();
    }
    
    _loadInitialData() {
        let indicators = Array.from({ length: 25 }, (_, i) => ({
            id: 100 + i,
            name: `เกณฑ์ Performance ที่ ${i + 1}`,
            scoreType: '1-5',
            criteria: { 1: 'แย่มาก', 2: 'แย่', 3: 'พอใช้', 4: 'ดี', 5: 'ดีมาก' }
        }));
        
        this.state.productTypes = {
            'prod-01': { name: 'ระบบ', metrics: [
                { id: 1, name: 'Performance', indicators: indicators },
                { id: 2, name: 'Usability', indicators: [{ id: 201, name: 'ความง่ายในการเรียนรู้', scoreType: '1-3', criteria: { 1: 'เรียนรู้ยาก', 2: 'เรียนรู้ได้', 3: 'เรียนรู้ง่าย' } }] },
            ]},
            'prod-02': { name: 'อัลกอริธึม', metrics: [
                { id: 3, name: 'Accuracy', indicators: [{ id: 301, name: 'ความแม่นยำของผลลัพธ์', scoreType: '1-4', criteria: { 1: 'ต่ำ', 2: 'ปานกลาง', 3: 'สูง', 4: 'สูงมาก' } }] }
            ]},
            'prod-03': { name: 'database', metrics: [] },
            'prod-04': { name: 'dataset', metrics: [
                 { id: 4, name: 'Completeness', indicators: [{ id: 401, name: 'ความสมบูรณ์ของข้อมูล', scoreType: 'Yes/No', criteria: { 1: 'ไม่สมบูรณ์', 2: 'สมบูรณ์' } }] }
            ]},
        };
        const productTypeIds = Object.keys(this.state.productTypes);
        if (productTypeIds.length > 0) {
            this.state.activeProductTypeId = productTypeIds[0];
        }
    }

    _renderAll() { this._renderProductTypeFilter(); }

    _renderProductTypeFilter() {
        const productTypeIds = Object.keys(this.state.productTypes);
        if (productTypeIds.length === 0) {
            this.elements.metricsContent.addClass('hidden');
            this.elements.noProductPlaceholder.removeClass('hidden');
            this.elements.productTypeFilter.html('');
            return;
        }
        this.elements.metricsContent.removeClass('hidden');
        this.elements.noProductPlaceholder.addClass('hidden');
        this.elements.productTypeFilter.html(productTypeIds.map(id =>
            `<option value="${id}" ${id === this.state.activeProductTypeId ? 'selected' : ''}>${this.state.productTypes[id].name}</option>`
        ).join(''));
        this._renderMetricList();
    }

    _renderMetricList() {
        if (!this.state.activeProductTypeId) { this.elements.metricListContainer.html(''); this._renderMetricDetails(); return; }
        const metrics = this.state.productTypes[this.state.activeProductTypeId].metrics;
        this.elements.metricListContainer.html(metrics.map(metric => `
            <div class="metric-item ${metric.id === this.state.activeMetricId ? 'active' : ''}" data-action="select-metric" data-id="${metric.id}">
                <span class="metric-name">${metric.name}</span>
                <div class="metric-actions">
                    <button class="action-btn" data-action="edit-metric" data-id="${metric.id}" title="แก้ไข"><i class="fa-solid fa-pencil"></i></button>
                    <button class="action-btn" data-action="delete-metric" data-id="${metric.id}" title="ลบ"><i class="fa-solid fa-trash-can"></i></button>
                </div>
            </div>`).join('') || '<p class="placeholder-text" style="padding: 1rem 0;">ยังไม่มีมิติสำหรับประเภทผลผลิตนี้</p>');
        this._renderMetricDetails();
    }

    _renderMetricDetails() {
        if (!this.state.activeMetricId || !this.state.activeProductTypeId) {
            this.elements.indicatorPlaceholder.removeClass('hidden');
            this.elements.indicatorContent.addClass('hidden');
            return;
        }
        const metric = this.state.productTypes[this.state.activeProductTypeId].metrics.find(m => m.id === this.state.activeMetricId);
        if (metric) {
            this.elements.indicatorPlaceholder.addClass('hidden');
            this.elements.indicatorContent.removeClass('hidden');
            this.elements.selectedMetricName.text(metric.name);
            this._renderIndicatorTable(metric.indicators);
            this._renderIndicatorPagination(metric.indicators.length);
        }
    }

    _renderIndicatorTable(indicators) {
        const start = (this.state.indicatorPage - 1) * this.state.indicatorItemsPerPage;
        const end = start + this.state.indicatorItemsPerPage;
        const paginatedIndicators = indicators.slice(start, end);

        if (paginatedIndicators.length === 0) {
            this.elements.indicatorTableBody.html('<tr><td colspan="2" class="placeholder-text">ยังไม่มีเกณฑ์สำหรับมิตินี้</td></tr>'); return;
        }
        this.elements.indicatorTableBody.html(paginatedIndicators.map(ind => `
            <tr>
                <td>
                    <div><b>${ind.name}</b></div>
                    <ul class="criteria-list">${Object.entries(ind.criteria).map(([score, desc]) => `<li><b>${ind.scoreType === 'Yes/No' ? (score === '1' ? 'ไม่มี' : 'มี') : score}:</b> ${desc}</li>`).join('')}</ul>
                </td>
                <td>
                    <div class="metric-actions">
                        <button class="action-btn" data-action="edit-indicator" data-id="${ind.id}" title="แก้ไข"><i class="fa-solid fa-pencil"></i></button>
                        <button class="action-btn" data-action="delete-indicator" data-id="${ind.id}" title="ลบ"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </td>
            </tr>`).join(''));
    }
    
    _renderIndicatorPagination(totalItems) {
        if (totalItems <= this.state.indicatorItemsPerPage) { this.elements.indicatorPagination.html(''); return; }
        const totalPages = Math.ceil(totalItems / this.state.indicatorItemsPerPage);
        const startItem = (this.state.indicatorPage - 1) * this.state.indicatorItemsPerPage + 1;
        const endItem = Math.min(startItem + this.state.indicatorItemsPerPage - 1, totalItems);

        let pageLinks = Array.from({ length: totalPages }, (_, i) => 
            `<button class="page-link ${i + 1 === this.state.indicatorPage ? 'active' : ''}" data-action="go-to-page" data-page="${i + 1}">${i + 1}</button>`
        ).join('');

        this.elements.indicatorPagination.html(`
            <div class="pagination-info">แสดง ${startItem} - ${endItem} จาก ${totalItems}</div>
            <div class="pagination-nav">
                <button class="page-link" data-action="prev-page" ${this.state.indicatorPage === 1 ? 'disabled' : ''}><i class="fa-solid fa-chevron-left"></i></button>
                ${pageLinks}
                <button class="page-link" data-action="next-page" ${this.state.indicatorPage === totalPages ? 'disabled' : ''}><i class="fa-solid fa-chevron-right"></i></button>
            </div>`);
    }

    _renderCriteriaInputs(type) {
        let html = '';
        if (type === 'Yes/No') {
            html = `<label for="score-1">ไม่มี</label><input type="text" id="score-1" required placeholder="คำอธิบายสำหรับ 'ไม่มี'">
                    <label for="score-2">มี</label><input type="text" id="score-2" required placeholder="คำอธิบายสำหรับ 'มี'">`;
        } else {
            const maxScore = parseInt(type.split('-')[1]);
            for (let i = 1; i <= maxScore; i++) {
                html += `<label for="score-${i}">${i}</label><input type="text" id="score-${i}" required placeholder="คำอธิบายสำหรับคะแนน ${i}">`;
            }
        }
        this.elements.scoreCriteriaContainer.html(`<div class="score-criteria-grid">${html}</div>`);
    }
    
    _showModal(modal) { modal.addClass('show'); }
    _hideModal(modal) { modal.removeClass('show'); }
    _showToast(message, type = 'success') {
        const toast = this.elements.toast;
        toast.find('#toast-message').text(message);
        toast.find('#toast-icon').prop('class', `fa-solid ${type === 'success' ? 'fa-check-circle toast-success' : 'fa-times-circle toast-error'}`);
        toast.addClass('show');
        setTimeout(() => toast.removeClass('show'), 3000);
    }

    _setupEventListeners() {
        this.container.off();

        // Main action handler
        this.container.on('click', '[data-action]', (e) => {
            e.stopPropagation();
            const target = $(e.currentTarget);
            const action = target.data('action');
            const id = target.data('id');

            switch (action) {
                case 'add-metric': this._openMetricModal(); break;
                case 'edit-metric': this._openMetricModal(id); break;
                case 'delete-metric': this._confirmDelete('metric', id); break;
                case 'select-metric': this._handleSelectMetric(id); break;
                case 'add-indicator': this._openIndicatorModal(); break;
                case 'edit-indicator': this._openIndicatorModal(id); break;
                case 'delete-indicator': this._confirmDelete('indicator', id); break;
                case 'close-modal': this._hideModal(target.closest('.modal-backdrop')); break;
                case 'prev-page': this.state.indicatorPage--; this._renderMetricDetails(); break;
                case 'next-page': this.state.indicatorPage++; this._renderMetricDetails(); break;
                case 'go-to-page': this.state.indicatorPage = target.data('page'); this._renderMetricDetails(); break;
            }
        });

        // Filter change
        this.container.on('change', '#product-type-filter', (e) => {
            this.state.activeProductTypeId = $(e.currentTarget).val();
            this.state.activeMetricId = null;
            this.state.indicatorPage = 1;
            this._renderMetricList();
        });
        
        // Form submissions
        this.container.on('submit', '#metric-form', (e) => this._handleSaveMetric(e));
        this.container.on('submit', '#indicator-form', (e) => this._handleSaveIndicator(e));
        
        // Dynamic criteria inputs
        this.container.on('change', '#indicator-score-type', (e) => this._renderCriteriaInputs($(e.currentTarget).val()));
        
        // Confirm delete
        this.container.on('click', '#confirm-delete-btn', () => this._handleDelete());
    }

    _handleSelectMetric(id) {
        this.state.activeMetricId = parseInt(id, 10);
        this.state.indicatorPage = 1;
        this._renderMetricList();
    }

    _openMetricModal(id = null) {
        this.state.editingMetricId = id ? parseInt(id, 10) : null;
        this.elements.metricForm[0].reset();
        if (this.state.editingMetricId) {
            const metric = this.state.productTypes[this.state.activeProductTypeId].metrics.find(m => m.id === this.state.editingMetricId);
            this.elements.metricModal.find('#metric-modal-title').text(`แก้ไขมิติ: ${metric.name}`);
            this.elements.metricForm.find('#metric-name').val(metric.name);
        } else {
            this.elements.metricModal.find('#metric-modal-title').text('เพิ่มมิติใหม่');
        }
        this._showModal(this.elements.metricModal);
    }

    _handleSaveMetric(e) {
        e.preventDefault();
        const name = this.elements.metricForm.find('#metric-name').val();
        const metrics = this.state.productTypes[this.state.activeProductTypeId].metrics;
        if (this.state.editingMetricId) {
            const metric = metrics.find(m => m.id === this.state.editingMetricId);
            metric.name = name;
            this._showToast('แก้ไขมิติแล้ว');
        } else {
            metrics.push({ id: Date.now(), name: name, indicators: [] });
            this._showToast('เพิ่มมิติใหม่แล้ว');
        }
        this._renderMetricList();
        this._hideModal(this.elements.metricModal);
    }

    _openIndicatorModal(id = null) {
        this.state.editingIndicatorId = id ? parseInt(id, 10) : null;
        this.elements.indicatorForm[0].reset();
        if (this.state.editingIndicatorId) {
            const metric = this.state.productTypes[this.state.activeProductTypeId].metrics.find(m => m.id === this.state.activeMetricId);
            const indicator = metric.indicators.find(i => i.id === this.state.editingIndicatorId);
            this.elements.indicatorModal.find('#indicator-modal-title').text(`แก้ไขเกณฑ์`);
            this.elements.indicatorForm.find('#indicator-name').val(indicator.name);
            this.elements.scoreTypeSelect.val(indicator.scoreType);
            this._renderCriteriaInputs(indicator.scoreType);
            Object.entries(indicator.criteria).forEach(([score, desc]) => {
                this.elements.indicatorForm.find(`#score-${score}`).val(desc);
            });
        } else {
            this.elements.indicatorModal.find('#indicator-modal-title').text('เพิ่มเกณฑ์การประเมินใหม่');
            this.elements.scoreTypeSelect.val('1-5');
            this._renderCriteriaInputs('1-5');
        }
        this._showModal(this.elements.indicatorModal);
    }

    _handleSaveIndicator(e) {
        e.preventDefault();
        const name = this.elements.indicatorForm.find('#indicator-name').val();
        const scoreType = this.elements.scoreTypeSelect.val();
        const criteria = {};
        this.elements.scoreCriteriaContainer.find('input').each((i, el) => {
            const score = $(el).attr('id').split('-')[1];
            criteria[score] = $(el).val();
        });
        const metric = this.state.productTypes[this.state.activeProductTypeId].metrics.find(m => m.id === this.state.activeMetricId);
        if (this.state.editingIndicatorId) {
            const indicator = metric.indicators.find(i => i.id === this.state.editingIndicatorId);
            Object.assign(indicator, { name, scoreType, criteria });
            this._showToast('แก้ไขเกณฑ์แล้ว');
        } else {
            metric.indicators.push({ id: Date.now(), name, scoreType, criteria });
            this._showToast('เพิ่มเกณฑ์ใหม่แล้ว');
        }
        this._renderMetricDetails();
        this._hideModal(this.elements.indicatorModal);
    }

    _confirmDelete(type, id) {
        let name = '';
        const numericId = parseInt(id, 10);
        if (type === 'metric') {
            const metric = this.state.productTypes[this.state.activeProductTypeId].metrics.find(m => m.id === numericId);
            name = metric.name;
        } else {
            const metric = this.state.productTypes[this.state.activeProductTypeId].metrics.find(m => m.id === this.state.activeMetricId);
            const indicator = metric.indicators.find(i => i.id === numericId);
            name = indicator.name;
        }
        this.state.deleteAction = { type, id: numericId };
        this.elements.deleteConfirmModal.find('#delete-confirm-text').text(`ยืนยันการลบ "${name}"?`);
        this._showModal(this.elements.deleteConfirmModal);
    }

    _handleDelete() {
        if (!this.state.deleteAction) return;
        const { type, id } = this.state.deleteAction; // id is now a number
        
        if (type === 'metric') {
            const metrics = this.state.productTypes[this.state.activeProductTypeId].metrics;
            this.state.productTypes[this.state.activeProductTypeId].metrics = metrics.filter(m => m.id !== id);
            if (this.state.activeMetricId === id) this.state.activeMetricId = null;
            this._showToast('ลบมิติแล้ว');
        } else if (type === 'indicator') {
            const metric = this.state.productTypes[this.state.activeProductTypeId].metrics.find(m => m.id === this.state.activeMetricId);
            metric.indicators = metric.indicators.filter(i => i.id !== id);
            this._showToast('ลบเกณฑ์แล้ว');
        }
        this._renderMetricList();
        this._hideModal(this.elements.deleteConfirmModal);
        this.state.deleteAction = null;
    }
}


