export default class ProjManagement {
    container = null; 
    elements = {};
    state = {
        currentView: 'list', // 'list' or 'details'
        projects: [], 
        filteredProjects: [], 
        currentPage: 1, 
        itemsPerPage: 10,
        outputTypes: [], 
        evaluators: [], 
        selectedProjectId: null, 
        activeTab: 'outputs', // 'outputs', 'evaluators', 'plan'
        editingOutputId: null, 
        editingPlanTaskId: null,
        selectedEvaluator: null,
        deleteAction: null,
        activities: [] 
    };

    constructor({ container, onInit }) { 
        if (!container) {
            throw new Error("A container element must be provided.");
        }
        this.container = container;
        this.render(); 
        this.init(); 
        if (typeof onInit === 'function') {
            onInit(this);
        }
    }

    render() {
        const html = `
            <div class="merl-module-container proj-management-scope">
                <!-- View 1: Project List -->
                <div id="project-list-view" class="space-y-6">
                     <div class="header"><div><h2>จัดการโครงการ</h2><p>เลือกโครงการเพื่อจัดการข้อมูลผลผลิต, ผู้ประเมิน และแผนการดำเนินงาน</p></div></div>
                    <div class="panel">
                        <div class="toolbar"><div class="search-filter-group"><div class="search-wrapper"><i class="fa-solid fa-search"></i><input type="text" id="project-search-input" placeholder="ค้นหาโครงการ..." class="search-input"></div><select id="project-year-filter"></select></div></div>
                        <div class="table-wrapper"><table class="main-table"><thead><tr><th>ชื่อโครงการ</th><th>หัวหน้าโครงการ</th><th>ปีงบประมาณ</th><th>ผู้ประเมิน</th><th style="width: 180px;"></th></tr></thead><tbody id="project-list-table-body"></tbody></table></div>
                        <div id="project-list-pagination-container" class="pagination-container"></div>
                    </div>
                </div>

                <!-- View 2: Project Management Details -->
                <div id="project-management-view" class="space-y-6 hidden">
                    <div id="breadcrumb-container" class="breadcrumb"></div>
                    <div class="header"><h2 id="project-title-header"></h2> <div class="button-group" style="margin-top:0;"><button id="save-all-btn" class="btn btn-primary"><i class="fa-solid fa-save"></i> บันทึกการตั้งค่าทั้งหมด</button></div></div>
                    <div class="panel panel-padding"><h4 class="panel-title" style="margin-bottom: 1rem;"><i class="fa-solid fa-clipboard-list"></i> รายละเอียดโครงการ</h4><div id="project-details-container"></div></div>
                    <div class="tabs"><nav id="tab-nav"></nav></div>
                    
                    <!-- Tab: Outputs -->
                    <div id="outputs-tab-content" class="tab-content"><div class="panel"><div class="panel-header-actions"><h4 class="panel-title"><i class="fa-solid fa-cubes"></i> ผลผลิตของโครงการ</h4><button data-action="add-output" class="btn btn-primary"><i class="fa-solid fa-plus"></i> เพิ่มผลผลิต</button></div><div class="table-wrapper"><table class="main-table"><thead><tr><th>ชื่อผลผลิต</th><th>ประเภท</th><th>ไฟล์แนบ</th><th style="width: 150px; text-align: right;">การดำเนินการ</th></tr></thead><tbody id="output-list-table-body"></tbody></table></div></div></div>
                    
                    <!-- Tab: Evaluators -->
                    <div id="evaluators-tab-content" class="tab-content hidden">
                        <div class="panel">
                            <div class="panel-padding">
                                <h4 class="panel-title" style="margin-bottom: 1.5rem;"><i class="fa-solid fa-user-plus"></i> เพิ่มผู้ประเมิน</h4>
                                <form id="assign-form" class="form-grid-assign">
                                    <div class="autocomplete-wrapper"><label for="evaluator-search">ค้นหาผู้ประเมิน</label><input type="text" id="evaluator-search" placeholder="พิมพ์เพื่อค้นหา..." autocomplete="off" required><div id="evaluator-search-results" class="autocomplete-results hidden"></div></div>
                                    <div><label>ประเภทผู้ประเมิน</label><select id="evaluator-type-select"><option value="ผู้เชี่ยวชาญ">ผู้เชี่ยวชาญ</option><option value="ผู้ทรงคุณวุฒิ">ผู้ทรงคุณวุฒิ</option></select></div>
                                    <div class="multi-select-container"><label>ขอบเขตการประเมิน</label><button type="button" id="scope-select-btn" class="multi-select-btn"><span id="scope-select-text" class="multi-select-text placeholder">-- เลือกประเภทผลผลิต --</span><i class="fa-solid fa-chevron-down"></i></button><div id="scope-select-dropdown" class="multi-select-dropdown"></div></div>
                                    <button type="submit" class="btn btn-primary" style="height: 44px;">ส่งคำเชิญ</button>
                                </form>
                            </div>
                            <div class="panel-header-actions" style="border-top: 1px solid var(--color-border);"><h4 class="panel-title"><i class="fa-solid fa-users-viewfinder"></i> ผู้ประเมินที่ได้รับมอบหมาย</h4></div>
                            <div class="table-wrapper"><table class="main-table"><thead><tr><th>ชื่อผู้ประเมิน</th><th>ประเภท</th><th>ขอบเขตการประเมิน</th><th>สถานะ</th><th style="width: 150px; text-align: right;">การดำเนินการ</th></tr></thead><tbody id="assigned-list-table-body"></tbody></table></div>
                        </div>
                    </div>
                    
                    <!-- Tab: Plan (Merged from ProjEvalSetup) -->
                     <div id="plan-tab-content" class="tab-content hidden space-y-6">
                        <div class="panel">
                            <h3 class="sub-header">กำหนดรอบการติดตามโครงการ</h3>
                            <div class="tabs">
                                <button class="sub-tab-link active" data-tab="by-gantt">ตามแผนกำหนดการดำเนินกิจกรรม</button>
                                <button class="sub-tab-link" data-tab="by-period">กำหนดตามระยะเวลา</button>
                            </div>
                            <div id="by-gantt-content" class="sub-tab-content active">
                                <form id="add-activity-form" class="add-activity-form">
                                    <div><label for="activity-name">ชื่อกิจกรรม</label><input type="text" id="activity-name" required></div>
                                    <div><label for="activity-start">วันที่เริ่มต้น</label><input type="date" id="activity-start" required></div>
                                    <div><label for="activity-end">วันที่สิ้นสุด</label><input type="date" id="activity-end" required></div>
                                    <button type="submit" class="btn btn-primary"><i class="fa-solid fa-plus"></i> เพิ่มกิจกรรม</button>
                                </form>
                                <div class="table-wrapper">
                                    <table class="main-table">
                                        <thead><tr><th>กิจกรรม</th><th>เริ่ม</th><th>สิ้นสุด</th><th>ความคืบหน้า</th><th>รายงาน</th><th>ประเมิน</th></tr></thead>
                                        <tbody id="task-table-body"></tbody>
                                    </table>
                                </div>
                                <div class="gantt-container" id="gantt-container"></div>
                            </div>
                            <div id="by-period-content" class="sub-tab-content">
                                <p>กำหนดรอบการติดตามด้วยตนเอง เช่น ทุก 3 เดือน หรือกำหนดวันที่เฉพาะ</p>
                                <form class="form-grid" style="align-items: flex-end; max-width: 500px;">
                                    <div><label for="schedule-interval">ติดตามทุก</label><select id="schedule-interval"><option value="3">3 เดือน</option><option value="6">6 เดือน</option></select></div>
                                    <button type="button" class="btn btn-secondary"><i class="fa-solid fa-plus"></i> เพิ่มรอบติดตาม</button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Modals -->
                <div id="output-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3 id="output-modal-title"></h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><form id="output-form" class="modal-body"><div><label for="output-type">ประเภทผลผลิต</label><select id="output-form-type" required></select></div><div style="margin-top: 1rem;"><label for="output-name">ชื่อผลผลิต</label><input type="text" id="output-name" required></div><div style="margin-top: 1rem;"><label for="output-description">รายละเอียด</label><textarea id="output-description" rows="3"></textarea></div><div style="margin-top: 1rem;"><label for="output-file">ไฟล์แนบ (ถ้ามี)</label><input type="file" id="output-file"></div><div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึก</button></div></form></div></div>
                <div id="delete-confirm-modal" class="modal-backdrop"><div class="modal-content confirm-modal-content" style="max-width: 400px; text-align: center;"><div class="modal-body"><i class="fa-solid fa-triangle-exclamation"></i><h3 style="margin: 1rem 0 0.5rem 0;">ยืนยันการลบ</h3><p id="delete-confirm-text"></p><div class="button-group" style="justify-content: center;"><button data-action="close-modal" class="btn btn-secondary">ยกเลิก</button><button id="confirm-delete-btn" class="btn btn-danger">ยืนยันการลบ</button></div></div></div></div>
                
                <div id="progress-report-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3 id="report-modal-title">รายงานความก้าวหน้า</h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><form class="modal-body"><input type="hidden" id="report-activity-index"><div><label for="report-progress-percent">ความคืบหน้า (%)</label><input type="number" id="report-progress-percent" min="0" max="100"></div><div style="margin-top: 1rem;"><label for="report-details">ผลการดำเนินงาน</label><textarea id="report-details" rows="4"></textarea></div><div style="margin-top: 1rem;"><label for="report-file">แนบไฟล์หลักฐาน</label><input type="file" id="report-file"></div><div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึกรายงาน</button></div></form></div></div>
                <div id="progress-evaluate-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3 id="evaluate-modal-title">ประเมินความก้าวหน้า</h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><form class="modal-body"><input type="hidden" id="evaluate-activity-index"><div style="margin-top: 1rem;"><label for="evaluate-details">ข้อเสนอแนะ / ผลการประเมิน</label><textarea id="evaluate-details" rows="4"></textarea></div><div style="margin-top: 1rem;"><label for="evaluate-file">แนบไฟล์ (ถ้ามี)</label><input type="file" id="evaluate-file"></div><div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึกผลประเมิน</button></div></form></div></div>

                <div id="toast-notification" class="toast"><i id="toast-icon" class="toast-icon"></i><span id="toast-message"></span></div>
            </div>`;
        this.container.html(html);
    }

