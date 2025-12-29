export default class ProjProjectManagement {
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
        deleteAction: null, // To store info for the delete confirmation
    };

    constructor({ container }) {
        if (!container) {
            throw new Error("A container element must be provided.");
        }
        this.container = container;
        this.render();
        this.init();
    }

    // Renders the initial HTML structure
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
                    <div class="header"><h2 id="project-title-header"></h2></div>
                    <div class="panel panel-padding"><h4 class="panel-title" style="margin-bottom: 1rem;"><i class="fa-solid fa-clipboard-list"></i> รายละเอียดโครงการ</h4><div id="project-details-container"></div></div>
                    <div class="tabs"><nav id="tab-nav"></nav></div>
                    
                    <!-- Tab: Outputs -->
                    <div id="outputs-tab-content"><div class="panel"><div class="panel-header-actions"><h4 class="panel-title"><i class="fa-solid fa-cubes"></i> ผลผลิตของโครงการ</h4><button data-action="add-output" class="btn btn-primary"><i class="fa-solid fa-plus"></i> เพิ่มผลผลิต</button></div><div class="table-wrapper"><table class="main-table"><thead><tr><th>ชื่อผลผลิต</th><th>ประเภท</th><th>ไฟล์แนบ</th><th style="width: 150px; text-align: right;">การดำเนินการ</th></tr></thead><tbody id="output-list-table-body"></tbody></table></div></div></div>
                    
                    <!-- Tab: Evaluators -->
                    <div id="evaluators-tab-content" class="hidden">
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
                    
                    <!-- Tab: Plan -->
                     <div id="plan-tab-content" class="hidden space-y-6">
                        <div class="panel panel-padding">
                            <h4 class="panel-title" style="margin-bottom: 1.5rem;"><i class="fa-solid fa-file-import"></i> นำเข้าแผนการดำเนินงาน</h4>
                            <div id="plan-file-drop-area" class="file-drop-area"><i class="fa-solid fa-cloud-arrow-up"></i><p>ลากไฟล์ Excel แผนงานมาวาง หรือ <b>คลิกเพื่อเลือกไฟล์</b></p></div>
                            <input type="file" id="plan-file-input" class="hidden" accept=".xlsx, .xls">
                        </div>
                        <div class="panel">
                            <div class="panel-header-actions"><h4 class="panel-title"><i class="fa-solid fa-tasks"></i> รายการกิจกรรมในแผน</h4><button data-action="add-plan-task" class="btn btn-primary"><i class="fa-solid fa-plus"></i> เพิ่มกิจกรรม</button></div>
                            <div class="table-wrapper"><table class="main-table"><thead><tr><th>กิจกรรม</th><th>ระยะเวลา</th><th>สถานะ</th><th style="width: 150px; text-align: right;">ดำเนินการ</th></tr></thead><tbody id="plan-tasks-table-body"></tbody></table></div>
                        </div>
                    </div>
                </div>
                
                <!-- Modals -->
                <div id="output-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3 id="output-modal-title"></h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><form id="output-form" class="modal-body"><div><label for="output-type">ประเภทผลผลิต</label><select id="output-form-type" required></select></div><div style="margin-top: 1rem;"><label for="output-name">ชื่อผลผลิต</label><input type="text" id="output-name" required></div><div style="margin-top: 1rem;"><label for="output-description">รายละเอียด</label><textarea id="output-description" rows="3"></textarea></div><div style="margin-top: 1rem;"><label for="output-file">ไฟล์แนบ (ถ้ามี)</label><input type="file" id="output-file"></div><div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึก</button></div></form></div></div>
                <div id="plan-task-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3 id="plan-task-modal-title"></h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><form id="plan-task-form" class="modal-body"><div style="margin-bottom: 1rem;"><label for="plan-task-name">ชื่อกิจกรรม</label><textarea id="plan-task-name" rows="3" required></textarea></div><div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;"><div><label for="plan-task-start">วันที่เริ่มต้น</label><input type="date" id="plan-task-start" required></div><div><label for="plan-task-end">วันที่สิ้นสุด</label><input type="date" id="plan-task-end" required></div></div><div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึก</button></div></form></div></div>
                <div id="delete-confirm-modal" class="modal-backdrop"><div class="modal-content confirm-modal-content" style="max-width: 400px; text-align: center;"><div class="modal-body"><i class="fa-solid fa-triangle-exclamation"></i><h3 style="margin: 1rem 0 0.5rem 0;">ยืนยันการลบ</h3><p id="delete-confirm-text"></p><div class="button-group" style="justify-content: center;"><button data-action="close-modal" class="btn btn-secondary">ยกเลิก</button><button id="confirm-delete-btn" class="btn btn-danger">ยืนยันการลบ</button></div></div></div></div>
                
                <!-- Toast Notification -->
                <div id="toast-notification" class="toast"><i id="toast-icon" class="toast-icon"></i><span id="toast-message"></span></div>
            </div>`;
        this.container.html(html);
    }

    // Initializes elements and loads data
    init() {
        $.get('Module/css/?get=ProjManagement/ProjManagement.css', cssData => {
            $(`<style>${cssData}</style>`).prependTo(this.container);
        });
        
        this.elements = {
            listView: this.container.find('#project-list-view'), detailsView: this.container.find('#project-management-view'),
            projectListBody: this.container.find('#project-list-table-body'), projectSearchInput: this.container.find('#project-search-input'),
            projectYearFilter: this.container.find('#project-year-filter'), projectPagination: this.container.find('#project-list-pagination-container'),
            breadcrumb: this.container.find('#breadcrumb-container'), projectTitleHeader: this.container.find('#project-title-header'),
            projectDetailsContainer: this.container.find('#project-details-container'), tabNav: this.container.find('#tab-nav'),
            outputsTabContent: this.container.find('#outputs-tab-content'), evaluatorsTabContent: this.container.find('#evaluators-tab-content'), planTabContent: this.container.find('#plan-tab-content'),
            outputListBody: this.container.find('#output-list-table-body'), outputModal: this.container.find('#output-modal'),
            outputForm: this.container.find('#output-form'), assignForm: this.container.find('#assign-form'),
            evaluatorSearchInput: this.container.find('#evaluator-search'), evaluatorSearchResults: this.container.find('#evaluator-search-results'),
            scopeSelectBtn: this.container.find('#scope-select-btn'), scopeSelectText: this.container.find('#scope-select-text'), scopeSelectDropdown: this.container.find('#scope-select-dropdown'),
            assignedListBody: this.container.find('#assigned-list-table-body'),
            planFileDropArea: this.container.find('#plan-file-drop-area'), planFileInput: this.container.find('#plan-file-input'),
            planTasksTableBody: this.container.find('#plan-tasks-table-body'), planTaskModal: this.container.find('#plan-task-modal'),
            planTaskForm: this.container.find('#plan-task-form'),
            deleteConfirmModal: this.container.find('#delete-confirm-modal'),
            toast: this.container.find('#toast-notification'),
        };
        this._loadInitialData(); this._renderAll(); this._setupEventListeners();
    }

    // Loads mock data
     _loadInitialData() {
        this.state.evaluators = [{ id: 10, name: 'นายประเมิน เก่งมาก', email: 'pramern.k@expert.com' }, { id: 11, name: 'นางสาวประภา ชำนาญกิจ', email: 'prapa.c@expert.com' }, { id: 12, name: 'ดร.วิชัย เชี่ยวชาญ', email: 'vichai.c@expert.com' }];
        this.state.projects = Array.from({ length: 25 }, (_, i) => ({ 
            id: i + 1, name: `โครงการพัฒนาซอฟต์แวร์อัจฉริยะ ${i + 1}`, leader: 'รศ.ดร.สมชาย ใจดี', year: 2024 + (i % 3), budget: 500000 + (i * 10000), 
            outputs: Array.from({length: Math.floor(Math.random() * 3)+1}, (v, k) => ({ id: (i+1)*100 + k, name: `ผลผลิต ${k+1}: Prototype`, type: k % 2 === 0 ? 'ระบบ' : 'อัลกอริธึม', description: 'รายละเอียดของผลผลิตชิ้นนี้', file: `file_${(i+1)*100+k}.pdf`})), 
            assignedEvaluators: i % 2 === 0 ? [{ id: 100+i, evaluatorId: 10, type: 'ผู้เชี่ยวชาญ', outputTypes: ['ระบบ'], status: 'Evaluated' }] : [],
            planTasks: i % 3 === 0 ? [
                {id: (i+1)*1000+1, name: 'กิจกรรมที่ 1: วางแผนและออกแบบระบบ', start: '2025-01-01', end: '2025-03-31', status: 'Completed'},
                {id: (i+1)*1000+2, name: 'กิจกรรมที่ 2: พัฒนาระบบส่วนหน้า (Frontend)', start: '2025-04-01', end: '2025-06-30', status: 'In-Progress'},
                {id: (i+1)*1000+3, name: 'กิจกรรมที่ 3: ทดสอบและปรับปรุงระบบ', start: '2025-07-01', end: '2025-07-31', status: 'Pending'},
            ] : [],
        }));
        this.state.filteredProjects = [...this.state.projects];
        this.state.outputTypes = ['ระบบ', 'อัลกอริธึม', 'ฐานข้อมูล', 'ชุดข้อมูล', 'บทความวิชาการ'];
    }

    // Main render function to switch views
    _renderAll() {
        if (this.state.currentView === 'list') {
            this.elements.listView.removeClass('hidden'); this.elements.detailsView.addClass('hidden');
            this._applyProjectFilters(); this._renderProjectList(); this._renderProjectPagination(); this._renderYearFilter();
        } else {
            this.elements.listView.addClass('hidden'); this.elements.detailsView.removeClass('hidden');
            this._renderDetailsView();
        }
    }

    // --- Project List View Functions ---
    _renderYearFilter() {
        const years = [...new Set(this.state.projects.map(p => p.year))].sort((a, b) => b - a);
        const currentVal = this.elements.projectYearFilter.val();
        this.elements.projectYearFilter.html('<option value="">ทุกปีงบประมาณ</option>' + years.map(y => `<option value="${y}" ${currentVal == y ? 'selected' : ''}>${y}</option>`).join(''));
    }
    _applyProjectFilters() {
        const searchTerm = this.elements.projectSearchInput.val().toLowerCase();
        const yearTerm = this.elements.projectYearFilter.val();
        this.state.filteredProjects = this.state.projects.filter(p => (p.name.toLowerCase().includes(searchTerm) || p.leader.toLowerCase().includes(searchTerm)) && (yearTerm ? p.year == yearTerm : true));
        this.state.currentPage = 1; // Reset to first page on filter
    }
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
    
    // --- Project Details View Functions ---
    _renderDetailsView() {
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        if (!project) return;
        this.elements.breadcrumb.html(`<a href="#" class="breadcrumb-link" data-action="go-back">จัดการโครงการ</a><span class="breadcrumb-separator">/</span><span class="breadcrumb-current">${project.name}</span>`);
        this.elements.projectTitleHeader.text(project.name);
        this.elements.projectDetailsContainer.html(`<div class="details-grid"><div class="details-item"><span class="label-cell">หัวหน้าโครงการ</span><span>${project.leader}</span></div><div class="details-item"><span class="label-cell">ปีงบประมาณ</span><span>${project.year}</span></div><div class="details-item"><span class="label-cell">งบประมาณ</span><span>${new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(project.budget)}</span></div></div>`);
        this._renderTabs();
    }
    _renderTabs(){
        const tabs = [ { id: 'outputs', label: 'ข้อมูลผลผลิต' }, { id: 'evaluators', label: 'ผู้ประเมิน' }, { id: 'plan', label: 'แผนการดำเนินงาน' } ];
        this.elements.tabNav.html(tabs.map(t => `<button data-action="switch-tab" data-tab="${t.id}" class="tab-link ${this.state.activeTab === t.id ? 'active' : ''}">${t.label}</button>`).join(''));
        this.elements.outputsTabContent.addClass('hidden'); this.elements.evaluatorsTabContent.addClass('hidden'); this.elements.planTabContent.addClass('hidden');
        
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

        // Render scope multi-select dropdown
        this.elements.scopeSelectDropdown.html(allOutputTypes.map(type => `
            <label class="multi-select-option">
                <input type="checkbox" value="${type}"> ${type}
            </label>
        `).join(''));

        // Render assigned evaluators list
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
                    <td class="action-buttons">
                        <button class="action-btn" data-action="delete-evaluator" data-id="${ae.id}" title="ยกเลิก"><i class="fa-solid fa-user-minus"></i></button>
                    </td>
                </tr>
            `
        }).join(''));
    }
    _renderPlanTab() { 
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        if(!project || project.planTasks.length === 0) {
            this.elements.planTasksTableBody.html(`<tr><td colspan="4" class="placeholder-text">ยังไม่มีแผนการดำเนินงาน</td></tr>`);
            return;
        }
        this.elements.planTasksTableBody.html(project.planTasks.map(task => {
            const statusClass = `status-${task.status.toLowerCase().replace(' ', '-')}`;
             return `
                <tr>
                    <td><div class="item-name">${task.name}</div></td>
                    <td>${task.start} - ${task.end}</td>
                    <td><span class="status-badge ${statusClass}">${task.status}</span></td>
                    <td class="action-buttons">
                        <button class="action-btn" data-action="edit-plan-task" data-id="${task.id}" title="แก้ไข"><i class="fa-solid fa-pencil"></i></button>
                        <button class="action-btn" data-action="delete-plan-task" data-id="${task.id}" title="ลบ"><i class="fa-solid fa-trash-can"></i></button>
                    </td>
                </tr>
            `;
        }).join(''));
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
        this.container.off(); // Clear previous listeners
        
        // Generic action handler
        this.container.on('click', '[data-action]', (e) => {
            e.preventDefault();
            const actionBtn = $(e.currentTarget);
            const action = actionBtn.data('action');
            const id = actionBtn.data('id');

            switch(action) {
                case 'manage-project': this._switchView('details', id); break;
                case 'go-back': this._switchView('list'); break;
                case 'switch-tab': this.state.activeTab = actionBtn.data('tab'); this._renderTabs(); break;
                case 'add-output': this._openOutputModal(); break;
                case 'edit-output': this._openOutputModal(id); break;
                case 'delete-output': this._confirmDelete('output', id, 'ผลผลิต'); break;
                case 'add-plan-task': this._openPlanTaskModal(); break;
                case 'edit-plan-task': this._openPlanTaskModal(id); break;
                case 'delete-plan-task': this._confirmDelete('planTask', id, 'กิจกรรม'); break;
                case 'delete-evaluator': this._confirmDelete('evaluator', id, 'ผู้ประเมิน'); break;
                case 'select-evaluator': this._selectEvaluator(id); break;
                case 'close-modal': this._hideModal(actionBtn.closest('.modal-backdrop')); break;
            }
        });

        // Form submissions
        this.elements.outputForm.on('submit', (e) => this._handleSaveOutput(e));
        this.elements.planTaskForm.on('submit', (e) => this._handleSavePlanTask(e));
        this.elements.assignForm.on('submit', (e) => this._handleAssignEvaluator(e));

        // Project list filters
        this.elements.projectSearchInput.on('input', () => { this.state.currentPage = 1; this._renderAll(); });
        this.elements.projectYearFilter.on('change', () => { this.state.currentPage = 1; this._renderAll(); });

        // Pagination
        this.container.on('click', '.page-link', (e) => {
            const target = $(e.currentTarget);
            if(target.is(':disabled')) return;
            const action = target.data('page-action');
            if(action === 'prev') this.state.currentPage--;
            else if (action === 'next') this.state.currentPage++;
            else this.state.currentPage = target.data('page');
            this._renderProjectList();
            this._renderProjectPagination();
        });

        // Evaluator search autocomplete
        this.elements.evaluatorSearchInput.on('input', (e) => this._handleEvaluatorSearch(e));
        $(document).on('click', (e) => {
             if (!$(e.target).closest('.autocomplete-wrapper').length) {
                 this.elements.evaluatorSearchResults.addClass('hidden');
             }
        });

        // Multi-select dropdown
        this.elements.scopeSelectBtn.on('click', () => this.elements.scopeSelectDropdown.toggleClass('show'));
        this.elements.scopeSelectDropdown.on('change', 'input', () => this._updateScopeSelectText());
         $(document).on('click', (e) => {
             if (!$(e.target).closest('.multi-select-container').length) {
                 this.elements.scopeSelectDropdown.removeClass('show');
             }
         });

        // File Drop Area
        this.elements.planFileDropArea.on('dragover dragenter', (e) => { e.preventDefault(); e.stopPropagation(); $(e.currentTarget).addClass('dragover'); });
        this.elements.planFileDropArea.on('dragleave drop', (e) => { e.preventDefault(); e.stopPropagation(); $(e.currentTarget).removeClass('dragover'); });
        this.elements.planFileDropArea.on('drop', (e) => this._handleFileDrop(e));
        this.elements.planFileDropArea.on('click', () => this.elements.planFileInput.trigger('click'));
        this.elements.planFileInput.on('change', (e) => this._handleFileSelect(e));

        // Confirm Delete
        this.container.find('#confirm-delete-btn').on('click', () => this._handleDelete());
    }

    _switchView(view, id = null){
        this.state.currentView = view;
        this.state.selectedProjectId = id;
        if(view === 'details') this.state.activeTab = 'outputs';
        this._renderAll();
    }

    // --- Handlers for specific actions ---
    _openOutputModal(id = null) {
        this.state.editingOutputId = id;
        this.elements.outputForm[0].reset();
        this.elements.outputForm.find('#output-form-type').html(this.state.outputTypes.map(t => `<option value="${t}">${t}</option>`).join(''));

        if(id) { // Editing
            const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
            const output = project.outputs.find(o => o.id === id);
            this.elements.outputModal.find('#output-modal-title').text('แก้ไขผลผลิต');
            this.elements.outputForm.find('#output-name').val(output.name);
            this.elements.outputForm.find('#output-form-type').val(output.type);
            this.elements.outputForm.find('#output-description').val(output.description);
        } else { // Adding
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
        if(this.state.editingOutputId) { // Update
            const index = project.outputs.findIndex(o => o.id === this.state.editingOutputId);
            project.outputs[index] = {...project.outputs[index], ...data};
        } else { // Create
            project.outputs.push({id: Date.now(), ...data});
        }
        this._renderOutputsTab();
        this._hideModal(this.elements.outputModal);
        this._showToast('บันทึกข้อมูลผลผลิตเรียบร้อยแล้ว');
    }
    
    _openPlanTaskModal(id = null) {
        this.state.editingPlanTaskId = id;
        this.elements.planTaskForm[0].reset();
        if(id) { // Editing
            const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
            const task = project.planTasks.find(t => t.id === id);
            this.elements.planTaskModal.find('#plan-task-modal-title').text('แก้ไขกิจกรรม');
            this.elements.planTaskForm.find('#plan-task-name').val(task.name);
            this.elements.planTaskForm.find('#plan-task-start').val(task.start);
            this.elements.planTaskForm.find('#plan-task-end').val(task.end);
        } else { // Adding
            this.elements.planTaskModal.find('#plan-task-modal-title').text('เพิ่มกิจกรรมใหม่');
        }
        this._showModal(this.elements.planTaskModal);
    }
    _handleSavePlanTask(e){
        e.preventDefault();
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        const data = {
            name: this.elements.planTaskForm.find('#plan-task-name').val(),
            start: this.elements.planTaskForm.find('#plan-task-start').val(),
            end: this.elements.planTaskForm.find('#plan-task-end').val(),
            status: 'Pending'
        };
        if(this.state.editingPlanTaskId) { // Update
            const index = project.planTasks.findIndex(t => t.id === this.state.editingPlanTaskId);
            project.planTasks[index] = {...project.planTasks[index], ...data};
        } else { // Create
            project.planTasks.push({id: Date.now(), ...data});
        }
        this._renderPlanTab();
        this._hideModal(this.elements.planTaskModal);
        this._showToast('บันทึกข้อมูลกิจกรรมเรียบร้อยแล้ว');
    }

    _handleEvaluatorSearch(e) {
        const term = $(e.target).val().toLowerCase();
        if(term.length < 1) { this.elements.evaluatorSearchResults.addClass('hidden'); return; }
        const results = this.state.evaluators.filter(ev => ev.name.toLowerCase().includes(term) || ev.email.toLowerCase().includes(term));
        if(results.length > 0) {
             this.elements.evaluatorSearchResults.html(results.map(r => `
                <div class="autocomplete-item" data-action="select-evaluator" data-id="${r.id}">
                    <div class="autocomplete-item-name">${r.name}</div>
                    <div class="autocomplete-item-email">${r.email}</div>
                </div>
            `).join('')).removeClass('hidden');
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
        
        // Check if already assigned
        const isAssigned = project.assignedEvaluators.some(ae => ae.evaluatorId === this.state.selectedEvaluator.id);
        if (isAssigned) { this._showToast('ผู้ประเมินนี้ถูกเพิ่มในโครงการแล้ว', 'error'); return; }

        const assignment = {
            id: Date.now(),
            evaluatorId: this.state.selectedEvaluator.id,
            type: this.container.find('#evaluator-type-select').val(),
            outputTypes: selectedScopes,
            status: 'Invited',
        };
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
        const { itemType, id } = this.state.deleteAction;
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        let message = '';
        
        if (itemType === 'output') {
            project.outputs = project.outputs.filter(o => o.id !== id);
            this._renderOutputsTab();
            message = 'ลบผลผลิตเรียบร้อยแล้ว';
        } else if (itemType === 'planTask') {
            project.planTasks = project.planTasks.filter(t => t.id !== id);
            this._renderPlanTab();
            message = 'ลบกิจกรรมเรียบร้อยแล้ว';
        } else if (itemType === 'evaluator') {
            project.assignedEvaluators = project.assignedEvaluators.filter(ae => ae.id !== id);
            this._renderEvaluatorsTab();
            message = 'ยกเลิกผู้ประเมินเรียบร้อยแล้ว';
        }

        this._hideModal(this.elements.deleteConfirmModal);
        this._showToast(message);
        this.state.deleteAction = null;
    }

    _handleFileDrop(e) {
        const files = e.originalEvent.dataTransfer.files;
        if(files.length > 0) { this._showToast(`ได้รับไฟล์: ${files[0].name}`); }
    }
    _handleFileSelect(e){
        const files = e.target.files;
        if(files.length > 0) { this._showToast(`ได้รับไฟล์: ${files[0].name}`); }
    }
}

