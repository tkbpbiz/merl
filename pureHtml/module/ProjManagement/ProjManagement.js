export default class ProjProjectManagement {
    container = null;
    state = { 
        projects: [], 
        view: 'list', // 'list' or 'details'
        selectedProjectId: null,
        activeTab: 'details',
        editingProjectId: null,
        editingItemId: null, // For activities, indicators, etc.
        deleteAction: null,
        // Mock data for dropdowns
        allIndicators: [ {id: 101, name: 'ตัวชี้วัดมาตรฐาน A'}, {id: 102, name: 'ตัวชี้วัดมาตรฐาน B'} ],
        allUsers: [ {id: 1, name: 'นายสมชาย เก่งมาก'}, {id: 2, name: 'นางสาวสมศรี ดีเลิศ'} ]
    };
    config = {
        years: [2566, 2567, 2568],
        statuses: { 'ONGOING': 'อยู่ระหว่างดำเนินการ', 'COMPLETED': 'ดำเนินการเสร็จสิ้น', 'CANCELLED': 'ยกเลิก' },
        indicatorTypes: { input: 'Input', output: 'Output', outcome: 'Outcome', impact: 'Impact' }
    };

    constructor(param) {
        this.container = param.container;
        this._loadInitialData();
        this.render();
        this._bindInitialEventListeners();
    }

    // --- Core Rendering ---
    render() {
        if (this.state.view === 'list') {
            this._renderListView();
        } else if (this.state.view === 'details') {
            this._renderDetailView();
        }
    }

    _renderListView() {
        const tableRows = this.state.projects.length === 0 
            ? `<tr><td colspan="5" class="placeholder-text">ยังไม่มีโครงการ</td></tr>`
            : this.state.projects.map(p => {
                const statusClass = { 'ONGOING': 'status-ongoing', 'COMPLETED': 'status-completed', 'CANCELLED': 'status-cancelled' }[p.status] || '';
                return `
                    <tr data-id="${p.id}">
                        <td><span class="item-name" data-action="view-details">${p.name_th}</span></td>
                        <td>${p.name_en}</td>
                        <td>${p.year}</td>
                        <td><span class="status-badge ${statusClass}">${this.config.statuses[p.status]}</span></td>
                        <td>
                            <div class="action-buttons">
                                <button class="action-btn" data-action="edit-project" title="แก้ไข"><i class="fa-solid fa-pencil"></i></button>
                                <button class="action-btn" data-action="delete" data-type="project" title="ลบ"><i class="fa-solid fa-trash-can"></i></button>
                            </div>
                        </td>
                    </tr>`;
            }).join('');

        const html = `
            <div class="merl-module-container proj-management-scope">
                <div class="space-y-6">
                    <div class="header">
                        <div><h2>จัดการโครงการ</h2><p>เพิ่ม, แก้ไข, และลบข้อมูลโครงการในระบบ</p></div>
                        <button data-action="add-project" type="button" class="btn btn-primary"><i class="fa-solid fa-plus"></i>เพิ่มโครงการ</button>
                    </div>
                    <div class="panel">
                        <div class="table-wrapper"><table class="main-table">
                            <thead><tr><th>ชื่อโครงการ (TH)</th><th>ชื่อโครงการ (EN)</th><th>ปีงบประมาณ</th><th>สถานะ</th><th style="width: 150px; text-align: right;">การดำเนินการ</th></tr></thead>
                            <tbody>${tableRows}</tbody>
                        </table></div>
                    </div>
                </div>
                ${this._getModalsHTML()}
                <div id="toast-notification" class="toast"><i id="toast-icon"></i><span id="toast-message"></span></div>
            </div>`;
        this.container.html(html);
    }
    
    _renderDetailView() {
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        if (!project) { this._navigateToList(); return; }

        const statusClass = { 'ONGOING': 'status-ongoing', 'COMPLETED': 'status-completed', 'CANCELLED': 'status-cancelled'}[project.status] || '';
        const html = `
            <div class="merl-module-container proj-management-scope" data-id="${project.id}">
                <div class="space-y-6">
                    <div class="header">
                        <div>
                            <button type="button" class="btn btn-secondary" data-action="back-to-list" style="margin-bottom: 1rem;"><i class="fa-solid fa-arrow-left"></i> กลับไปหน้ารายการ</button>
                            <h2>${project.name_th}</h2><p>${project.name_en}</p>
                        </div>
                        <span class="status-badge ${statusClass}" style="align-self: flex-start;">${this.config.statuses[project.status]}</span>
                    </div>
                    <div class="panel">
                        <nav class="nav-tabs">
                            <a class="nav-tab ${this.state.activeTab === 'details' ? 'active' : ''}" data-tab="details">ข้อมูลโครงการ</a>
                            <a class="nav-tab ${this.state.activeTab === 'plan' ? 'active' : ''}" data-tab="plan">แผนการดำเนินงาน</a>
                            <a class="nav-tab ${this.state.activeTab === 'indicators' ? 'active' : ''}" data-tab="indicators">ตัวชี้วัด</a>
                            <a class="nav-tab ${this.state.activeTab === 'evaluators' ? 'active' : ''}" data-tab="evaluators">ผู้ประเมิน</a>
                            <a class="nav-tab ${this.state.activeTab === 'monitoring' ? 'active' : ''}" data-tab="monitoring">รอบการติดตาม</a>
                        </nav>
                        <div class="tab-content">
                           ${this._renderTabContent(project)}
                        </div>
                    </div>
                </div>
                ${this._getModalsHTML()}
                <div id="toast-notification" class="toast"><i id="toast-icon"></i><span id="toast-message"></span></div>
            </div>`;
        this.container.html(html);
    }

    _renderTabContent(project) {
        switch(this.state.activeTab) {
            case 'details': return this._renderDetailsTab(project);
            case 'plan': return this._renderPlanTab(project);
            case 'indicators': return this._renderIndicatorsTab(project);
            case 'evaluators': return this._renderEvaluatorsTab(project);
            case 'monitoring': return this._renderMonitoringTab(project);
            default: return '';
        }
    }

    _renderDetailsTab(project) {
        return `<div id="details-tab"><dl class="detail-grid"><dt>ปีงบประมาณ</dt><dd>${project.year}</dd></dl></div>`;
    }

    _renderPlanTab(project) {
        const activities = project.activities || [];
        const rows = activities.length === 0 
            ? `<tr><td colspan="3" class="placeholder-text">ยังไม่มีกิจกรรม</td></tr>`
            : activities.map(a => `
                <tr data-id="${a.id}">
                    <td>${a.name}</td><td>${a.timeline}</td>
                    <td><div class="action-buttons">
                        <button class="action-btn" data-action="edit-activity" title="แก้ไข"><i class="fa-solid fa-pencil"></i></button>
                        <button class="action-btn" data-action="delete" data-type="activity" title="ลบ"><i class="fa-solid fa-trash-can"></i></button>
                    </div></td>
                </tr>`).join('');

        return `
            <div id="plan-tab">
                <div class="header" style="margin-bottom: 1.5rem;">
                    <h3>กิจกรรมในโครงการ</h3>
                    <button data-action="add-activity" class="btn btn-primary"><i class="fa-solid fa-plus"></i> เพิ่มกิจกรรม</button>
                </div>
                <div class="table-wrapper"><table class="main-table">
                    <thead><tr><th>ชื่อกิจกรรม</th><th>ระยะเวลา</th><th style="width: 150px; text-align: right;">การดำเนินการ</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table></div>
            </div>`;
    }

    _renderIndicatorsTab(project) {
        let content = '';
        for (const type in this.config.indicatorTypes) {
            const indicators = project.indicators[type] || [];
            const rows = indicators.length === 0
                ? `<tr><td colspan="2" class="placeholder-text">ยังไม่มีตัวชี้วัด</td></tr>`
                : indicators.map(i => `
                    <tr data-id="${i.id}">
                        <td>${i.name}</td>
                        <td><div class="action-buttons"><button class="action-btn" data-action="delete" data-type="indicator-${type}" title="ลบ"><i class="fa-solid fa-trash-can"></i></button></div></td>
                    </tr>`).join('');
            
            content += `
                <div style="margin-bottom: 2rem;">
                    <div class="header" style="margin-bottom: 1.5rem;">
                        <h4>${this.config.indicatorTypes[type]}</h4>
                        <button class="btn btn-primary" data-action="add-indicator" data-type="${type}"><i class="fa-solid fa-plus"></i> เพิ่มตัวชี้วัด</button>
                    </div>
                    <div class="table-wrapper"><table class="main-table">
                        <thead><tr><th>ชื่อตัวชี้วัด</th><th style="width: 150px; text-align: right;">การดำเนินการ</th></tr></thead>
                        <tbody>${rows}</tbody>
                    </table></div>
                </div>`;
        }
        return `<div id="indicators-tab">${content}</div>`;
    }

    _renderEvaluatorsTab(project) {
        const evaluators = project.assignedEvaluators || [];
        const rows = evaluators.length === 0
            ? `<tr><td colspan="2" class="placeholder-text">ยังไม่มีผู้ประเมิน</td></tr>`
            : evaluators.map(e => `
                <tr data-id="${e.id}">
                    <td>${e.name}</td>
                    <td><div class="action-buttons"><button class="action-btn" data-action="delete" data-type="evaluator" title="ลบ"><i class="fa-solid fa-trash-can"></i></button></div></td>
                </tr>`).join('');
        
        return `
            <div id="evaluators-tab">
                <div class="header" style="margin-bottom: 1.5rem;">
                    <h3>ผู้ประเมินที่ได้รับมอบหมาย</h3>
                    <button class="btn btn-primary" data-action="add-evaluator"><i class="fa-solid fa-plus"></i> มอบหมายผู้ประเมิน</button>
                </div>
                <div class="table-wrapper"><table class="main-table">
                    <thead><tr><th>ชื่อผู้ประเมิน</th><th style="width: 150px; text-align: right;">การดำเนินการ</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table></div>
            </div>`;
    }
    
    _renderMonitoringTab(project) {
        const schedules = project.schedules || [];
        const rows = schedules.length === 0
            ? `<tr><td colspan="3" class="placeholder-text">ยังไม่มีรอบการติดตาม</td></tr>`
            : schedules.map(s => `
                <tr data-id="${s.id}">
                    <td>${s.name}</td><td>${s.date}</td>
                    <td><div class="action-buttons">
                        <button class="action-btn" data-action="edit-schedule" title="แก้ไข"><i class="fa-solid fa-pencil"></i></button>
                        <button class="action-btn" data-action="delete" data-type="schedule" title="ลบ"><i class="fa-solid fa-trash-can"></i></button>
                    </div></td>
                </tr>`).join('');

        return `
            <div id="monitoring-tab">
                <div class="header" style="margin-bottom: 1.5rem;">
                    <h3>รอบการติดตามและประเมินผล</h3>
                    <button class="btn btn-primary" data-action="add-schedule"><i class="fa-solid fa-plus"></i> เพิ่มรอบการติดตาม</button>
                </div>
                <div class="table-wrapper"><table class="main-table">
                    <thead><tr><th>ชื่อรอบ</th><th>วันที่</th><th style="width: 150px; text-align: right;">การดำเนินการ</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table></div>
            </div>`;
    }


    _getModalsHTML() {
        const yearOptions = this.config.years.map(y => `<option value="${y}">${y}</option>`).join('');
        const statusOptions = Object.entries(this.config.statuses).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
        const indicatorOptions = this.state.allIndicators.map(i => `<option value="${i.id}">${i.name}</option>`).join('');
        const userOptions = this.state.allUsers.map(u => `<option value="${u.id}">${u.name}</option>`).join('');

        return `
            <!-- Project Form Modal -->
            <div id="form-modal-project" class="modal-backdrop">
                <div class="modal-content" style="max-width: 640px;"><div class="modal-header"><h3 id="modal-title-project"></h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div>
                <form id="project-form" class="modal-body">
                    <div class="grid grid-cols-2">
                        <div><label for="proj-name-th">ชื่อโครงการ (TH)</label><input type="text" id="proj-name-th" class="input" required></div>
                        <div><label for="proj-name-en">ชื่อโครงการ (EN)</label><input type="text" id="proj-name-en" class="input" required></div>
                        <div><label for="proj-year">ปีงบประมาณ</label><select id="proj-year" class="select">${yearOptions}</select></div>
                        <div><label for="proj-status">สถานะ</label><select id="proj-status" class="select">${statusOptions}</select></div>
                    </div>
                    <div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึก</button></div>
                </form></div>
            </div>
            <!-- Activity Form Modal -->
            <div id="form-modal-activity" class="modal-backdrop">
                <div class="modal-content"><div class="modal-header"><h3 id="modal-title-activity"></h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div>
                <form id="activity-form" class="modal-body">
                    <div><label for="activity-name">ชื่อกิจกรรม</label><input type="text" id="activity-name" class="input" required></div>
                    <div style="margin-top: 1rem;"><label for="activity-timeline">ระยะเวลา</label><input type="text" id="activity-timeline" class="input" placeholder="เช่น ม.ค. - มี.ค. 2567" required></div>
                    <div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึก</button></div>
                </form></div>
            </div>
            <!-- Indicator Form Modal -->
            <div id="form-modal-indicator" class="modal-backdrop">
                 <div class="modal-content"><div class="modal-header"><h3 id="modal-title-indicator"></h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div>
                 <form id="indicator-form" class="modal-body">
                    <div><label for="indicator-select">เลือกตัวชี้วัด</label><select id="indicator-select" class="select">${indicatorOptions}</select></div>
                    <div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">เพิ่มตัวชี้วัด</button></div>
                </form></div>
            </div>
            <!-- Evaluator Form Modal -->
             <div id="form-modal-evaluator" class="modal-backdrop">
                 <div class="modal-content"><div class="modal-header"><h3>มอบหมายผู้ประเมิน</h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div>
                 <form id="evaluator-form" class="modal-body">
                    <div><label for="evaluator-select">เลือกผู้ประเมิน</label><select id="evaluator-select" class="select">${userOptions}</select></div>
                    <div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">มอบหมาย</button></div>
                </form></div>
            </div>
            <!-- Schedule Form Modal -->
            <div id="form-modal-schedule" class="modal-backdrop">
                <div class="modal-content"><div class="modal-header"><h3 id="modal-title-schedule"></h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div>
                <form id="schedule-form" class="modal-body">
                    <div><label for="schedule-name">ชื่อรอบ</label><input type="text" id="schedule-name" class="input" required></div>
                    <div style="margin-top: 1rem;"><label for="schedule-date">วันที่</label><input type="date" id="schedule-date" class="input" required></div>
                    <div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึก</button></div>
                </form></div>
            </div>
            <!-- Delete Confirmation Modal -->
            <div id="delete-confirm-modal" class="modal-backdrop">
                <div class="modal-content" style="max-width: 400px; text-align: center;"><div class="modal-body">
                    <i class="fa-solid fa-trash-can" style="font-size: 2.25rem; color: #f87171;"></i>
                    <h3 style="margin-top: 1rem;">ยืนยันการลบ</h3>
                    <p id="delete-confirm-text" style="color: var(--color-text-muted); margin: 0.5rem 0 1.5rem 0;"></p>
                    <div class="button-group" style="justify-content: center;">
                        <button data-action="close-modal" class="btn btn-secondary">ยกเลิก</button>
                        <button data-action="confirm-delete" class="btn btn-danger">ยืนยันการลบ</button>
                    </div>
                </div></div>
            </div>`;
    }

    // --- Event Handling ---
    _bindInitialEventListeners() {
        this.container.off().on('click', '[data-action]', (e) => this._handleActionClick(e));
        this.container.on('submit', 'form', (e) => this._handleFormSubmit(e));
        this.container.on('click', '.nav-tab', (e) => this._handleTabClick(e));
    }
    
    _handleActionClick(e) {
        const target = $(e.currentTarget);
        const action = target.data('action');
        const type = target.data('type');
        const id = parseInt(target.closest('tr, .proj-management-scope').data('id'));
        const itemId = parseInt(target.closest('tr').data('id'));

        switch (action) {
            case 'add-project': this._openFormModal('project'); break;
            case 'edit-project': this._openFormModal('project', id); break;
            case 'add-activity': this._openFormModal('activity'); break;
            case 'edit-activity': this._openFormModal('activity', itemId); break;
            case 'add-indicator': this._openFormModal('indicator', null, {type: type}); break;
            case 'add-evaluator': this._openFormModal('evaluator'); break;
            case 'add-schedule': this._openFormModal('schedule'); break;
            case 'edit-schedule': this._openFormModal('schedule', itemId); break;
            case 'delete': this._openDeleteModal(itemId, type); break;
            case 'confirm-delete': this._executeDelete(); break;
            case 'close-modal': this._hideModal(target.closest('.modal-backdrop')); break;
            case 'view-details': this._navigateToDetails(id); break;
            case 'back-to-list': this._navigateToList(); break;
        }
    }
    
    _handleFormSubmit(e) {
        e.preventDefault();
        const form = $(e.currentTarget);
        const formId = form.attr('id');
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);

        switch(formId) {
            case 'project-form': {
                const formData = {
                    name_th: form.find('#proj-name-th').val().trim(),
                    name_en: form.find('#proj-name-en').val().trim(),
                    year: parseInt(form.find('#proj-year').val()),
                    status: form.find('#proj-status').val(),
                };
                if (this.state.editingProjectId) {
                    const index = this.state.projects.findIndex(p => p.id === this.state.editingProjectId);
                    this.state.projects[index] = { ...this.state.projects[index], ...formData };
                    this._showToast('แก้ไขข้อมูลโครงการเรียบร้อยแล้ว');
                } else {
                    this.state.projects.push({ ...formData, id: Date.now(), activities: [], indicators: {input:[], output:[], outcome:[], impact:[]}, assignedEvaluators:[], schedules:[] });
                    this._showToast('เพิ่มโครงการใหม่แล้ว');
                }
                this._hideModal(form.closest('.modal-backdrop'));
                this.render();
                break;
            }
            case 'activity-form': {
                const formData = { name: form.find('#activity-name').val(), timeline: form.find('#activity-timeline').val() };
                if (this.state.editingItemId) {
                    const activity = project.activities.find(a => a.id === this.state.editingItemId);
                    Object.assign(activity, formData);
                    this._showToast('แก้ไขกิจกรรมแล้ว');
                } else {
                    project.activities.push({ ...formData, id: Date.now() });
                    this._showToast('เพิ่มกิจกรรมแล้ว');
                }
                this._hideModal(form.closest('.modal-backdrop'));
                this.render();
                break;
            }
            case 'indicator-form': {
                const indicatorId = parseInt(form.find('#indicator-select').val());
                const indicator = this.state.allIndicators.find(i => i.id === indicatorId);
                const type = this.state.editingItemId; // Stored type in editingItemId
                project.indicators[type].push({ ...indicator });
                this._showToast('เพิ่มตัวชี้วัดแล้ว');
                this._hideModal(form.closest('.modal-backdrop'));
                this.render();
                break;
            }
            case 'evaluator-form': {
                const userId = parseInt(form.find('#evaluator-select').val());
                const user = this.state.allUsers.find(u => u.id === userId);
                if (!project.assignedEvaluators.some(e => e.id === user.id)) {
                    project.assignedEvaluators.push({ ...user });
                    this._showToast('มอบหมายผู้ประเมินแล้ว');
                } else {
                    this._showToast('ผู้ประเมินนี้ถูกมอบหมายแล้ว', 'error');
                }
                this._hideModal(form.closest('.modal-backdrop'));
                this.render();
                break;
            }
            case 'schedule-form': {
                 const formData = { name: form.find('#schedule-name').val(), date: form.find('#schedule-date').val() };
                if (this.state.editingItemId) {
                    const schedule = project.schedules.find(s => s.id === this.state.editingItemId);
                    Object.assign(schedule, formData);
                    this._showToast('แก้ไขรอบการติดตามแล้ว');
                } else {
                    project.schedules.push({ ...formData, id: Date.now() });
                    this._showToast('เพิ่มรอบการติดตามแล้ว');
                }
                this._hideModal(form.closest('.modal-backdrop'));
                this.render();
                break;
            }
        }
    }

    _handleTabClick(e) {
        this.state.activeTab = $(e.currentTarget).data('tab');
        this.render();
    }
    
    // --- UI Logic & State Management ---
    _loadInitialData() {
        this.state.projects = [
            { id: 1, name_th: 'โครงการพัฒนาระบบ AI อัจฉริยะ', name_en: 'Intelligent AI System Development Project', year: 2567, status: 'ONGOING', activities: [{id: 1, name: 'วิเคราะห์ความต้องการ', timeline: 'ม.ค. - ก.พ. 2567'}], indicators: {input:[{id:101, name: 'ตัวชี้วัดมาตรฐาน A'}], output:[], outcome:[], impact:[]}, assignedEvaluators:[{id: 1, name: 'นายสมชาย เก่งมาก'}], schedules:[{id: 1, name: 'ไตรมาส 1', date: '2024-03-31'}] },
            { id: 2, name_th: 'โครงการวิเคราะห์ข้อมูลขนาดใหญ่', name_en: 'Big Data Analytics Project', year: 2567, status: 'COMPLETED', activities: [], indicators: {input:[], output:[], outcome:[], impact:[]}, assignedEvaluators:[], schedules:[] },
        ];
    }
    
    _openFormModal(type, id = null, options = {}) {
        this.state.editingProjectId = (type === 'project') ? id : this.state.selectedProjectId;
        this.state.editingItemId = (type !== 'project') ? id : null;
        const modal = this.container.find(`#form-modal-${type}`);
        const form = modal.find('form').trigger('reset');

        switch(type) {
            case 'project':
                modal.find('#modal-title-project').text(id ? 'แก้ไขโครงการ' : 'เพิ่มโครงการใหม่');
                if(id) {
                    const project = this.state.projects.find(p => p.id === id);
                    form.find('#proj-name-th').val(project.name_th);
                    form.find('#proj-name-en').val(project.name_en);
                    form.find('#proj-year').val(project.year);
                    form.find('#proj-status').val(project.status);
                }
                break;
            case 'activity':
                modal.find('#modal-title-activity').text(id ? 'แก้ไขกิจกรรม' : 'เพิ่มกิจกรรมใหม่');
                if(id) {
                    const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
                    const activity = project.activities.find(a => a.id === id);
                    form.find('#activity-name').val(activity.name);
                    form.find('#activity-timeline').val(activity.timeline);
                }
                break;
            case 'indicator':
                const indicatorTypeName = this.config.indicatorTypes[options.type];
                this.state.editingItemId = options.type; // Use this to store type for submit handler
                modal.find('#modal-title-indicator').text(`เพิ่มตัวชี้วัด (${indicatorTypeName})`);
                break;
            case 'schedule':
                 modal.find('#modal-title-schedule').text(id ? 'แก้ไขรอบการติดตาม' : 'เพิ่มรอบการติดตามใหม่');
                if(id) {
                    const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
                    const schedule = project.schedules.find(s => s.id === id);
                    form.find('#schedule-name').val(schedule.name);
                    form.find('#schedule-date').val(schedule.date);
                }
                break;
        }
        this._showModal(modal);
    }
    
    _openDeleteModal(id, type) {
        this.state.deleteAction = { id, type };
        let name = '';
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId || p.id === id);
        switch(type){
            case 'project': name = project.name_th; break;
            case 'activity': name = project.activities.find(a => a.id === id).name; break;
            case 'schedule': name = project.schedules.find(s => s.id === id).name; break;
            case 'evaluator': name = project.assignedEvaluators.find(e => e.id === id).name; break;
            default: // indicators
                const indicatorType = type.split('-')[1];
                name = project.indicators[indicatorType].find(i => i.id === id).name;
                break;
        }
        this.container.find('#delete-confirm-text').text(`คุณแน่ใจหรือไม่ว่าต้องการลบ "${name}"?`);
        this._showModal(this.container.find('#delete-confirm-modal'));
    }

    _executeDelete() {
        if (!this.state.deleteAction) return;
        const { id, type } = this.state.deleteAction;
        let message = '';
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId || p.id === id);

        if (type === 'project') {
            this.state.projects = this.state.projects.filter(p => p.id !== id);
            this._navigateToList(); // Go back to list after deleting current project
            message = 'ลบโครงการเรียบร้อยแล้ว';
        } else {
            if (type === 'activity') {
                project.activities = project.activities.filter(a => a.id !== id);
                message = 'ลบกิจกรรมแล้ว';
            } else if (type.startsWith('indicator-')) {
                const indicatorType = type.split('-')[1];
                project.indicators[indicatorType] = project.indicators[indicatorType].filter(i => i.id !== id);
                message = 'ลบตัวชี้วัดแล้ว';
            } else if (type === 'evaluator') {
                project.assignedEvaluators = project.assignedEvaluators.filter(e => e.id !== id);
                message = 'ยกเลิกผู้ประเมินแล้ว';
            } else if (type === 'schedule') {
                project.schedules = project.schedules.filter(s => s.id !== id);
                message = 'ลบรอบการติดตามแล้ว';
            }
            this.render(); // Re-render detail view
        }
        
        this._hideModal(this.container.find('#delete-confirm-modal'));
        this._showToast(message);
        this.state.deleteAction = null;
    }
    
    _navigateToDetails(id) {
        this.state.selectedProjectId = id;
        this.state.view = 'details';
        this.state.activeTab = 'details';
        this.render();
    }
    
    _navigateToList() {
        this.state.selectedProjectId = null;
        this.state.view = 'list';
        this.render();
    }

    // --- Helper Functions ---
    _showModal(modal) { modal.addClass('show'); }
    _hideModal(modal) { modal.removeClass('show'); }
    _showToast(message, type = 'success') {
        const toast = this.container.find('#toast-notification');
        if (toast.length === 0) return;
        toast.find('#toast-message').text(message);
        toast.find('#toast-icon').attr('class', type === 'success' ? 'fa-solid fa-check-circle toast-success' : 'fa-solid fa-exclamation-circle toast-error');
        toast.addClass('show');
        setTimeout(() => toast.removeClass('show'), 3000);
    }
}