    init() {
        this.elements = {
            listView: this.container.find('#project-list-view'), detailsView: this.container.find('#project-management-view'),
            projectListBody: this.container.find('#project-list-table-body'), projectSearchInput: this.container.find('#project-search-input'),
            projectYearFilter: this.container.find('#project-year-filter'), projectPagination: this.container.find('#project-list-pagination-container'),
            breadcrumb: this.container.find('#breadcrumb-container'), projectTitleHeader: this.container.find('#project-title-header'),
            projectDetailsContainer: this.container.find('#project-details-container'), 
            tabNav: this.container.find('#tab-nav'),
            tabContents: this.container.find('.tab-content'),
            
            // Output Tab
            outputListBody: this.container.find('#output-list-table-body'), 
            outputModal: this.container.find('#output-modal'),
            outputForm: this.container.find('#output-form'), 
            
            // Evaluator Tab
            assignForm: this.container.find('#assign-form'),
            evaluatorSearchInput: this.container.find('#evaluator-search'), 
            evaluatorSearchResults: this.container.find('#evaluator-search-results'),
            scopeSelectBtn: this.container.find('#scope-select-btn'), 
            scopeSelectText: this.container.find('#scope-select-text'), 
            scopeSelectDropdown: this.container.find('#scope-select-dropdown'),
            assignedListBody: this.container.find('#assigned-list-table-body'),
            
            // Plan Tab (New)
            subTabs: this.container.find('.sub-tab-link'),
            subTabContents: this.container.find('.sub-tab-content'),
            addActivityForm: this.container.find('#add-activity-form'),
            taskTableBody: this.container.find('#task-table-body'),
            ganttContainer: this.container.find('#gantt-container'),
            reportModal: this.container.find('#progress-report-modal'),
            reportModalTitle: this.container.find('#report-modal-title'),
            evaluateModal: this.container.find('#progress-evaluate-modal'),
            evaluateModalTitle: this.container.find('#evaluate-modal-title'),

            // General
            deleteConfirmModal: this.container.find('#delete-confirm-modal'),
            toast: this.container.find('#toast-notification'),
        };
        this._loadInitialData(); 
        this._renderAll(); 
        this._setupEventListeners();
    }

