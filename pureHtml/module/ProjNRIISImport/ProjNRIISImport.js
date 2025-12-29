export default class ProjNRIISImport {
    container = null;
    elements = {};
    state = { file: null, isLoading: false, importResult: null };

    constructor(param) {
        this.container = param.container;
        this.render();
        this.init();
    }

    render() {
        const html = `
            <div class="merl-module-container proj-nriis-import-scope">
                <div class="space-y-6">
                    <div class="header">
                        <div>
                            <h2>นำเข้าข้อมูลจาก NRIIS</h2>
                            <p>อัปโหลดไฟล์ Excel (.xlsx, .xls) เพื่อนำเข้าข้อมูลโครงการ</p>
                        </div>
                    </div>
                    <div class="panel">
                        <h4>ขั้นตอนที่ 1: อัปโหลดไฟล์</h4>
                        <div id="file-drop-area" class="file-drop-area">
                            <i class="fa-solid fa-cloud-arrow-up"></i>
                            <p>ลากไฟล์มาวางที่นี่ หรือ <b>คลิกเพื่อเลือกไฟล์</b></p>
                            <span style="font-size: 0.75rem;">รองรับ .xlsx, .xls</span>
                        </div>
                        <input type="file" id="file-input" class="hidden" accept=".xlsx, .xls">
                        <div id="file-info-container" class="hidden"></div>
                        <div class="button-group">
                            <button id="upload-btn" class="btn btn-primary" disabled><i class="fa-solid fa-cogs"></i> ประมวลผลและแสดงตัวอย่าง</button>
                        </div>
                    </div>
                    <div id="result-panel" class="panel hidden">
                        <h4>ขั้นตอนที่ 2: ตรวจสอบและยืนยัน</h4>
                        <div id="loading-overlay" class="loading-overlay hidden"><div class="spinner"></div><span>กำลังประมวลผลไฟล์...</span></div>
                        <div id="result-content">
                            <div id="import-result-alert" style="margin-bottom: 1.5rem;"></div>
                            <div id="preview-section" class="hidden">
                                <p style="color: var(--color-text-muted); font-size: 0.875rem; margin-bottom: 1rem;">ตัวอย่างข้อมูล 5 รายการแรกจากไฟล์:</p>
                                <div class="table-wrapper">
                                    <table class="main-table">
                                        <thead><tr><th>รหัสโครงการ</th><th>ชื่อโครงการ</th><th>หัวหน้าโครงการ</th><th>ปีงบประมาณ</th><th></th></tr></thead>
                                        <tbody id="preview-table-body"></tbody>
                                    </table>
                                </div>
                                <div class="button-group">
                                    <button id="confirm-import-btn" class="btn btn-success"><i class="fa-solid fa-check"></i> ยืนยันการนำเข้า</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="details-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3>รายละเอียดโครงการ</h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><div id="details-modal-body" class="modal-body"></div></div></div>
                <div id="toast-notification" class="toast"><i id="toast-icon"></i><span id="toast-message"></span></div>
            </div>`;
        this.container.html(html);
    }

    init() {
        $.get('Module/css/?get=ProjNRIISImport/ProjNRIISImport.css', cssData => {
            $(`<style>${cssData}</style>`).prependTo(this.container);
        });

        this.elements = {
            fileDropArea: this.container.find('#file-drop-area'),
            fileInput: this.container.find('#file-input'),
            fileInfoContainer: this.container.find('#file-info-container'),
            uploadBtn: this.container.find('#upload-btn'),
            resultPanel: this.container.find('#result-panel'),
            loadingOverlay: this.container.find('#loading-overlay'),
            resultContent: this.container.find('#result-content'),
            importAlert: this.container.find('#import-result-alert'),
            previewSection: this.container.find('#preview-section'),
            previewTableBody: this.container.find('#preview-table-body'),
            confirmImportBtn: this.container.find('#confirm-import-btn'),
            detailsModal: this.container.find('#details-modal'),
            detailsModalBody: this.container.find('#details-modal-body'),
            toast: this.container.find('#toast-notification'),
        };
        this._setupEventListeners();
    }

    _handleFileSelect(file) {
        if (file) {
            this.state.file = file;
            this.elements.fileInfoContainer.html(`<div class="file-info"><span><i class="fa-solid fa-file-excel" style="margin-right: 8px; color: var(--color-success);"></i>${file.name}</span><button class="clear-btn" id="clear-file-btn">&times;</button></div>`);
            this.elements.fileInfoContainer.removeClass('hidden');
            this.elements.uploadBtn.prop('disabled', false);
        }
    }

    _clearFile() {
        this.state.file = null;
        this.elements.fileInput.val('');
        this.elements.fileInfoContainer.addClass('hidden');
        this.elements.uploadBtn.prop('disabled', true);
        this.elements.resultPanel.addClass('hidden');
    }

    _simulateUpload() {
        this.state.isLoading = true;
        this.elements.resultPanel.removeClass('hidden');
        this.elements.loadingOverlay.removeClass('hidden');
        this.elements.resultContent.addClass('hidden');

        setTimeout(() => {
            this.state.isLoading = false;
            this.elements.loadingOverlay.addClass('hidden');
            this.elements.resultContent.removeClass('hidden');

            // Always assume success
            this.state.importResult = { success: true, message: 'ประมวลผลไฟล์สำเร็จ พบ 25 โครงการใหม่', data: [
                {id: 'P001', name_th: 'โครงการระบบติดตามและประเมินผลสำเร็จเพื่อการปรับปรุงและเรียนรู้ (MERL)', name_en: 'Project Monitoring, Evaluation, Resolution and Learning System', type: 'โครงการเดี่ยว', duration: '1 ปี 0 เดือน', budget: 3000000, project_type: 'โครงการใหม่', submitted_other: 'ไม่ยื่นเสนอ', keyword_th: 'การติดตาม,การประเมินผล,การปรับปรุง,และการเรียนรู้', keyword_en: 'Monitoring,Evaluation,Resolution and Learning', leader: 'รศ.ดร.สมชาย ใจดี', year: 2025},
                {id: 'P002', name_th: 'วิจัยและพัฒนาวัสดุกราฟีน', name_en: 'Graphene Material Research and Development', type: 'โครงการเดี่ยว', duration: '2 ปี 6 เดือน', budget: 5000000, project_type: 'โครงการต่อเนื่อง', submitted_other: 'ไม่ยื่นเสนอ', keyword_th: 'กราฟีน,วัสดุศาสตร์', keyword_en: 'Graphene, Material Science', leader: 'ศ.ดร.สมศรี มีสุข', year: 2025},
            ]};

            this.elements.importAlert.html(`<div class="alert alert-success"><i class="fa-solid fa-check-circle"></i>${this.state.importResult.message}</div>`);
            this.elements.previewTableBody.html(this.state.importResult.data.slice(0, 5).map(p => `
                <tr>
                    <td>${p.id}</td>
                    <td>${p.name_th}</td>
                    <td>${p.leader}</td>
                    <td>${p.year}</td>
                    <td style="text-align: right;"><button class="btn btn-secondary btn-sm" data-action="show-details" data-id="${p.id}">รายละเอียด</button></td>
                </tr>`).join(''));
            this.elements.previewSection.removeClass('hidden');
            
        }, 2000);
    }

    _showModal(modal) { modal.addClass('show'); }
    _hideModal(modal) { modal.removeClass('show'); }
    _showToast(message, type = 'success') {
        const icon = this.elements.toast.find('#toast-icon');
        this.elements.toast.find('#toast-message').text(message);
        icon.prop('class', type === 'success' ? 'fa-solid fa-check-circle toast-success' : 'fa-solid fa-exclamation-circle toast-error');
        this.elements.toast.addClass('show');
        setTimeout(() => this.elements.toast.removeClass('show'), 3000);
    }

    _setupEventListeners() {
        this.container.off();

        this.container.on('click', '#file-drop-area', () => this.elements.fileInput.trigger('click'));
        this.elements.fileInput.on('change', (e) => this._handleFileSelect(e.target.files[0]));
        
        this.container.on('click', '#clear-file-btn', () => this._clearFile());
        this.container.on('click', '#upload-btn', () => this._simulateUpload());
        this.container.on('click', '#confirm-import-btn', () => {
            this._showToast('ยืนยันการนำเข้าข้อมูล 25 โครงการเรียบร้อยแล้ว');
            this._clearFile();
        });

        this.container.on('click', '[data-action="show-details"]', (e) => {
            const id = $(e.currentTarget).data('id');
            const project = this.state.importResult.data.find(p => p.id === id);
            
            const detailsHtml = `
                <h4 class="section-header" style="padding-top:0;">รายละเอียดโครงการ</h4>
                <table class="details-table">
                    <tr><td class="label-cell">ชื่อโครงการ (ภาษาไทย)</td><td class="data-cell">${project.name_th}</td></tr>
                    <tr><td class="label-cell">ชื่อโครงการ (ภาษาอังกฤษ)</td><td class="data-cell">${project.name_en}</td></tr>
                    <tr><td class="label-cell">ประเภทโครงการ</td><td class="data-cell">${project.type}</td></tr>
                    <tr><td class="label-cell">ระยะเวลาโครงการ</td><td class="data-cell">${project.duration}</td></tr>
                    <tr><td class="label-cell">งบประมาณที่เสนอขอ</td><td class="data-cell">${new Intl.NumberFormat('th-TH').format(project.budget)} บาท</td></tr>
                    <tr><td class="label-cell">ลักษณะโครงการ</td><td class="data-cell">${project.project_type}</td></tr>
                    <tr><td class="label-cell">โครงการยื่นเสนอขอรับทุนจากหน่วยงานอื่น</td><td class="data-cell">${project.submitted_other}</td></tr>
                </table>
                <h4 class="section-header">คำสำคัญ</h4>
                 <table class="details-table">
                    <tr><td class="label-cell">ภาษาไทย</td><td class="data-cell">${project.keyword_th}</td></tr>
                    <tr><td class="label-cell">ภาษาอังกฤษ</td><td class="data-cell">${project.keyword_en}</td></tr>
                </table>
            `;

            this.elements.detailsModalBody.html(detailsHtml);
            this._showModal(this.elements.detailsModal);
        });

        this.container.on('click', '[data-action="close-modal"]', (e) => {
            this._hideModal($(e.currentTarget).closest('.modal-backdrop'));
        });

        const dropArea = this.elements.fileDropArea[0];
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, (e) => { e.preventDefault(); e.stopPropagation(); }, false);
        });
        ['dragenter', 'dragover'].forEach(eventName => {
            dropArea.addEventListener(eventName, () => this.elements.fileDropArea.addClass('dragover'), false);
        });
        ['dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, () => this.elements.fileDropArea.removeClass('dragover'), false);
        });
        dropArea.addEventListener('drop', (e) => this._handleFileSelect(e.dataTransfer.files[0]), false);
    }
}