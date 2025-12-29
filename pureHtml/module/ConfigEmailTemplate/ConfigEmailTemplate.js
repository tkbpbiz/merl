export default class ConfigEmailTemplate {
    container = null;
    elements = {};
    state = {
        activeTemplateId: null,
        isDirty: false,
        discardConfirmedCallback: null,
        lastSelectionRange: null, // For cursor position
        emailHeader: '', // Will be loaded from file
        emailFooter: ''  // Will be loaded from file
    };
    mockData = [
        { 
            id: 'invite-user', name: 'เชิญผู้ใช้งานใหม่', subject: 'ขอเชิญเข้าร่วมระบบ MERL', 
            body: '<p>สวัสดี {{user_name}},</p><p>คุณได้รับเชิญให้เข้าร่วมระบบ MERL ในฐานะ <strong>{{user_role}}</strong></p>', 
            variables: [ { key: '{{user_name}}', label: 'ชื่อผู้ใช้' }, { key: '{{user_role}}', label: 'บทบาทผู้ใช้' } ] 
        },
        { 
            id: 'password-reset', name: 'รีเซ็ตรหัสผ่าน', subject: 'คำขอรีเซ็ตรหัสผ่านสำหรับ MERL', 
            body: '<p>สวัสดี {{user_name}},</p><p>โปรดคลิกที่ลิงก์ต่อไปนี้เพื่อรีเซ็ตรหัสผ่านของคุณ: <a href="{{reset_link}}">รีเซ็ตรหัสผ่าน</a></p>', 
            variables: [ { key: '{{user_name}}', label: 'ชื่อผู้ใช้' }, { key: '{{reset_link}}', label: 'ลิงก์รีเซ็ตรหัสผ่าน' } ] 
        }
    ];

    constructor(param) {
        this.container = param.container;
        this.render();
        this.init();
    }

    render() {
        const html = `
            <div class="merl-module-container email-template-scope">
                <div class="space-y-6">
                    <div class="header">
                        <div>
                            <h2>จัดการเทมเพลตอีเมล</h2>
                            <p>แก้ไขเนื้อหาอีเมลอัตโนมัติที่ส่งจากระบบ</p>
                        </div>
                    </div>
                    <div class="main-grid">
                        <div class="panel">
                            <div class="panel-header-actions"><h4>เทมเพลตอีเมล</h4></div>
                            <div id="template-list-container"></div>
                        </div>
                        <div class="panel editor-panel">
                            <div><label for="email-subject">หัวข้ออีเมล</label><input type="text" id="email-subject"></div>
                            <div class="mt-4">
                                <label>เนื้อหาอีเมล (Body)</label>
                                <div class="editor-container">
                                    <div class="editor-toolbar">
                                        <button type="button" class="editor-action" data-command="bold"><i class="fa-solid fa-bold"></i></button>
                                        <button type="button" class="editor-action" data-command="italic"><i class="fa-solid fa-italic"></i></button>
                                        <button type="button" class="editor-action" data-command="underline"><i class="fa-solid fa-underline"></i></button>
                                    </div>
                                    <div id="email-editor" contenteditable="true"></div>
                                </div>
                            </div>
                            <div class="mt-4">
                                <h5 class="panel-header" style="margin-bottom: 0.5rem; font-size: 0.875rem; font-weight: 500;">ตัวแปรที่ใช้ได้ (คลิกเพื่อแทรก)</h5>
                                <div id="variable-tags-container" class="tags-container"></div>
                            </div>
                            <div class="mt-6 button-group">
                                <button id="preview-template-btn" type="button" class="btn btn-secondary"><i class="fa-solid fa-eye"></i>แสดงตัวอย่าง</button>
                                <button id="save-template-btn" type="button" class="btn btn-primary" disabled><i class="fa-solid fa-save"></i>บันทึก</button>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="preview-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3>ตัวอย่างอีเมล</h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><div class="modal-body"><div class="mb-4"><span style="font-weight: bold;">Subject: </span><span id="preview-subject"></span></div><div style="border: 1px solid #e5e7eb; border-radius: 0.5rem; padding: 1rem; background-color: #f9fafb;"><div id="preview-body" class="prose"></div></div></div></div></div>
                <div id="confirm-modal" class="modal-backdrop"><div class="modal-content confirm-modal-content"><div class="modal-body"><i class="fa-solid fa-triangle-exclamation"></i><h3>การเปลี่ยนแปลงที่ยังไม่ได้บันทึก</h3><p>ต้องการละทิ้งการเปลี่ยนแปลงหรือไม่?</p><div class="button-group" style="justify-content: center;"><button data-action="confirm-discard" class="btn btn-danger">ละทิ้ง</button><button data-action="cancel-discard" class="btn btn-secondary">ยกเลิก</button></div></div></div></div>
                <div id="toast-notification" class="toast"><i id="toast-icon"></i><span id="toast-message"></span></div>
            </div>
        `;
        this.container.html(html);
    }

    init() {
        const thisObj = this;

        $.when(
            $.get('Module/css/?get=ConfigEmailTemplate/ConfigEmailTemplate.css'),
            $.get('Module/template/?get=ConfigEmailTemplate/template.header.html'),
            $.get('Module/template/?get=ConfigEmailTemplate/template.footer.html')
        ).done(function(cssData, headerData, footerData) {
            
            $(`<style>${cssData[0]}</style>`).prependTo(thisObj.container);

            thisObj.state.emailHeader = headerData[0];
            thisObj.state.emailFooter = footerData[0];

            thisObj.elements = {
                listContainer: thisObj.container.find('#template-list-container'),
                subject: thisObj.container.find('#email-subject'),
                editor: thisObj.container.find('#email-editor'),
                varTagsContainer: thisObj.container.find('#variable-tags-container'),
                saveBtn: thisObj.container.find('#save-template-btn'),
                previewModal: thisObj.container.find('#preview-modal'),
                confirmModal: thisObj.container.find('#confirm-modal'),
                toast: thisObj.container.find('#toast-notification'),
            };
            
            thisObj._loadInitialData();
            thisObj._renderAll();
            thisObj._setupEventListeners();
        });
    }

    _loadInitialData() {
        if (this.mockData.length > 0) {
            this.state.activeTemplateId = this.mockData[0].id;
        }
    }
    
    _renderAll() {
        this._renderTemplateList();
        if(this.state.activeTemplateId) {
            this._loadTemplateIntoEditor(this.state.activeTemplateId);
        }
    }
    
    _createPillHTML(variableKey, variableLabel) {
        return `<span class="email-variable-pill" contenteditable="false" data-variable="${variableKey}">${variableLabel}<span class="pill-delete">&times;</span></span>`;
    }

    _textToPills(htmlString) {
        if (!htmlString) return '';
        const template = this.mockData.find(t => t.id === this.state.activeTemplateId);
        if (!template) return htmlString;
        const regex = /\{\{.*?\}\}/g;
        return htmlString.replace(regex, (match) => {
            const variable = template.variables.find(v => v.key === match);
            return this._createPillHTML(match, variable ? variable.label : match);
        });
    }

    _pillsToText(htmlString) {
        const tempDiv = $('<div>').html(htmlString);
        tempDiv.find('.email-variable-pill').each(function() {
            $(this).replaceWith($(this).data('variable'));
        });
        return tempDiv.html();
    }
    
    _renderTemplateList() {
        this.elements.listContainer.html(this.mockData.map(template => `
            <button type="button" class="template-item ${template.id === this.state.activeTemplateId ? 'active' : ''}" data-id="${template.id}">
                <span>${template.name}</span>
                <i class="fa-solid fa-chevron-right icon-arrow"></i>
            </button>
        `).join('') || '<p class="placeholder-text">ยังไม่มีเทมเพลต</p>');
    }

    _loadTemplateIntoEditor(templateId) {
        this.state.activeTemplateId = templateId;
        this.container.find('.template-item').removeClass('active');
        this.container.find(`.template-item[data-id="${templateId}"]`).addClass('active');
        
        const template = this.mockData.find(t => t.id === templateId);
        if (template) {
            this.elements.subject.val(template.subject);
            this.elements.editor.html(this._textToPills(template.body));
            this.elements.varTagsContainer.html(template.variables.map(v => `<span class="variable-tag" data-key="${v.key}">${v.label}</span>`).join(''));
        }
        this._setDirty(false);
    }

    _setDirty(isDirty) {
        this.state.isDirty = isDirty;
        this.elements.saveBtn.prop('disabled', !isDirty);
    }
    
    _handleUnsavedChanges(callback) {
        if (this.state.isDirty) {
            this.state.discardConfirmedCallback = callback;
            this.elements.confirmModal.addClass('show');
        } else {
            callback();
        }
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

        const saveSelection = () => {
            const sel = window.getSelection();
            if (sel.getRangeAt && sel.rangeCount && this.elements.editor[0].contains(sel.anchorNode)) {
                this.state.lastSelectionRange = sel.getRangeAt(0);
            }
        };
        this.elements.editor.on('mouseup keyup blur', saveSelection);

        this.elements.subject.on('input', () => this._setDirty(true));
        this.elements.editor.on('input', () => this._setDirty(true));

        this.container.on('click', '.template-item', (e) => {
            const templateId = $(e.currentTarget).data('id');
            if (templateId !== this.state.activeTemplateId) {
                this._handleUnsavedChanges(() => this._loadTemplateIntoEditor(templateId));
            }
        });

        this.container.on('click', '.editor-action', (e) => {
            document.execCommand($(e.currentTarget).data('command'), false, null);
            this.elements.editor.focus();
            this._setDirty(true);
        });

        this.container.on('click', '.variable-tag', (e) => {
            this.elements.editor.focus();
            if (this.state.lastSelectionRange) {
                const sel = window.getSelection();
                sel.removeAllRanges();
                sel.addRange(this.state.lastSelectionRange);
            }
            const varKey = $(e.currentTarget).data('key');
            const varLabel = $(e.currentTarget).text();
            const pillHtml = this._createPillHTML(varKey, varLabel);
            document.execCommand('insertHTML', false, `&nbsp;${pillHtml}&nbsp;`);
            this._setDirty(true);
        });
        
        this.container.on('click', '.pill-delete', (e) => {
            $(e.currentTarget).closest('.email-variable-pill').remove();
            this._setDirty(true);
        });

        this.container.on('click', '#save-template-btn', () => {
            const index = this.mockData.findIndex(t => t.id === this.state.activeTemplateId);
            if (index !== -1) {
                this.mockData[index].subject = this.elements.subject.val();
                this.mockData[index].body = this._pillsToText(this.elements.editor.html());
            }
            this._showToast('บันทึกการเปลี่ยนแปลงเรียบร้อยแล้ว');
            this._setDirty(false);
        });
        
        this.container.on('click', '#preview-template-btn', () => {
            let subject = this.elements.subject.val();
            let body = this._pillsToText(this.elements.editor.html());
            const template = this.mockData.find(t => t.id === this.state.activeTemplateId);
            if(template) {
               template.variables.forEach(v => {
                    const placeholder = v.label;
                    const regex = new RegExp(v.key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'g');
                    subject = subject.replace(regex, `[${placeholder}]`);
                    body = body.replace(regex, `[${placeholder}]`);
               });
            }
            this.container.find('#preview-subject').text(subject);
            this.container.find('#preview-body').html(this.state.emailHeader + body + this.state.emailFooter);
            this._showModal(this.elements.previewModal);
        });

        this.container.on('click', '[data-action="close-modal"]', (e) => {
            this._hideModal($(e.currentTarget).closest('.modal-backdrop'));
        });

        this.container.on('click', '[data-action="confirm-discard"]', () => {
            if (this.state.discardConfirmedCallback) {
                this._setDirty(false);
                this.state.discardConfirmedCallback();
            }
            this._hideModal(this.elements.confirmModal);
        });

        this.container.on('click', '[data-action="cancel-discard"]', () => {
            this._hideModal(this.elements.confirmModal);
        });
    }
}