    _loadInitialData() {
        this.state.evaluators = [{ id: 10, name: 'นายประเมิน เก่งมาก', email: 'pramern.k@expert.com' }, { id: 11, name: 'นางสาวประภา ชำนาญกิจ', email: 'prapa.c@expert.com' }, { id: 12, name: 'ดร.วิชัย เชี่ยวชาญ', email: 'vichai.c@expert.com' }];
        this.state.projects = Array.from({ length: 25 }, (_, i) => ({ 
            id: i + 1, name: `โครงการพัฒนาซอฟต์แวร์อัจฉริยะ ${i + 1}`, leader: 'รศ.ดร.สมชาย ใจดี', year: 2024 + (i % 3), budget: 500000 + (i * 10000), 
            outputs: Array.from({length: Math.floor(Math.random() * 3)+1}, (v, k) => ({ id: (i+1)*100 + k, name: `ผลผลิต ${k+1}: Prototype`, type: k % 2 === 0 ? 'ระบบ' : 'อัลกอริธึม', description: 'รายละเอียดของผลผลิตชิ้นนี้', file: `file_${(i+1)*100+k}.pdf`})), 
            assignedEvaluators: i % 2 === 0 ? [{ id: 100+i, evaluatorId: 10, type: 'ผู้เชี่ยวชาญ', outputTypes: ['ระบบ'], status: 'Evaluated' }] : [],
            activities: i % 2 === 0 ? [
                { id: (i+1)*1000+1, name: 'ศึกษาข้อมูลที่เกี่ยวข้องฯ', start: '2025-04-01', end: '2025-05-31', progress: 100 },
                { id: (i+1)*1000+2, name: 'ออกแบบกระบวนการติดตามและประเมิน', start: '2025-06-15', end: '2025-08-10', progress: 70 },
                { id: (i+1)*1000+3, name: 'ออกแบบระบบฐานข้อมูล', start: '2025-08-01', end: '2025-09-20', progress: 35 },
            ] : []
        }));
        this.state.filteredProjects = [...this.state.projects];
        this.state.outputTypes = ['ระบบ', 'อัลกอริธึม', 'ฐานข้อมูล', 'ชุดข้อมูล', 'บทความวิชาการ'];
    }

