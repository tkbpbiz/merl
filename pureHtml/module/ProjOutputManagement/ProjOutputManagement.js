export default class ProjOutputManagement {
    container = null;
    elements = {};
    state = {
        currentView: 'list',
        projects: [],
        filteredProjects: [],
        currentPage: 1,
        itemsPerPage: 5,
        outputTypes: [],
        selectedProjectId: null,
        editingOutputId: null,
    };

    constructor(param) {
        this.container = param.container;
        this.render();
        this.init();
    }

    render() {
        const html = `
            <div class="merl-module-container proj-output-management-scope">
                <div id="project-list-view" class="space-y-6">
                    <div class="header">
                        <div>
                            <h2>จัดการข้อมูลผลผลิต</h2>
                            <p>เลือกโครงการเพื่อบันทึกและจัดการข้อมูลผลผลิต</p>
                        </div>
                    </div>
                    <div class="panel">
                        <div class="toolbar">
                            <div class="search-filter-group">
                                <div class="search-wrapper">
                                    <i class="fa-solid fa-search"></i>
                                    <input type="text" id="project-search-input" placeholder="ค้นหาโครงการ..." class="search-input">
                                </div>
                                <select id="project-year-filter"></select>
                            </div>
                        </div>
                        <div class="table-wrapper">
                            <table class="main-table">
                                <thead><tr><th>ชื่อโครงการ</th><th>หัวหน้าโครงการ</th><th>ปีงบประมาณ</th><th>จำนวนผลผลิต</th><th style="width: 180px;"></th></tr></thead>
                                <tbody id="project-list-table-body"></tbody>
                            </table>
                        </div>
                        <div id="project-list-pagination-container" class="pagination-container"></div>
                    </div>
                </div>
                <div id="output-management-view" class="space-y-6 hidden">
                    <div id="breadcrumb-container" class="breadcrumb"></div>
                    <div class="header"> <h2 id="project-title-header"></h2> </div>
                    <div class="panel">
                        <h4><i class="fa-solid fa-clipboard-list" style="margin-right: 8px;"></i> รายละเอียดโครงการ</h4>
                        <div id="project-details-container"></div>
                    </div>
                    <div class="panel">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                            <h4><i class="fa-solid fa-cubes" style="margin-right: 8px;"></i> ผลผลิตของโครงการ</h4>
                            <button id="add-output-btn" class="btn btn-primary"><i class="fa-solid fa-plus"></i> เพิ่มผลผลิต</button>
                        </div>
                        <div class="table-wrapper">
                             <table class="main-table">
                                <thead><tr><th>ชื่อผลผลิต</th><th>ประเภท</th><th>ไฟล์แนบ</th><th style="width: 150px; text-align: right;">การดำเนินการ</th></tr></thead>
                                <tbody id="output-list-table-body"></tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div id="output-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3 id="output-modal-title"></h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><form id="output-form" class="modal-body"><div><label for="output-type">ประเภทผลผลิต</label><select id="output-type" required></select></div><div style="margin-top: 1rem;"><label for="output-name">ชื่อผลผลิต</label><input type="text" id="output-name" required></div><div style="margin-top: 1rem;"><label for="output-description">รายละเอียดพอสังเขป</label><textarea id="output-description" rows="3"></textarea></div><div style="margin-top: 1rem;"><label for="output-file">ไฟล์แนบ / หลักฐาน</label><input type="file" id="output-file" style="padding: 0.5rem; border-radius: var(--rounded-lg); border: 1px solid var(--color-border);"></div><div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึก</button></div></form></div></div>
                <div id="delete-confirm-modal" class="modal-backdrop"><div class="modal-content" style="max-width: 400px; text-align: center;"><div class="modal-body"><i class="fa-solid fa-trash-can" style="font-size: 2.25rem; color: #f59e0b;"></i><h3 style="margin: 1rem 0 0.5rem 0;">ยืนยันการลบ</h3><p id="delete-confirm-text"></p><div class="button-group" style="justify-content: center;"><button data-action="close-modal" class="btn btn-secondary">ยกเลิก</button><button id="confirm-delete-btn" class="btn btn-danger">ยืนยันการลบ</button></div></div></div></div>
                <div id="toast-notification" class="toast"><i id="toast-icon"></i><span id="toast-message"></span></div>
            </div>`;
        this.container.html(html);
    }

    init() {
        $.get('Module/css/?get=ProjOutputManagement/ProjOutputManagement.css', cssData => {
            $(`<style>${cssData}</style>`).prependTo(this.container);
        });

        this.elements = {
            listView: this.container.find('#project-list-view'),
            detailsView: this.container.find('#output-management-view'),
            projectListBody: this.container.find('#project-list-table-body'),
            projectSearchInput: this.container.find('#project-search-input'),
            projectYearFilter: this.container.find('#project-year-filter'),
            projectPagination: this.container.find('#project-list-pagination-container'),
            breadcrumb: this.container.find('#breadcrumb-container'),
            projectTitleHeader: this.container.find('#project-title-header'),
            projectDetailsContainer: this.container.find('#project-details-container'),
            outputListBody: this.container.find('#output-list-table-body'),
            outputModal: this.container.find('#output-modal'),
            outputForm: this.container.find('#output-form'),
            deleteConfirmModal: this.container.find('#delete-confirm-modal'),
            toast: this.container.find('#toast-notification'),
        };
        this._loadInitialData();
        this._renderAll();
        this._setupEventListeners();
    }

    _loadInitialData() {
        const leaders = ['รศ.ดร.สมชาย ใจดี', 'ศ.ดร.สมศรี มีสุข', 'ผศ.ดร.มานะ อดทน', 'รศ.ดร.ปิติ ยินดี'];
        this.state.projects = Array.from({ length: 20 }, (_, i) => ({
            id: i + 1,
            name: `โครงการวิจัยชิ้นที่ ${i + 1}`,
            leader: leaders[i % leaders.length],
            year: 2024 + (i % 3),
            budget: (Math.floor(Math.random() * 10) + 1) * 100000,
            outputs: Array.from({length: Math.floor(Math.random() * 5)}, (v, k) => ({
                 id: (i+1)*100 + k, name: `ผลผลิต ${k+1}`, type: 'ระบบ', description: '...', file: `file_${k+1}.pdf`
            }))
        }));
        this.state.filteredProjects = [...this.state.projects];
        this.state.outputTypes = ['ระบบ', 'อัลกอริธึม', 'database', 'dataset'];
    }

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

    _renderYearFilter() {
        const years = [...new Set(this.state.projects.map(p => p.year))].sort((a, b) => b - a);
        this.elements.projectYearFilter.html('<option value="">ทุกปีงบประมาณ</option>' + years.map(y => `<option value="${y}">${y}</option>`).join(''));
    }

    _applyProjectFilters() {
        const searchTerm = this.elements.projectSearchInput.val().toLowerCase();
        const yearTerm = this.elements.projectYearFilter.val();
        this.state.filteredProjects = this.state.projects.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm) || p.leader.toLowerCase().includes(searchTerm);
            const matchesYear = yearTerm ? p.year == yearTerm : true;
            return matchesSearch && matchesYear;
        });
    }

    _renderProjectList() {
        const start = (this.state.currentPage - 1) * this.state.itemsPerPage;
        const end = start + this.state.itemsPerPage;
        const paginatedProjects = this.state.filteredProjects.slice(start, end);

        if(paginatedProjects.length === 0){
            this.elements.projectListBody.html(`<tr><td colspan="5" class="placeholder-text">ไม่พบข้อมูลโครงการ</td></tr>`);
            return;
        }
        this.elements.projectListBody.html(paginatedProjects.map(p => `
            <tr>
                <td><div class="project-name">${p.name}</div></td>
                <td><div class="project-leader">${p.leader}</div></td>
                <td>${p.year}</td>
                <td>${p.outputs.length} รายการ</td>
                <td style="text-align: right;">
                    <button class="btn btn-primary btn-sm" data-action="manage-outputs" data-id="${p.id}">
                        <i class="fa-solid fa-folder-open"></i> จัดการผลผลิต
                    </button>
                </td>
            </tr>`).join(''));
    }

     _renderProjectPagination() {
        const totalItems = this.state.filteredProjects.length;
        if (totalItems <= this.state.itemsPerPage) { this.elements.projectPagination.html(''); return; }
        const totalPages = Math.ceil(totalItems / this.state.itemsPerPage);
        const startItem = (this.state.currentPage - 1) * this.state.itemsPerPage + 1;
        const endItem = Math.min(startItem + this.state.itemsPerPage - 1, totalItems);

        this.elements.projectPagination.html(`
            <div class="pagination-info">แสดง ${startItem} - ${endItem} จาก ${totalItems}</div>
            <div class="pagination-nav">
                <button class="page-link" data-page-action="prev" ${this.state.currentPage === 1 ? 'disabled' : ''}><i class="fa-solid fa-chevron-left"></i></button>
                ${Array.from({length: totalPages}, (_,i) => `<button class="page-link ${i+1 === this.state.currentPage ? 'active' : ''}" data-page="${i+1}">${i+1}</button>`).join('')}
                <button class="page-link" data-page-action="next" ${this.state.currentPage === totalPages ? 'disabled' : ''}><i class="fa-solid fa-chevron-right"></i></button>
            </div>`);
    }

    _renderDetailsView() {
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        if (!project) return;

        this.elements.breadcrumb.html(`<a href="#" class="breadcrumb-link" data-action="go-back">จัดการข้อมูลผลผลิต</a><span class="breadcrumb-separator">/</span><span class="breadcrumb-current">${project.name}</span>`);
        this.elements.projectTitleHeader.text(project.name);
        this.elements.projectDetailsContainer.html(`
            <div class="details-grid">
                <div class="details-item">
                    <span class="label-cell">หัวหน้าโครงการ</span>
                    <span>${project.leader}</span>
                </div>
                <div class="details-item">
                    <span class="label-cell">ปีงบประมาณ</span>
                    <span>${project.year}</span>
                </div>
                <div class="details-item">
                    <span class="label-cell">งบประมาณ</span>
                    <span>${new Intl.NumberFormat('th-TH').format(project.budget)} บาท</span>
                </div>
            </div>
        `);
        this.elements.outputListBody.html(project.outputs.map(o => `
            <tr data-id="${o.id}">
                <td>${o.name}</td><td>${o.type}</td><td>${o.file ? `<a href="#" style="color: var(--color-primary);"><i class="fa-solid fa-link" style="margin-right: 4px;"></i>${o.file}</a>` : '-'}</td>
                <td><div class="action-buttons"><button class="action-btn" data-action="edit-output" title="แก้ไข"><i class="fa-solid fa-pencil"></i></button><button class="action-btn" data-action="delete-output" title="ลบ"><i class="fa-solid fa-trash-can"></i></button></div></td>
            </tr>`).join('') || `<tr><td colspan="4" class="placeholder-text">ยังไม่มีผลผลิตสำหรับโครงการนี้</td></tr>`);
    }

    _showModal(modal) { modal.addClass('show'); }
    _hideModal(modal) { modal.removeClass('show'); }
    _showToast(message, type = 'success') {
        const icon = this.elements.toast.find('#toast-icon');
        this.elements.toast.find('#toast-message').text(message);
        icon.prop('class', `fa-solid ${type === 'success' ? 'fa-check-circle toast-success' : 'fa-times-circle'}`);
        this.elements.toast.addClass('show');
        setTimeout(() => this.elements.toast.removeClass('show'), 3000);
    }

    _setupEventListeners() {
        this.container.off();

        this.container.on('click', '[data-action]', (e) => {
            const actionBtn = $(e.currentTarget);
            const action = actionBtn.data('action');

            if (action === 'manage-outputs') {
                this.state.selectedProjectId = actionBtn.data('id');
                this.state.currentView = 'details'; this._renderAll();
            } else if (action === 'go-back') {
                e.preventDefault(); this.state.currentView = 'list';
                this.state.selectedProjectId = null; this._renderAll();
            } else if (action === 'add-output') {
                this.state.editingOutputId = null;
                this.elements.outputModal.find('#output-modal-title').text('เพิ่มผลผลิตใหม่');
                this.elements.outputForm[0].reset();
                this.elements.outputForm.find('#output-type').html(this.state.outputTypes.map(t => `<option>${t}</option>`).join(''));
                this._showModal(this.elements.outputModal);
            } else if (action === 'edit-output') {
                this.state.editingOutputId = actionBtn.closest('tr').data('id');
                const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
                const output = project.outputs.find(o => o.id === this.state.editingOutputId);
                this.elements.outputModal.find('#output-modal-title').text('แก้ไขผลผลิต');
                this.elements.outputForm.find('#output-type').html(this.state.outputTypes.map(t => `<option ${t === output.type ? 'selected':''}>${t}</option>`).join(''));
                this.elements.outputForm.find('#output-name').val(output.name);
                this.elements.outputForm.find('#output-description').val(output.description);
                this._showModal(this.elements.outputModal);
            } else if (action === 'delete-output') {
                this.state.editingOutputId = actionBtn.closest('tr').data('id');
                const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
                const output = project.outputs.find(o => o.id === this.state.editingOutputId);
                this.elements.deleteConfirmModal.find('#delete-confirm-text').text(`คุณแน่ใจหรือไม่ว่าต้องการลบผลผลิต "${output.name}"?`);
                this._showModal(this.elements.deleteConfirmModal);
            } else if (action === 'close-modal') {
                this._hideModal(actionBtn.closest('.modal-backdrop'));
            }
        });

        this.container.on('input', '#project-search-input', () => { this.state.currentPage = 1; this._renderAll(); });
        this.container.on('change', '#project-year-filter', () => { this.state.currentPage = 1; this._renderAll(); });
        this.container.on('click', '.page-link', (e) => {
            const pageBtn = $(e.currentTarget);
            if(pageBtn.is(':disabled')) return;
            if(pageBtn.data('page-action') === 'prev') this.state.currentPage--;
            else if(pageBtn.data('page-action') === 'next') this.state.currentPage++;
            else this.state.currentPage = pageBtn.data('page');
            this._renderProjectList(); this._renderProjectPagination();
        });

        this.container.on('submit', '#output-form', (e) => {
            e.preventDefault();
            const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
            const name = this.elements.outputForm.find('#output-name').val();
            const type = this.elements.outputForm.find('#output-type').val();
            const description = this.elements.outputForm.find('#output-description').val();
            const fileInput = this.elements.outputForm.find('#output-file')[0];
            const file = fileInput.files.length > 0 ? fileInput.files[0] : null;
            if (this.state.editingOutputId) {
                const output = project.outputs.find(o => o.id === this.state.editingOutputId);
                output.name = name; output.type = type; output.description = description;
                if(file) output.file = file.name;
                this._showToast('แก้ไขข้อมูลผลผลิตเรียบร้อยแล้ว');
            } else {
                project.outputs.push({ id: Date.now(), name, type, description, file: file ? file.name : null });
                this._showToast('เพิ่มผลผลิตใหม่เรียบร้อยแล้ว');
            }
            this._renderDetailsView(); this._hideModal(this.elements.outputModal);
        });

        this.container.on('click', '#confirm-delete-btn', () => {
            const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
            project.outputs = project.outputs.filter(o => o.id !== this.state.editingOutputId);
            this._renderDetailsView(); this._hideModal(this.elements.deleteConfirmModal);
            this._showToast('ลบผลผลิตเรียบร้อยแล้ว');
        });
    }
}