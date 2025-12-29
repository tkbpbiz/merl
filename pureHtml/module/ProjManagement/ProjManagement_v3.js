export default class ProjManagement {
    container = null; 
    elements = {};
    state = {
        currentView: 'list', projects: [], filteredProjects: [], currentPage: 1, itemsPerPage: 10,
        outputTypes: [], evaluators: [], selectedProjectId: null, activeTab: 'outputs', 
        activeIndicatorSubTab: 'proposal-indicators', activePlanSubTab: 'by-gantt',
        editingOutputId: null, editingPlanTaskId: null, selectedEvaluator: null, deleteAction: null,
        activities: [], editingCustomIndicator: null, 
        selectedIndicators: { proposal: [], plan: [], central: [] }
    };
    centralIndicators = {
        'ระบบ': {
            Performance: [ {id: 1, name: "Response Time"}, {id: 2, name: "Throughput"} ],
            Usability: [ {id: 3, name: "User Friendly"}, {id: 4, name: "Learnability"} ],
            Security: [ {id: 5, name: "Data Protection"}, {id: 6, name: "Access Control"} ]
        },
        'อัลกอริธึม': { 
            Performance: [{id: 7, name: "Time Complexity"}],
            Accuracy: [{id: 9, name: "Precision"}, {id: 10, name: "Recall"}]
        },
        'ฐานข้อมูล': { 
            Performance: [{id: 8, name: "Query Speed"}],
            Integrity: [{id: 11, name: "Data Consistency"}]
        },
        'ชุดข้อมูล': {
            Quality: [{id: 12, name: "Accuracy"}, {id: 13, name: "Completeness"}],
            Compliance: [{id: 14, name: "Open Format"}]
        }
    };

    constructor({ container, onInit }) {
        this.container = container;
        this.render();
        if (typeof onInit === 'function') {
            onInit(this);
        }
    }

    render() {
        const html = `
            <div class="merl-module-container proj-management-scope">
                <!-- Project List View -->
                <div id="project-list-view" class="space-y-6">
                    <div class="header"><div><h2>จัดการโครงการ</h2><p>เลือกโครงการเพื่อจัดการข้อมูลผลผลิต, ผู้ประเมิน, ตัวชี้วัด และแผนการดำเนินงาน</p></div></div>
                    <div class="panel" style="padding:0;">
                        <div class="toolbar"><div class="search-filter-group"><div class="search-wrapper"><i class="fa-solid fa-search"></i><input type="text" id="project-search-input" placeholder="ค้นหาโครงการ..." class="search-input"></div><select id="project-year-filter"></select></div></div>
                        <div class="table-wrapper"><table class="main-table"><thead><tr><th>ชื่อโครงการ</th><th>หัวหน้าโครงการ</th><th>ปีงบประมาณ</th><th>ผู้ประเมิน</th><th style="width: 180px;"></th></tr></thead><tbody id="project-list-table-body"></tbody></table></div>
                        <div id="project-list-pagination-container" class="pagination-container"></div>
                    </div>
                </div>
                <!-- Project Details View -->
                <div id="project-management-view" class="space-y-6 hidden">
                    <div id="breadcrumb-container" class="breadcrumb"></div>
                    <div class="header"><h2 id="project-title-header"></h2></div>
                    <div class="panel panel-padding"><h4 class="panel-title" style="margin-bottom: 1rem;"><i class="fa-solid fa-clipboard-list"></i> รายละเอียดโครงการ</h4><div id="project-details-container"></div></div>
                    <div class="tabs" id="main-tabs-nav"></div>
                    <div id="outputs-tab-content" class="tab-content hidden"><div class="panel"><div class="panel-header-actions" style="padding: 1.5rem; border-bottom: 1px solid var(--color-border);"><h4 class="panel-title"><i class="fa-solid fa-cubes"></i> ผลผลิตของโครงการ</h4><button data-action="add-output" class="btn btn-primary"><i class="fa-solid fa-plus"></i> เพิ่มผลผลิต</button></div><div class="table-wrapper"><table class="main-table"><thead><tr><th>ชื่อผลผลิต</th><th>ประเภท</th><th>ไฟล์แนบ</th><th style="width: 150px; text-align: right;">การดำเนินการ</th></tr></thead><tbody id="output-list-table-body"></tbody></table></div></div></div>
                    <div id="evaluators-tab-content" class="tab-content hidden"><div class="panel"><div class="panel-padding"><h4 class="panel-title" style="margin-bottom: 1.5rem;"><i class="fa-solid fa-user-plus"></i> เพิ่มผู้ประเมิน</h4><form id="assign-form" class="form-grid-assign"><div class="autocomplete-wrapper"><label for="evaluator-search">ค้นหาผู้ประเมิน</label><input type="text" id="evaluator-search" placeholder="พิมพ์เพื่อค้นหา..." autocomplete="off" required><div id="evaluator-search-results" class="autocomplete-results hidden"></div></div><div><label>ประเภทผู้ประเมิน</label><select id="evaluator-type-select"><option value="ผู้เชี่ยวชาญ">ผู้เชี่ยวชาญ</option><option value="ผู้ทรงคุณวุฒิ">ผู้ทรงคุณวุฒิ</option></select></div><div class="multi-select-container"><label>ขอบเขตการประเมิน</label><button type="button" id="scope-select-btn" class="multi-select-btn"><span id="scope-select-text" class="multi-select-text placeholder">-- เลือกประเภทผลผลิต --</span><i class="fa-solid fa-chevron-down"></i></button><div id="scope-select-dropdown" class="multi-select-dropdown"></div></div><button type="submit" class="btn btn-primary" style="height: 44px;">ส่งคำเชิญ</button></form></div><div class="panel-header-actions" style="padding: 1.5rem; border-top: 1px solid var(--color-border);"><h4 class="panel-title"><i class="fa-solid fa-users-viewfinder"></i> ผู้ประเมินที่ได้รับมอบหมาย</h4></div><div class="table-wrapper"><table class="main-table"><thead><tr><th>ชื่อผู้ประเมิน</th><th>ประเภท</th><th>ขอบเขตการประเมิน</th><th>สถานะ</th><th style="width: 150px; text-align: right;">การดำเนินการ</th></tr></thead><tbody id="assigned-list-table-body"></tbody></table></div></div></div>
                    <div id="indicators-tab-content" class="tab-content hidden"><div class="panel" style="padding: 0;"><div class="tabs sub-tab-nav"><button class="sub-tab-link active" data-tab="proposal-indicators"><i class="fa-solid fa-file-signature"></i>ตามข้อเสนอโครงการ</button><button class="sub-tab-link" data-tab="plan-indicators"><i class="fa-solid fa-sitemap"></i>จากแผนงานที่กำกับ</button><button class="sub-tab-link" data-tab="central-indicators"><i class="fa-solid fa-cube"></i>เพื่อประเมินผลผลิต</button></div><div id="proposal-indicators" class="sub-tab-content active"><div class="section-header"><h4>ตัวชี้วัดที่กำหนดเองตามข้อเสนอโครงการ</h4><button class="btn btn-secondary" data-action="add-custom-indicator" data-type="proposal"><i class="fa-solid fa-plus"></i>เพิ่มตัวชี้วัด</button></div><div class="table-wrapper"><table class="main-table"><thead><tr><th>ชื่อตัวชี้วัด</th><th>คำอธิบาย/เกณฑ์</th><th style="width: 100px;"></th></tr></thead><tbody id="proposal-indicator-list"></tbody></table></div></div><div id="plan-indicators" class="sub-tab-content"><div class="section-header"><h4>ตัวชี้วัดที่กำหนดเองจากแผนงานที่กำกับ</h4><button class="btn btn-secondary" data-action="add-custom-indicator" data-type="plan"><i class="fa-solid fa-plus"></i>เพิ่มตัวชี้วัด</button></div><div class="table-wrapper"><table class="main-table"><thead><tr><th>ชื่อตัวชี้วัด</th><th>คำอธิบาย/เกณฑ์</th><th style="width: 100px;"></th></tr></thead><tbody id="plan-indicator-list"></tbody></table></div></div><div id="central-indicators" class="sub-tab-content"><div class="config-grid"><div class="panel" style="padding: 1.5rem;"><div><label for="output-type-select">1. เลือกประเภทผลผลิต</label><select id="output-type-select"></select></div><div class="dimension-list" style="margin-top: 1.5rem;"></div></div><div class="panel" style="padding: 1.5rem;"><label>2. เลือกตัวชี้วัดจากคลังกลาง</label><div class="table-wrapper" style="border: 1px solid var(--color-border); border-radius: var(--rounded-lg); min-height: 200px;"><table class="indicator-selection-table"><thead><tr><th style="width: 50px; text-align: center;"><input type="checkbox" id="select-all-indicators"></th><th>ตัวชี้วัด</th></tr></thead><tbody id="indicator-selection-body"></tbody></table></div><div class="button-group" style="justify-content: flex-start; margin-top: 1rem;"><button class="btn btn-primary" data-action="add-central-indicators"><i class="fa-solid fa-plus"></i>เพิ่มตัวชี้วัดที่เลือก</button></div></div></div><div style="margin-top: 1.5rem;"><div class="section-header"><h5>ตัวชี้วัดผลผลิตที่เลือก</h5></div><div class="table-wrapper"><table class="main-table"><thead><tr><th>ชื่อตัวชี้วัด</th><th>มิติ</th><th style="width: 50px;"></th></tr></thead><tbody id="selected-indicators-list"></tbody></table></div></div></div></div></div>
                    <div id="plan-tab-content" class="tab-content hidden"><div class="panel" style="padding: 0;"><div class="panel-padding" style="border-bottom: 1px solid var(--color-border);"><h3 class="sub-header" style="margin:0;">กำหนดรอบการติดตามโครงการ</h3></div><div class="tabs sub-tab-nav"><button class="sub-tab-link active" data-tab="by-gantt"><i class="fa-solid fa-chart-gantt" style="margin-right:8px;"></i>ตามแผนกำหนดการดำเนินกิจกรรม</button><button class="sub-tab-link" data-tab="by-period"><i class="fa-solid fa-calendar-alt" style="margin-right:8px;"></i>กำหนดตามระยะเวลา</button></div><div id="by-gantt-content" class="sub-tab-content active" style="padding:1.5rem;"><form id="add-activity-form" class="add-activity-form"><div><label for="activity-name">ชื่อกิจกรรม</label><input type="text" id="activity-name" required></div><div><label for="activity-start">วันที่เริ่มต้น</label><input type="date" id="activity-start" required></div><div><label for="activity-end">วันที่สิ้นสุด</label><input type="date" id="activity-end" required></div><button type="submit" class="btn btn-primary"><i class="fa-solid fa-plus"></i> เพิ่มกิจกรรม</button></form><div class="table-wrapper"><table class="main-table"><thead><tr><th>กิจกรรม</th><th>เริ่ม</th><th>สิ้นสุด</th><th>ความคืบหน้า</th><th style="text-align:center;">รายงาน</th><th style="text-align:center;">ประเมิน</th></tr></thead><tbody id="task-table-body"></tbody></table></div><div class="gantt-container" id="gantt-container"></div></div><div id="by-period-content" class="sub-tab-content" style="padding:1.5rem;"><p>กำหนดรอบการติดตามด้วยตนเอง เช่น ทุก 3 เดือน หรือกำหนดวันที่เฉพาะ</p><form class="form-grid" style="align-items: flex-end; max-width: 500px;"><div><label for="schedule-interval">ติดตามทุก</label><select id="schedule-interval"><option value="3">3 เดือน</option><option value="6">6 เดือน</option></select></div><button type="button" class="btn btn-secondary"><i class="fa-solid fa-plus"></i> เพิ่มรอบติดตาม</button></form></div></div></div>
                </div>

                <!-- Modals -->
                <div id="output-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3 id="output-modal-title"></h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><form id="output-form" class="modal-body"><div><label for="output-form-type">ประเภทผลผลิต</label><select id="output-form-type" required></select></div><div style="margin-top: 1rem;"><label for="output-name">ชื่อผลผลิต</label><input type="text" id="output-name" required></div><div style="margin-top: 1rem;"><label for="output-description">รายละเอียด</label><textarea id="output-description" rows="3"></textarea></div><div style="margin-top: 1rem;"><label for="output-file">ไฟล์แนบ (ถ้ามี)</label><input type="file" id="output-file"></div><div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึก</button></div></form></div></div>
                <div id="delete-confirm-modal" class="modal-backdrop"><div class="modal-content confirm-modal-content" style="max-width: 400px; text-align: center;"><div class="modal-body"><i class="fa-solid fa-triangle-exclamation" style="font-size: 2.5rem; color: #f59e0b;"></i><h3 style="margin: 1rem 0 0.5rem 0;">ยืนยันการดำเนินการ</h3><p id="delete-confirm-text"></p><div class="button-group" style="justify-content: center;"><button data-action="close-modal" class="btn btn-secondary">ยกเลิก</button><button id="confirm-delete-btn" class="btn btn-danger">ยืนยัน</button></div></div></div></div>
                <div id="progress-report-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3 id="report-modal-title">รายงานความก้าวหน้า</h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><form class="modal-body"><input type="hidden" id="report-activity-index"><div><label for="report-progress-percent">ความคืบหน้า (%)</label><input type="number" id="report-progress-percent" min="0" max="100"></div><div style="margin-top: 1rem;"><label for="report-details">ผลการดำเนินงาน</label><textarea id="report-details" rows="4"></textarea></div><div style="margin-top: 1rem;"><label for="report-file">แนบไฟล์หลักฐาน</label><input type="file" id="report-file"></div><div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึกรายงาน</button></div></form></div></div>
                <div id="progress-evaluate-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3 id="evaluate-modal-title">ประเมินความก้าวหน้า</h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><form class="modal-body"><input type="hidden" id="evaluate-activity-index"><div style="margin-top: 1rem;"><label for="evaluate-details">ข้อเสนอแนะ / ผลการประเมิน</label><textarea id="evaluate-details" rows="4"></textarea></div><div style="margin-top: 1rem;"><label for="evaluate-file">แนบไฟล์ (ถ้ามี)</label><input type="file" id="evaluate-file"></div><div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึกผลประเมิน</button></div></form></div></div>
                <div id="custom-indicator-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3 id="custom-indicator-modal-title"></h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><form id="custom-indicator-form" class="modal-body"><div><label for="indicator-name">ชื่อตัวชี้วัด</label><input type="text" id="indicator-name" required></div><div style="margin-top: 1rem;"><label for="indicator-criteria">คำอธิบาย / เกณฑ์การประเมิน</label><textarea id="indicator-criteria" rows="3"></textarea></div><div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึก</button></div></form></div></div>
                <div id="toast-notification" class="toast"><i id="toast-icon" class="toast-icon"></i><span id="toast-message"></span></div>
            </div>
        `;
        this.container.html(html);
        this.init();
    }

    init() {
        this.elements = {
            listView: this.container.find('#project-list-view'), detailsView: this.container.find('#project-management-view'),
            projectListBody: this.container.find('#project-list-table-body'), projectSearchInput: this.container.find('#project-search-input'),
            projectYearFilter: this.container.find('#project-year-filter'), projectPagination: this.container.find('#project-list-pagination-container'),
            breadcrumb: this.container.find('#breadcrumb-container'), projectTitleHeader: this.container.find('#project-title-header'),
            projectDetailsContainer: this.container.find('#project-details-container'), tabNav: this.container.find('#main-tabs-nav'),
            tabContents: this.container.find('.tab-content'), outputListBody: this.container.find('#output-list-table-body'), 
            outputModal: this.container.find('#output-modal'), outputForm: this.container.find('#output-form'), 
            assignForm: this.container.find('#assign-form'), evaluatorSearchInput: this.container.find('#evaluator-search'), 
            evaluatorSearchResults: this.container.find('#evaluator-search-results'),
            scopeSelectBtn: this.container.find('#scope-select-btn'), scopeSelectText: this.container.find('#scope-select-text'), 
            scopeSelectDropdown: this.container.find('#scope-select-dropdown'), assignedListBody: this.container.find('#assigned-list-table-body'),
            subTabs: this.container.find('.sub-tab-link'), subTabContents: this.container.find('.sub-tab-content'),
            addActivityForm: this.container.find('#add-activity-form'), taskTableBody: this.container.find('#task-table-body'),
            ganttContainer: this.container.find('#gantt-container'), reportModal: this.container.find('#progress-report-modal'),
            reportModalTitle: this.container.find('#report-modal-title'), evaluateModal: this.container.find('#progress-evaluate-modal'),
            evaluateModalTitle: this.container.find('#evaluate-modal-title'),
            proposalIndicatorList: this.container.find('#proposal-indicator-list'), planIndicatorList: this.container.find('#plan-indicator-list'),
            outputTypeSelect: this.container.find('#output-type-select'), dimensionList: this.container.find('.dimension-list'),
            indicatorSelectionBody: this.container.find('#indicator-selection-body'),
            selectedIndicatorsList: this.container.find('#selected-indicators-list'),
            customIndicatorModal: this.container.find('#custom-indicator-modal'), customIndicatorForm: this.container.find('#custom-indicator-form'),
            customIndicatorModalTitle: this.container.find('#custom-indicator-modal-title'),
            deleteConfirmModal: this.container.find('#delete-confirm-modal'), toast: this.container.find('#toast-notification'),
        };
        this._loadInitialData(); 
        this._renderAll(); 
        this._setupEventListeners();
    }
    
    _loadInitialData() {
        const leaders = ['รศ.ดร.สมชาย ใจดี', 'ศ.ดร.สมศรี มีสุข', 'ผศ.ดร.มานะ อดทน'];
        const projectNames = [
            'โครงการพัฒนาระบบ AI ตรวจจับความผิดปกติทางการเงิน', 'โครงการวิจัยแบคทีเรียดื้อยาในฟาร์มเลี้ยงสัตว์', 'โครงการศึกษาผลกระทบของ Microplastic ในห่วงโซ่อาหาร',
            'โครงการสร้างแพลตฟอร์ม Digital Twin สำหรับโรงงานอัจฉริยะ', 'โครงการพัฒนาวัสดุ Graphene สำหรับแบตเตอรี่รุ่นใหม่'
        ];
        this.state.evaluators = [
            { id: 10, name: 'นายประเมิน เก่งมาก', email: 'pramern.k@expert.com' }, 
            { id: 11, name: 'นางสาวประภา ชำนาญกิจ', email: 'prapa.c@expert.com' }, 
            { id: 12, name: 'ดร.วิชัย เชี่ยวชาญ', email: 'vichai.c@expert.com' }
        ];
        this.state.projects = Array.from({ length: 25 }, (_, i) => {
            const projectHasPlan = Math.random() > 0.3;
            const projectOutputs = Array.from({length: Math.floor(Math.random() * 2)+1}, (v, k) => ({ id: (i+1)*100 + k, name: `ผลผลิต ${k+1}: Prototype`, type: ['ระบบ', 'อัลกอริธึม', 'ฐานข้อมูล', 'ชุดข้อมูล'][k%4], description: 'รายละเอียดของผลผลิตชิ้นนี้', file: `file_${(i+1)*100+k}.pdf`}));
            return { 
                id: i + 1, name: projectNames[i % projectNames.length] + ` (ปี ${2024 + (i % 3)})`, 
                leader: leaders[i % leaders.length], year: 2024 + (i % 3), budget: 500000 + (Math.floor(Math.random() * 10) * 50000), 
                outputs: projectOutputs, 
                assignedEvaluators: Math.random() > 0.5 ? [{ id: 100+i, evaluatorId: this.state.evaluators[i%3].id, type: i%2==0 ? 'ผู้เชี่ยวชาญ' : 'ผู้ทรงคุณวุฒิ', outputTypes: ['ระบบ'], status: Math.random() > 0.5 ? 'Evaluated' : 'Invited' }] : [],
                activities: projectHasPlan ? [
                    { id: (i+1)*1000+1, name: 'ขั้นตอนที่ 1: วางแผนและออกแบบ', start: `2025-01-15`, end: `2025-03-31`, progress: 100 },
                    { id: (i+1)*1000+2, name: 'ขั้นตอนที่ 2: พัฒนาและทดสอบเบื้องต้น', start: `2025-04-01`, end: `2025-07-20`, progress: 65 },
                    { id: (i+1)*1000+3, name: 'ขั้นตอนที่ 3: ทดสอบระบบจริงและเก็บข้อมูล', start: `2025-07-21`, end: `2025-09-30`, progress: 20 },
                    { id: (i+1)*1000+4, name: 'ขั้นตอนที่ 4: สรุปผลและจัดทำรายงาน', start: `2025-10-01`, end: `2025-11-15`, progress: 0 },
                ] : [],
                indicators: {
                    proposal: [{ id: Date.now(), name: 'ระบบทำงานได้ตาม Function Requirement', criteria: 'ผ่าน Test Case ทั้งหมด 100%' }],
                    plan: [{ id: Date.now()+1, name: 'เกิดการนำผลงานวิจัยไปใช้ประโยชน์', criteria: 'มีการเซ็นสัญญา MOU' }],
                    central: [ {id: 1, name: "Response Time", dimension: "Performance"}, {id: 2, name: "Throughput", dimension: "Performance"} ]
                }
            }
        });
        this.state.filteredProjects = [...this.state.projects];
        this.state.outputTypes = ['ระบบ', 'อัลกอริธึม', 'ฐานข้อมูล', 'ชุดข้อมูล', 'บทความวิชาการ'];
    }
    
    _renderAll() {
        if (this.state.currentView === 'list') {
            this.elements.listView.removeClass('hidden'); 
            this.elements.detailsView.addClass('hidden');
            this._applyProjectFilters(); this._renderProjectList(); 
            this._renderProjectPagination(); this._renderYearFilter();
        } else {
            this.elements.listView.addClass('hidden'); 
            this.elements.detailsView.removeClass('hidden');
            this._renderDetailsView();
        }
    }

    _renderDetailsView() {
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        if (!project) return;
        this.state.activities = project.activities ? [...project.activities] : [];
        this.elements.breadcrumb.html(`<a href="#" class="breadcrumb-link" data-action="go-back"><i class="fa-solid fa-arrow-left" style="margin-right: 8px;"></i>จัดการโครงการ</a><span class="breadcrumb-separator">/</span><span class="breadcrumb-current">${project.name}</span>`);
        this.elements.projectTitleHeader.text(project.name);
        this.elements.projectDetailsContainer.html(`<div class="details-grid"><div class="details-item"><span class="label-cell">หัวหน้าโครงการ</span><span>${project.leader}</span></div><div class="details-item"><span class="label-cell">ปีงบประมาณ</span><span>${project.year}</span></div><div class="details-item"><span class="label-cell">งบประมาณ</span><span>${new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(project.budget)}</span></div></div>`);
        this._renderTabs();
    }

    _renderTabs(){
        const tabs = [ 
            { id: 'outputs', label: 'ข้อมูลผลผลิต' }, 
            { id: 'evaluators', label: 'ผู้ประเมิน' }, 
            { id: 'indicators', label: 'ตัวชี้วัด' },
            { id: 'plan', label: 'แผนการดำเนินงาน' } 
        ];
        this.elements.tabNav.html(tabs.map(t => `<button data-action="switch-tab" data-tab="${t.id}" class="tab-link ${this.state.activeTab === t.id ? 'active' : ''}">${t.label}</button>`).join(''));
        
        this.elements.tabContents.addClass('hidden');
        this.container.find(`#${this.state.activeTab}-tab-content`).removeClass('hidden');
        
        switch(this.state.activeTab) {
            case 'outputs': this._renderOutputsTab(); break;
            case 'evaluators': this._renderEvaluatorsTab(); break;
            case 'indicators': this._renderIndicatorsTab(); break;
            case 'plan': this._renderPlanTab(); break;
        }
    }
    
    _renderOutputsTab() { 
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        if(!project || !project.outputs || project.outputs.length === 0) {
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
        const allOutputTypes = project.outputs ? [...new Set(project.outputs.map(o => o.type))] : [];
        this.elements.scopeSelectDropdown.html(allOutputTypes.map(type => `<label class="multi-select-option"><input type="checkbox" value="${type}"> ${type}</label>`).join(''));
        if(!project || !project.assignedEvaluators || project.assignedEvaluators.length === 0) {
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
            `;
        }).join(''));
    }

    _renderIndicatorsTab() {
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        if (!project) return;
        
        if (!project.indicators) {
            project.indicators = { proposal: [], plan: [], central: [] };
        }
        this.state.selectedIndicators = project.indicators;
        this._renderCustomIndicatorTable('proposal', this.state.selectedIndicators.proposal);
        this._renderCustomIndicatorTable('plan', this.state.selectedIndicators.plan);
        const outputTypes = project.outputs ? [...new Set(project.outputs.map(o => o.type))] : Object.keys(this.centralIndicators);
        this.elements.outputTypeSelect.html(outputTypes.map(type => `<option value="${type}">${type}</option>`).join(''));
        this._renderDimensionList();
        this._renderSelectedCentralIndicators();

        // Set initial active sub-tab
        const indicatorsContent = this.container.find('#indicators-tab-content');
        indicatorsContent.find('.sub-tab-link').removeClass('active');
        indicatorsContent.find('.sub-tab-content').removeClass('active');
        indicatorsContent.find(`[data-tab="${this.state.activeIndicatorSubTab}"]`).addClass('active');
        indicatorsContent.find(`#${this.state.activeIndicatorSubTab}`).addClass('active');
    }

    _renderPlanTab() { 
       this._renderTaskTable();
       this._renderGanttChart();
       // Set initial active sub-tab
        const planContent = this.container.find('#plan-tab-content');
        planContent.find('.sub-tab-link').removeClass('active');
        planContent.find('.sub-tab-content').removeClass('active');
        planContent.find(`[data-tab="${this.state.activePlanSubTab}"]`).addClass('active');
        planContent.find(`#${this.state.activePlanSubTab}`).addClass('active');
    }

    _renderCustomIndicatorTable(type, indicators) {
        const listElement = (type === 'proposal') ? this.elements.proposalIndicatorList : this.elements.planIndicatorList;
        if (!indicators || indicators.length === 0) {
            listElement.html(`<tr><td colspan="3" class="placeholder-text">ยังไม่มีตัวชี้วัด</td></tr>`);
            return;
        }
        listElement.html(indicators.map(ind => `
            <tr data-id="${ind.id}">
                <td>${ind.name}</td>
                <td>${ind.criteria || '-'}</td>
                <td style="text-align: right;">
                    <button class="action-btn" data-action="edit-custom-indicator" data-type="${type}" data-id="${ind.id}" title="แก้ไข"><i class="fa-solid fa-pencil"></i></button>
                    <button class="action-btn" data-action="delete-custom-indicator" data-type="${type}" data-id="${ind.id}" title="ลบ"><i class="fa-solid fa-trash-can"></i></button>
                </td>
            </tr>
        `).join(''));
    }

    _renderDimensionList() {
        const outputType = this.elements.outputTypeSelect.val();
        const dimensions = this.centralIndicators[outputType] ? Object.keys(this.centralIndicators[outputType]) : [];
        this.elements.dimensionList.html(dimensions.map((dim, index) => `
            <label for="dim-${dim}"><input type="radio" name="dimension" value="${dim}" id="dim-${dim}" ${index === 0 ? 'checked' : ''}> <span>${dim}</span></label>
        `).join(''));
        this._renderIndicatorSelection();
    }
    
    _renderIndicatorSelection() {
        const outputType = this.elements.outputTypeSelect.val();
        const dimension = this.container.find('input[name="dimension"]:checked').val();
        const indicators = (this.centralIndicators[outputType] && this.centralIndicators[outputType][dimension]) ? this.centralIndicators[outputType][dimension] : [];
        
        const tableBody = this.elements.indicatorSelectionBody;
        if (indicators.length === 0) {
             tableBody.html('<tr><td colspan="2" class="placeholder-text">ไม่มีตัวชี้วัดในมิตินี้</td></tr>');
             return;
        }
        tableBody.html(indicators.map(ind => `
            <tr>
                <td style="text-align: center;"><input type="checkbox" class="indicator-checkbox" data-id="${ind.id}" data-name="${ind.name}"></td>
                <td>${ind.name}</td>
            </tr>`).join(''));
    }

    _renderSelectedCentralIndicators() {
        const list = this.elements.selectedIndicatorsList;
        const indicators = this.state.selectedIndicators.central;
        if (!indicators || indicators.length === 0) {
            list.html(`<tr><td colspan="3" class="placeholder-text">ยังไม่มีตัวชี้วัดที่เลือก</td></tr>`);
            return;
        }
        list.html(indicators.map(ind => `
            <tr data-id="${ind.id}">
                <td>${ind.name}</td>
                <td>${ind.dimension}</td>
                <td style="text-align: right;"><button class="action-btn" data-action="remove-central-indicator" data-id="${ind.id}" title="ลบ"><i class="fa-solid fa-trash-can"></i></button></td>
            </tr>
        `).join(''));
    }

    _renderTaskTable() {
        const tableHtml = this.state.activities.map((activity, index) => `
            <tr data-id="${activity.id}">
                <td>${activity.name}</td>
                <td>${activity.start}</td>
                <td>${activity.end}</td>
                <td><div class="progress-bar-container"><div class="progress-bar" style="width: ${activity.progress}%">${activity.progress}%</div></div></td>
                <td style="text-align:center;"><button class="action-btn" data-action="report-progress" data-index="${index}" title="รายงานความก้าวหน้า"><i class="fa-solid fa-file-alt"></i></button></td>
                <td style="text-align:center;"><button class="action-btn" data-action="evaluate-progress" data-index="${index}" title="ประเมินผล"><i class="fa-solid fa-check-to-slot"></i></button></td>
            </tr>
        `).join('');
        this.elements.taskTableBody.html(tableHtml || `<tr><td colspan="6" class="placeholder-text">ยังไม่มีกิจกรรมในแผนงาน</td></tr>`);
    }

    _renderGanttChart() {
        const activities = this.state.activities;
        if(activities.length === 0) {
            this.elements.ganttContainer.html('<div class="placeholder-text" style="min-height: 100px;"><i class="fa-solid fa-chart-bar"></i><p>ไม่มีข้อมูลสำหรับแสดง Gantt Chart</p></div>');
            return;
        };
        const projectStart = new Date(activities.reduce((min, a) => new Date(a.start) < new Date(min) ? a.start : min, activities[0].start));
        const projectEnd = new Date(activities.reduce((max, a) => new Date(a.end) > new Date(max) ? a.end : max, activities[0].end));
        projectStart.setDate(projectStart.getDate() - 7);
        projectEnd.setDate(projectEnd.getDate() + 7);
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
    
    _setupEventListeners() {
        this.container.off(); 
        this.container.on('click', '[data-action]', (e) => {
            e.preventDefault();
            const actionBtn = $(e.currentTarget);
            const action = actionBtn.data('action');
            const id = parseInt(actionBtn.data('id'), 10);
            const type = actionBtn.data('type');
            const index = parseInt(actionBtn.data('index'), 10);
            switch(action) {
                case 'manage-project': this._switchView('details', id); break;
                case 'go-back': this._switchView('list'); break;
                case 'switch-tab': this._handleSwitchTab(actionBtn.data('tab')); break;
                case 'add-output': this._openOutputModal(); break;
                case 'edit-output': this._openOutputModal(id); break;
                case 'delete-output': this._confirmDelete('output', id); break;
                case 'delete-evaluator': this._confirmDelete('evaluator', id); break;
                case 'select-evaluator': this._selectEvaluator(id); break;
                case 'close-modal': this._hideModal(actionBtn.closest('.modal-backdrop')); break;
                case 'report-progress': this._openReportModal(index); break;
                case 'evaluate-progress': this._openEvaluateModal(index); break;
                case 'add-custom-indicator': this._openCustomIndicatorModal(type); break;
                case 'edit-custom-indicator': this._openCustomIndicatorModal(type, id); break;
                case 'delete-custom-indicator': this._confirmDelete(`indicator-${type}`, id); break;
                case 'remove-central-indicator': this._handleRemoveCentralIndicator(id); break;
                case 'add-central-indicators': this._handleAddCentralIndicators(); break;
            }
        });
        this.elements.outputForm.on('submit', (e) => this._handleSaveOutput(e));
        this.elements.assignForm.on('submit', (e) => this._handleAssignEvaluator(e));
        this.elements.addActivityForm.on('submit', (e) => this._handleAddActivity(e));
        this.container.on('submit', '#progress-report-modal form', (e) => this._handleSaveReport(e));
        this.container.on('submit', '#progress-evaluate-modal form', (e) => this._handleSaveEvaluation(e));
        this.elements.customIndicatorForm.on('submit', (e) => this._handleSaveCustomIndicator(e));

        this.elements.projectSearchInput.on('input', () => { this._applyProjectFilters(); this._renderProjectList(); this._renderProjectPagination(); });
        this.elements.projectYearFilter.on('change', () => { this._applyProjectFilters(); this._renderProjectList(); this._renderProjectPagination(); });
        this.elements.projectPagination.on('click', '.page-link', (e) => this._handlePagination(e));
        
        this.container.on('click', '.sub-tab-link', (e) => this._handleSwitchSubTab(e));

        this.elements.evaluatorSearchInput.on('input', (e) => this._handleEvaluatorSearch(e));
        this.elements.scopeSelectBtn.on('click', () => this.elements.scopeSelectDropdown.toggleClass('show'));
        this.elements.scopeSelectDropdown.on('change', 'input', () => this._updateScopeSelectText());
        
        this.elements.outputTypeSelect.on('change', () => this._renderDimensionList());
        this.container.on('change', 'input[name="dimension"]', () => this._renderIndicatorSelection());
        
        this.container.on('change', '#select-all-indicators', (e) => this._handleSelectAllCentralIndicators(e));


        $(document).on('click.projManagement', (e) => {
             if (!$(e.target).closest('.autocomplete-wrapper').length) { this.elements.evaluatorSearchResults.addClass('hidden'); }
             if (!$(e.target).closest('.multi-select-container').length) { this.elements.scopeSelectDropdown.removeClass('show'); }
        });
        this.container.find('#confirm-delete-btn').on('click', () => this._handleDelete());
        this.container.find('#save-all-btn').on('click', () => this._showToast('บันทึกการตั้งค่าทั้งหมดแล้ว'));
    }
    
    _handleAddCentralIndicators() {
        const dimension = this.container.find('input[name="dimension"]:checked').val();
        this.elements.indicatorSelectionBody.find('.indicator-checkbox:checked').each((_, el) => {
            const checkbox = $(el);
            const id = parseInt(checkbox.data('id'), 10);
            const name = checkbox.data('name');

            if (!this.state.selectedIndicators.central.some(ind => ind.id === id)) {
                this.state.selectedIndicators.central.push({ id, name, dimension });
            }
        });
        this._renderSelectedCentralIndicators();
        this._showToast('เพิ่มตัวชี้วัดเรียบร้อยแล้ว');
    }
    
    _handleSelectAllCentralIndicators(e){
        const isChecked = $(e.currentTarget).is(':checked');
        this.elements.indicatorSelectionBody.find('.indicator-checkbox').prop('checked', isChecked);
    }

    _handleSwitchTab(tabId) {
        this.state.activeTab = tabId;
        this._renderTabs();
    }

    _handleSwitchSubTab(e) {
        const tabId = $(e.currentTarget).data('tab');
        const parent = $(e.currentTarget).closest('.tab-content, .panel');
        
        if (parent.closest('#indicators-tab-content').length > 0){
            this.state.activeIndicatorSubTab = tabId;
        } else if (parent.closest('#plan-tab-content').length > 0){
            this.state.activePlanSubTab = tabId;
        }
        
        parent.find('.sub-tab-link').removeClass('active');
        parent.find('.sub-tab-content').removeClass('active');
        $(e.currentTarget).addClass('active');
        parent.find(`#${tabId}`).addClass('active');
    }

    _handleRemoveCentralIndicator(id) {
        this.state.selectedIndicators.central = this.state.selectedIndicators.central.filter(ind => ind.id !== id);
        this._renderSelectedCentralIndicators();
    }

    _openCustomIndicatorModal(type, id = null) {
        this.state.editingCustomIndicator = { type, id };
        this.elements.customIndicatorForm[0].reset();
        const title = (id ? 'แก้ไข' : 'เพิ่ม') + (type === 'proposal' ? 'ตัวชี้วัดตามข้อเสนอ' : 'ตัวชี้วัดจากแผนงาน');
        this.elements.customIndicatorModalTitle.text(title);

        if (id) {
            const indicator = this.state.selectedIndicators[type].find(ind => ind.id === id);
            this.elements.customIndicatorForm.find('#indicator-name').val(indicator.name);
            this.elements.customIndicatorForm.find('#indicator-criteria').val(indicator.criteria);
        }
        this._showModal(this.elements.customIndicatorModal);
    }

    _handleSaveCustomIndicator(e) {
        e.preventDefault();
        const { type, id } = this.state.editingCustomIndicator;
        const name = this.elements.customIndicatorForm.find('#indicator-name').val();
        const criteria = this.elements.customIndicatorForm.find('#indicator-criteria').val();

        if (id) { // Editing
            const index = this.state.selectedIndicators[type].findIndex(ind => ind.id === id);
            this.state.selectedIndicators[type][index] = { id, name, criteria };
        } else { // Adding
            this.state.selectedIndicators[type].push({ id: Date.now(), name, criteria });
        }

        this._renderCustomIndicatorTable(type, this.state.selectedIndicators[type]);
        this._hideModal(this.elements.customIndicatorModal);
        this._showToast('บันทึกตัวชี้วัดเรียบร้อยแล้ว');
    }

    _switchView(view, id = null){
        this.state.currentView = view;
        this.state.selectedProjectId = id;
        if(view === 'details') {
            this.state.activeTab = 'outputs';
            this.state.activeIndicatorSubTab = 'proposal-indicators';
            this.state.activePlanSubTab = 'by-gantt';
        }
        this._renderAll();
    }
    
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
    
    _handleSaveReport(e) { e.preventDefault(); this._hideModal(this.elements.reportModal); this._showToast('บันทึกรายงานแล้ว'); }
    _handleSaveEvaluation(e) { e.preventDefault(); this._hideModal(this.elements.evaluateModal); this._showToast('บันทึกผลประเมินแล้ว'); }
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

    _confirmDelete(type, id) {
        let name = '';
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        if (type === 'output') {
            name = project.outputs.find(o => o.id === id)?.name;
        } else if (type === 'evaluator') {
            const assign = project.assignedEvaluators.find(ae => ae.id === id);
            name = this.state.evaluators.find(e => e.id === assign.evaluatorId)?.name;
        } else if (type.startsWith('indicator-')) {
            const indicatorType = type.split('-')[1];
            name = this.state.selectedIndicators[indicatorType].find(i => i.id === id)?.name;
        }
        this.state.deleteAction = { type, id };
        this.elements.deleteConfirmModal.find('#delete-confirm-text').text(`คุณแน่ใจหรือไม่ว่าต้องการลบ "${name}"?`);
        this._showModal(this.elements.deleteConfirmModal);
    }
    
    _handleDelete() {
        if (!this.state.deleteAction) return;
        const { type, id } = this.state.deleteAction;
        const project = this.state.projects.find(p => p.id === this.state.selectedProjectId);
        let message = '';
        
        if (type === 'output') {
            project.outputs = project.outputs.filter(o => o.id !== id);
            this._renderOutputsTab();
            message = 'ลบผลผลิตเรียบร้อยแล้ว';
        } else if (type === 'evaluator') {
            project.assignedEvaluators = project.assignedEvaluators.filter(ae => ae.id !== id);
            this._renderEvaluatorsTab();
            message = 'ยกเลิกผู้ประเมินเรียบร้อยแล้ว';
        } else if (type.startsWith('indicator-')) {
            const indicatorType = type.split('-')[1];
            this.state.selectedIndicators[indicatorType] = this.state.selectedIndicators[indicatorType].filter(i => i.id !== id);
            this._renderCustomIndicatorTable(indicatorType, this.state.selectedIndicators[indicatorType]);
            message = 'ลบตัวชี้วัดแล้ว';
        }

        this._hideModal(this.elements.deleteConfirmModal);
        this._showToast(message);
        this.state.deleteAction = null;
    }
}