    // --- Main Render Logic ---
    _renderAll() {
        if (this.state.currentView === 'list') {
            this.elements.listView.removeClass('hidden'); 
            this.elements.detailsView.addClass('hidden');
            this._applyProjectFilters(); 
            this._renderProjectList(); 
            this._renderProjectPagination(); 
            this._renderYearFilter();
        } else {
            this.elements.listView.addClass('hidden'); 
            this.elements.detailsView.removeClass('hidden');
            this._renderDetailsView();
        }
    }

    _renderDetailsView() {
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        if (!project) return;
        
        this.state.activities = project.activities || [];

        this.elements.breadcrumb.html(`<a href="#" class="breadcrumb-link" data-action="go-back">จัดการโครงการ</a><span class="breadcrumb-separator">/</span><span class="breadcrumb-current">${project.name}</span>`);
        this.elements.projectTitleHeader.text(project.name);
        this.elements.projectDetailsContainer.html(`<div class="details-grid"><div class="details-item"><span class="label-cell">หัวหน้าโครงการ</span><span>${project.leader}</span></div><div class="details-item"><span class="label-cell">ปีงบประมาณ</span><span>${project.year}</span></div><div class="details-item"><span class="label-cell">งบประมาณ</span><span>${new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(project.budget)}</span></div></div>`);
        this._renderTabs();
    }
    _renderTabs(){
        const tabs = [ { id: 'outputs', label: 'ข้อมูลผลผลิต' }, { id: 'evaluators', label: 'ผู้ประเมิน' }, { id: 'plan', label: 'แผนการดำเนินงาน' } ];
        this.elements.tabNav.html(tabs.map(t => `<button data-action="switch-tab" data-tab="${t.id}" class="tab-link ${this.state.activeTab === t.id ? 'active' : ''}">${t.label}</button>`).join(''));
        
        this.elements.tabContents.addClass('hidden');
        const activeContent = this.container.find(`#${this.state.activeTab}-tab-content`);
        activeContent.removeClass('hidden');

        switch(this.state.activeTab) {
            case 'outputs': this._renderOutputsTab(); break;
            case 'evaluators': this._renderEvaluatorsTab(); break;
            case 'plan': this._renderPlanTab(); break;
        }
    }

