export default class ConfigOutputTypes {
    container = null;
    elements = {};
    state = { types: [], editingTypeId: null };

    constructor(param) {
        this.container = param.container;
        this.render();
        this.init();
    }

    render() {
        const html = `
            <div class="merl-module-container output-types-scope">
                <div class="space-y-6">
                    <div class="header">
                        <div>
                            <h2>จัดการประเภทผลผลิต</h2>
                            <p>เพิ่ม, แก้ไข, และลบประเภทผลผลิตสำหรับใช้ในระบบ</p>
                        </div>
                        <button id="add-btn" type="button" class="btn btn-primary"><i class="fa-solid fa-plus"></i>เพิ่มประเภทผลผลิต</button>
                    </div>
                    <div class="panel">
                        <div class="table-wrapper">
                            <table class="main-table">
                                <thead><tr><th>ชื่อประเภทผลผลิต</th><th style="width: 150px; text-align: right;">การดำเนินการ</th></tr></thead>
                                <tbody id="table-body"></tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div id="form-modal" class="modal-backdrop">
                    <div class="modal-content">
                        <div class="modal-header"><h3 id="modal-title"></h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div>
                        <form id="item-form" class="modal-body">
                            <div><label for="item-name">ชื่อประเภทผลผลิต</label><input type="text" id="item-name" required></div>
                            <div class="button-group">
                                <button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button>
                                <button type="submit" class="btn btn-primary">บันทึก</button>
                            </div>
                        </form>
                    </div>
                </div>
                <div id="delete-confirm-modal" class="modal-backdrop"><div class="modal-content confirm-modal-content" style="max-width: 400px;"><div class="modal-body"><i class="fa-solid fa-trash-can"></i><h3>ยืนยันการลบ</h3><p id="delete-confirm-text"></p><div class="button-group" style="justify-content: center;"><button data-action="close-modal" class="btn btn-secondary">ยกเลิก</button><button id="confirm-delete-btn" class="btn btn-danger">ยืนยันการลบ</button></div></div></div></div>
                <div id="toast-notification" class="toast"><i id="toast-icon"></i><span id="toast-message"></span></div>
            </div>`;
        this.container.html(html);
    }

    init() {
        $.get('Module/css/?get=ConfigOutputTypes/ConfigOutputTypes.css', cssData => {
            $(`<style>${cssData}</style>`).prependTo(this.container);
        });

        this.elements = {
            tableBody: this.container.find('#table-body'),
            formModal: this.container.find('#form-modal'),
            itemForm: this.container.find('#item-form'),
            modalTitle: this.container.find('#modal-title'),
            deleteConfirmModal: this.container.find('#delete-confirm-modal'),
            toast: this.container.find('#toast-notification'),
        };
        this._loadInitialData();
        this._renderTable();
        this._setupEventListeners();
    }

    _loadInitialData() {
        this.state.types = [
            { id: 1, name: 'ระบบ' },
            { id: 2, name: 'อัลกอริธึม' },
            { id: 3, name: 'database' },
            { id: 4, name: 'dataset' },
        ];
    }

    _renderTable() {
        if (this.state.types.length === 0) {
            this.elements.tableBody.html(`<tr><td colspan="2" class="placeholder-text">ยังไม่มีประเภทผลผลิต</td></tr>`);
            return;
        }
        const tableHtml = this.state.types.map(item => `
            <tr data-id="${item.id}">
                <td><span class="item-name">${item.name}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn" data-action="edit" title="แก้ไข"><i class="fa-solid fa-pencil"></i></button>
                        <button class="action-btn" data-action="delete" title="ลบ"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </td>
            </tr>`).join('');
        this.elements.tableBody.html(tableHtml);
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

        this.container.on('click', '#add-btn', () => {
            this.state.editingTypeId = null;
            this.elements.modalTitle.text('เพิ่มประเภทผลผลิตใหม่');
            this.elements.itemForm[0].reset();
            this._showModal(this.elements.formModal);
        });

        this.container.on('click', '.action-btn', (e) => {
            const actionBtn = $(e.currentTarget);
            const id = parseInt(actionBtn.closest('tr').data('id'));
            const item = this.state.types.find(t => t.id === id);
            if (!item) return;

            if (actionBtn.data('action') === 'edit') {
                this.state.editingTypeId = id;
                this.elements.modalTitle.text('แก้ไขประเภทผลผลิต');
                this.elements.itemForm.find('#item-name').val(item.name);
                this._showModal(this.elements.formModal);
            } else if (actionBtn.data('action') === 'delete') {
                this.elements.deleteConfirmModal.find('#delete-confirm-text').text(`คุณแน่ใจหรือไม่ว่าต้องการลบ "${item.name}"?`);
                this.elements.deleteConfirmModal.find('#confirm-delete-btn').data('id', id);
                this._showModal(this.elements.deleteConfirmModal);
            }
        });

        this.container.on('submit', '#item-form', (e) => {
            e.preventDefault();
            const name = this.elements.itemForm.find('#item-name').val();
            if (this.state.editingTypeId) {
                const item = this.state.types.find(t => t.id === this.state.editingTypeId);
                item.name = name;
                this._showToast('แก้ไขข้อมูลเรียบร้อยแล้ว');
            } else {
                this.state.types.push({ id: Date.now(), name });
                this._showToast('เพิ่มประเภทผลผลิตใหม่แล้ว');
            }
            this._renderTable();
            this._hideModal(this.elements.formModal);
        });

        this.container.on('click', '#confirm-delete-btn', (e) => {
            const id = parseInt($(e.currentTarget).data('id'));
            this.state.types = this.state.types.filter(t => t.id !== id);
            this._renderTable();
            this._hideModal(this.elements.deleteConfirmModal);
            this._showToast('ลบข้อมูลเรียบร้อยแล้ว');
        });
        
        this.container.on('click', '[data-action="close-modal"]', (e) => {
            this._hideModal($(e.currentTarget).closest('.modal-backdrop'));
        });
    }
}