    // --- Tab Specific Render Functions ---
    _renderOutputsTab() { 
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        if(!project || project.outputs.length === 0) {
            this.elements.outputListBody.html(`<tr><td colspan="4" class="placeholder-text">ยังไม่มีผลผลิตในโครงการนี้</td></tr>`);
            return;
        }
        this.elements.outputListBody.html(project.outputs.map(o => `
            <tr>
                <td><div class="item-name">${o.name}</div><div class="item-subtext">${o.description || ''}</div></td>
                <td>${o.type}</td>
                <td>${o.file ? `<a href="#" class="breadcrumb-link"><i class="fa-solid fa-link"></i> ${o.file}</a>` : '-'}</td>
                <td class="action-buttons">
                    <button class="action-btn" data-action="edit-output" data-id="${o.id}" title="แก้ไข"><i class="fa-solid fa-pencil"></i></button>
                    <button class="action-btn" data-action="delete-output" data-id="${o.id}" title="ลบ"><i class="fa-solid fa-trash-can"></i></button>
                </td>
            </tr>
        `).join(''));
    }
    _renderEvaluatorsTab() { 
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        const allOutputTypes = [...new Set(project.outputs.map(o => o.type))];

        this.elements.scopeSelectDropdown.html(allOutputTypes.map(type => `<label class="multi-select-option"><input type="checkbox" value="${type}"> ${type}</label>`).join(''));
        
        if(!project || project.assignedEvaluators.length === 0) {
            this.elements.assignedListBody.html(`<tr><td colspan="5" class="placeholder-text">ยังไม่มีผู้ประเมินที่ได้รับมอบหมาย</td></tr>`);
            return;
        }
        this.elements.assignedListBody.html(project.assignedEvaluators.map(ae => {
            const evaluator = this.state.evaluators.find(e => e.id === ae.evaluatorId);
            const statusClass = `status-${ae.status.toLowerCase().replace(' ', '-')}`;
            return `
                <tr>
                    <td><div class="item-name">${evaluator.name}</div><div class="item-subtext">${evaluator.email}</div></td>
                    <td>${ae.type}</td>
                    <td>${ae.outputTypes.join(', ')}</td>
                    <td><span class="status-badge ${statusClass}">${ae.status}</span></td>
                    <td class="action-buttons"><button class="action-btn" data-action="delete-evaluator" data-id="${ae.id}" title="ยกเลิก"><i class="fa-solid fa-user-minus"></i></button></td>
                </tr>
            `
        }).join(''));
    }
    _renderPlanTab() { 
       this._renderTaskTable();
       this._renderGanttChart();
    }
    _renderTaskTable() {
        const tableHtml = this.state.activities.map((activity, index) => `
            <tr data-id="${activity.id}">
                <td>${activity.name}</td>
                <td>${activity.start}</td>
                <td>${activity.end}</td>
                <td><div class="progress-bar-container"><div class="progress-bar" style="width: ${activity.progress}%">${activity.progress}%</div></div></td>
                <td><button class="btn btn-sm btn-secondary" data-action="report-progress" data-index="${index}"><i class="fa-solid fa-file-alt"></i></button></td>
                <td><button class="btn btn-sm btn-secondary" data-action="evaluate-progress" data-index="${index}"><i class="fa-solid fa-check-to-slot"></i></button></td>
            </tr>
        `).join('');
        this.elements.taskTableBody.html(tableHtml || `<tr><td colspan="6" class="placeholder-text">ยังไม่มีกิจกรรมในแผนงาน</td></tr>`);
    }
    _renderGanttChart() {
        const activities = this.state.activities;
        if(activities.length === 0) {
            this.elements.ganttContainer.html('<p style="text-align: center; color: var(--color-text-muted);">ไม่มีกิจกรรมในแผนงาน</p>');
            return;
        };

        const projectStart = new Date(activities.reduce((min, a) => new Date(a.start) < new Date(min) ? a.start : min, activities[0].start));
        const projectEnd = new Date(activities.reduce((max, a) => new Date(a.end) > new Date(max) ? a.end : max, activities[0].end));
        
        projectStart.setDate(projectStart.getDate() - 5);
        projectEnd.setDate(projectEnd.getDate() + 5);

        const totalDuration = (projectEnd - projectStart) / (1000 * 60 * 60 * 24);
        
        const rowsHtml = activities.map((activity, index) => {
            const start = new Date(activity.start);
            const end = new Date(activity.end);
            const left = ((start - projectStart) / (1000 * 60 * 60 * 24) / totalDuration) * 100;
            const width = Math.max(((end - start) / (1000 * 60 * 60 * 24) / totalDuration) * 100, 0.5);

            return `
                <div class="gantt-row">
                    <div class="gantt-activity-name" title="${activity.name}" style="grid-row: ${index + 2};">${activity.name}</div>
                    <div class="gantt-bar-wrapper" style="grid-row: ${index + 2};">
                        <div class="gantt-bar" style="left: ${left}%; width: ${width}%;" title="${activity.name} (${activity.progress}%)">
                            <div class="gantt-bar-progress" style="width: ${activity.progress}%;">${activity.name}</div>
                        </div>
                    </div>
                </div>`;
        }).join('');

        this.elements.ganttContainer.html(`
            <div class="gantt-grid" style="grid-template-columns: 250px 1fr;">
                <div class="gantt-header"><div>กิจกรรม</div><div>ไทม์ไลน์</div></div>
                ${rowsHtml}
            </div>`);
    }
    
    // --- Other Render Functions (List, Pagination, etc) ---
    _renderProjectList() {
        const start = (this.state.currentPage - 1) * this.state.itemsPerPage; const end = start + this.state.itemsPerPage;
        const paginatedProjects = this.state.filteredProjects.slice(start, end);
        if(paginatedProjects.length === 0){ this.elements.projectListBody.html(`<tr><td colspan="5" class="placeholder-text">ไม่พบข้อมูลโครงการ</td></tr>`); return; }
        this.elements.projectListBody.html(paginatedProjects.map(p => `
            <tr>
                <td><div class="item-name">${p.name}</div><div class="item-subtext">${p.leader}</div></td><td>${p.leader}</td><td>${p.year}</td><td>${p.assignedEvaluators.length > 0 ? `<span class="status-badge status-accepted">${p.assignedEvaluators.length} คน</span>` : '<span class="status-badge status-pending">ยังไม่กำหนด</span>'}</td>
                <td style="text-align: right;"><button class="btn btn-primary btn-sm" data-action="manage-project" data-id="${p.id}"><i class="fa-solid fa-folder-open"></i> จัดการโครงการ</button></td>
            </tr>`).join(''));
    }
    _renderProjectPagination() {
        const totalItems = this.state.filteredProjects.length;
        if (totalItems <= this.state.itemsPerPage) { this.elements.projectPagination.html(''); return; }
        const totalPages = Math.ceil(totalItems / this.state.itemsPerPage);
        this.elements.projectPagination.html(`<div class="pagination-info">แสดง ${((this.state.currentPage - 1) * this.state.itemsPerPage) + 1} - ${Math.min(this.state.currentPage * this.state.itemsPerPage, totalItems)} จาก ${totalItems}</div><div class="pagination-nav"><button class="page-link" data-page-action="prev" ${this.state.currentPage === 1 ? 'disabled' : ''}><i class="fa-solid fa-chevron-left"></i></button>${Array.from({length: totalPages}, (_,i) => `<button class="page-link ${i+1 === this.state.currentPage ? 'active' : ''}" data-page="${i+1}">${i+1}</button>`).join('')}<button class="page-link" data-page-action="next" ${this.state.currentPage === totalPages ? 'disabled' : ''}><i class="fa-solid fa-chevron-right"></i></button></div>`);
    }
    _renderYearFilter() {
        const years = [...new Set(this.state.projects.map(p => p.year))].sort((a, b) => b - a);
        const currentVal = this.elements.projectYearFilter.val();
        this.elements.projectYearFilter.html('<option value="">ทุกปีงบประมาณ</option>' + years.map(y => `<option value="${y}" ${currentVal == y ? 'selected' : ''}>${y}</option>`).join(''));
    }
    _applyProjectFilters() {
        const searchTerm = this.elements.projectSearchInput.val().toLowerCase();
        const yearTerm = this.elements.projectYearFilter.val();
        this.state.filteredProjects = this.state.projects.filter(p => (p.name.toLowerCase().includes(searchTerm) || p.leader.toLowerCase().includes(searchTerm)) && (yearTerm ? p.year == yearTerm : true));
        this.state.currentPage = 1;
    }
   
    // --- UI Helper Functions ---
    _updateScopeSelectText() { 
        const checked = this.elements.scopeSelectDropdown.find('input:checked');
        if (checked.length === 0) {
            this.elements.scopeSelectText.text('-- เลือกประเภทผลผลิต --').addClass('placeholder');
        } else {
            this.elements.scopeSelectText.text(`${checked.length} รายการที่เลือก`).removeClass('placeholder');
        }
    }
    _showModal(modal) { modal.addClass('show'); }
    _hideModal(modal) { modal.removeClass('show'); }
    _showToast(message, type = 'success') {
        this.elements.toast.removeClass('success error').addClass(type);
        this.elements.toast.find('#toast-icon').attr('class', `toast-icon fa-solid ${type === 'success' ? 'fa-check-circle' : 'fa-times-circle'}`);
        this.elements.toast.find('#toast-message').text(message);
        this.elements.toast.addClass('show');
        setTimeout(() => this.elements.toast.removeClass('show'), 4000);
    }
    
    // --- Event Handlers & Logic ---
    _setupEventListeners() {
        this.container.off(); 
        
        this.container.on('click', '[data-action]', (e) => {
            e.preventDefault();
            const actionBtn = $(e.currentTarget);
            const action = actionBtn.data('action');
            const id = actionBtn.data('id');
            const index = actionBtn.data('index');

            switch(action) {
                case 'manage-project': this._switchView('details', id); break;
                case 'go-back': this._switchView('list'); break;
                case 'switch-tab': this.state.activeTab = actionBtn.data('tab'); this._renderTabs(); break;
                
                case 'add-output': this._openOutputModal(); break;
                case 'edit-output': this._openOutputModal(id); break;
                case 'delete-output': this._confirmDelete('output', id, 'ผลผลิต'); break;
                
                case 'delete-evaluator': this._confirmDelete('evaluator', id, 'ผู้ประเมิน'); break;
                case 'select-evaluator': this._selectEvaluator(id); break;
                case 'close-modal': this._hideModal(actionBtn.closest('.modal-backdrop')); break;
                
                case 'report-progress': this._openReportModal(index); break;
                case 'evaluate-progress': this._openEvaluateModal(index); break;
            }
        });

        // Form submissions
        this.elements.outputForm.on('submit', (e) => this._handleSaveOutput(e));
        this.elements.assignForm.on('submit', (e) => this._handleAssignEvaluator(e));
        this.elements.addActivityForm.on('submit', (e) => this._handleAddActivity(e));
        this.container.on('submit', '#progress-report-modal form', (e) => this._handleSaveReport(e));
        this.container.on('submit', '#progress-evaluate-modal form', (e) => this._handleSaveEvaluation(e));

        // Filters & Pagination
        this.elements.projectSearchInput.on('input', () => { this._applyProjectFilters(); this._renderProjectList(); this._renderProjectPagination(); });
        this.elements.projectYearFilter.on('change', () => { this._applyProjectFilters(); this._renderProjectList(); this._renderProjectPagination(); });
        this.elements.projectPagination.on('click', '.page-link', (e) => this._handlePagination(e));

        // Sub-tabs in Plan
        this.elements.subTabs.on('click', (e) => {
            const tabId = $(e.currentTarget).data('tab');
            this.elements.subTabs.removeClass('active');
            this.elements.subTabContents.removeClass('active');
            $(e.currentTarget).addClass('active');
            this.container.find(`#${tabId}-content`).addClass('active');
        });

        // Other UI interactions
        this.elements.evaluatorSearchInput.on('input', (e) => this._handleEvaluatorSearch(e));
        this.elements.scopeSelectBtn.on('click', () => this.elements.scopeSelectDropdown.toggleClass('show'));
        this.elements.scopeSelectDropdown.on('change', 'input', () => this._updateScopeSelectText());
        $(document).on('click', (e) => {
             if (!$(e.target).closest('.autocomplete-wrapper').length) { this.elements.evaluatorSearchResults.addClass('hidden'); }
             if (!$(e.target).closest('.multi-select-container').length) { this.elements.scopeSelectDropdown.removeClass('show'); }
        });
        this.container.find('#confirm-delete-btn').on('click', () => this._handleDelete());
        this.container.find('#save-all-btn').on('click', () => this._showToast('บันทึกการตั้งค่าทั้งหมดแล้ว'));
    }

    _switchView(view, id = null){
        this.state.currentView = view;
        this.state.selectedProjectId = id;
        if(view === 'details') this.state.activeTab = 'outputs';
        this._renderAll();
    }
    
    // --- Handlers for specific actions ---
    _openReportModal(index) {
        const activity = this.state.activities[index];
        this.elements.reportModalTitle.text(`รายงานความก้าวหน้า: ${activity.name}`);
        this.elements.reportModal.find('#report-activity-index').val(index);
        this.elements.reportModal.find('#report-progress-percent').val(activity.progress);
        this.elements.reportModal.find('#report-details').val(''); 
        this.elements.reportModal.find('#report-file').val(''); 
        this._showModal(this.elements.reportModal);
    }
     _openEvaluateModal(index) {
        const activity = this.state.activities[index];
        this.elements.evaluateModalTitle.text(`ประเมินความก้าวหน้า: ${activity.name}`);
        this.elements.evaluateModal.find('#evaluate-activity-index').val(index);
        this.elements.evaluateModal.find('form')[0].reset();
        this._showModal(this.elements.evaluateModal);
    }

    _handleAddActivity(e) {
        e.preventDefault();
        const newActivity = {
            id: Date.now(),
            name: this.elements.addActivityForm.find('#activity-name').val(),
            start: this.elements.addActivityForm.find('#activity-start').val(),
            end: this.elements.addActivityForm.find('#activity-end').val(),
            progress: 0
        };
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        if(project) {
            if(!project.activities) project.activities = [];
            project.activities.push(newActivity);
            project.activities.sort((a,b) => new Date(a.start) - new Date(b.start));
            this.state.activities = project.activities;
        }
        this._renderPlanTab();
        this.elements.addActivityForm[0].reset();
        this._showToast('เพิ่มกิจกรรมใหม่ในแผนแล้ว');
    }
    _handleSaveReport(e) { 
        e.preventDefault(); 
        this._hideModal(this.elements.reportModal); 
        this._showToast('บันทึกรายงานแล้ว'); 
    }
    _handleSaveEvaluation(e) { 
        e.preventDefault(); 
        this._hideModal(this.elements.evaluateModal); 
        this._showToast('บันทึกผลประเมินแล้ว'); 
    }

    _handlePagination(e) {
        const target = $(e.currentTarget);
        if(target.is(':disabled')) return;
        const action = target.data('page-action');
        if(action === 'prev') this.state.currentPage--;
        else if (action === 'next') this.state.currentPage++;
        else this.state.currentPage = target.data('page');
        this._renderProjectList();
        this._renderProjectPagination();
    }
    _openOutputModal(id = null) {
        this.state.editingOutputId = id;
        this.elements.outputForm[0].reset();
        this.elements.outputForm.find('#output-form-type').html(this.state.outputTypes.map(t => `<option value="${t}">${t}</option>`).join(''));
        if(id) {
            const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
            const output = project.outputs.find(o => o.id === id);
            this.elements.outputModal.find('#output-modal-title').text('แก้ไขผลผลิต');
            this.elements.outputForm.find('#output-name').val(output.name);
            this.elements.outputForm.find('#output-form-type').val(output.type);
            this.elements.outputForm.find('#output-description').val(output.description);
        } else {
            this.elements.outputModal.find('#output-modal-title').text('เพิ่มผลผลิตใหม่');
        }
        this._showModal(this.elements.outputModal);
    }
    _handleSaveOutput(e) {
        e.preventDefault();
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        const data = {
            name: this.elements.outputForm.find('#output-name').val(),
            type: this.elements.outputForm.find('#output-form-type').val(),
            description: this.elements.outputForm.find('#output-description').val(),
            file: this.elements.outputForm.find('#output-file').val().split('\\').pop() || null,
        };
        if(this.state.editingOutputId) {
            const index = project.outputs.findIndex(o => o.id === this.state.editingOutputId);
            project.outputs[index] = {...project.outputs[index], ...data};
        } else {
            project.outputs.push({id: Date.now(), ...data});
        }
        this._renderOutputsTab();
        this._hideModal(this.elements.outputModal);
        this._showToast('บันทึกข้อมูลผลผลิตเรียบร้อยแล้ว');
    }
    _handleEvaluatorSearch(e) {
        const term = $(e.target).val().toLowerCase();
        if(term.length < 1) { this.elements.evaluatorSearchResults.addClass('hidden'); return; }
        const results = this.state.evaluators.filter(ev => ev.name.toLowerCase().includes(term) || ev.email.toLowerCase().includes(term));
        if(results.length > 0) {
             this.elements.evaluatorSearchResults.html(results.map(r => `<div class="autocomplete-item" data-action="select-evaluator" data-id="${r.id}"><div class="autocomplete-item-name">${r.name}</div><div class="autocomplete-item-email">${r.email}</div></div>`).join('')).removeClass('hidden');
        } else {
            this.elements.evaluatorSearchResults.addClass('hidden');
        }
    }
    _selectEvaluator(id) {
        const selected = this.state.evaluators.find(ev => ev.id === id);
        this.state.selectedEvaluator = selected;
        this.elements.evaluatorSearchInput.val(selected.name);
        this.elements.evaluatorSearchResults.addClass('hidden');
    }
    _handleAssignEvaluator(e) {
        e.preventDefault();
        if(!this.state.selectedEvaluator) { this._showToast('กรุณาเลือกผู้ประเมิน', 'error'); return; }
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        const selectedScopes = this.elements.scopeSelectDropdown.find('input:checked').map((_, el) => $(el).val()).get();
        if(selectedScopes.length === 0) { this._showToast('กรุณาเลือกขอบเขตการประเมิน', 'error'); return; }
        const isAssigned = project.assignedEvaluators.some(ae => ae.evaluatorId === this.state.selectedEvaluator.id);
        if (isAssigned) { this._showToast('ผู้ประเมินนี้ถูกเพิ่มในโครงการแล้ว', 'error'); return; }
        const assignment = { id: Date.now(), evaluatorId: this.state.selectedEvaluator.id, type: this.container.find('#evaluator-type-select').val(), outputTypes: selectedScopes, status: 'Invited' };
        project.assignedEvaluators.push(assignment);
        this.elements.assignForm[0].reset();
        this.state.selectedEvaluator = null;
        this._updateScopeSelectText();
        this._renderEvaluatorsTab();
        this._showToast('ส่งคำเชิญผู้ประเมินเรียบร้อยแล้ว');
    }
    _confirmDelete(itemType, id, name) {
        this.state.deleteAction = { itemType, id };
        this.elements.deleteConfirmModal.find('#delete-confirm-text').text(`คุณแน่ใจหรือไม่ว่าต้องการลบ${name}นี้?`);
        this._showModal(this.elements.deleteConfirmModal);
    }
    _handleDelete() {
        if (!this.state.deleteAction) return;
        const { itemType, id } = this.state.deleteAction;
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        let message = '';
        if (itemType === 'output') {
            project.outputs = project.outputs.filter(o => o.id !== id);
            this._renderOutputsTab();
            message = 'ลบผลผลิตเรียบร้อยแล้ว';
        } else if (itemType === 'evaluator') {
            project.assignedEvaluators = project.assignedEvaluators.filter(ae => ae.id !== id);
            this._renderEvaluatorsTab();
            message = 'ยกเลิกผู้ประเมินเรียบร้อยแล้ว';
        }
        this._hideModal(this.elements.deleteConfirmModal);
        this._showToast(message);
        this.state.deleteAction = null;
    }
}

