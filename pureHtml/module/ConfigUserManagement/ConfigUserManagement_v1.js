export default class ConfigUserManagement {
    container = null;
    elements = {};
    state = { 
        users: [], 
        filteredUsers: [], 
        editingUserId: null,
        currentPage: 1,
        itemsPerPage: 10,
    };
    roles = {
        Admin: 'ผู้ดูแลระบบ',
        FundOfficer: 'เจ้าหน้าที่ทุน',
        Researcher: 'นักวิจัย',
        PlanResponsible: 'ผู้รับผิดชอบแผนฯ',
        ProjectEvaluator: 'ผู้ประเมินโครงการ',
        PlanEvaluator: 'คณะติดตามและประเมินแผนฯ',
        Funder: 'เจ้าหน้าที่หน่วยงานผู้ให้ทุน'
    };

    constructor(param) {
        this.container = param.container;
        this.render();
        this.init();
        if(typeof param.onInit==='function'){
            param.onInit(this);
        }
    }

    render() {
        // เพิ่มคลาส 'user-management-scope' เพื่อจำกัดขอบเขต CSS
        const html = `
            <div class="merl-module-container user-management-scope">
                <div class="space-y-6">
                    <div class="header">
                        <div>
                            <h2>จัดการผู้ใช้</h2>
                            <p>เพิ่ม, แก้ไข, และจัดการสิทธิ์การเข้าถึงของผู้ใช้ในระบบ</p>
                        </div>
                        <button id="add-user-btn" type="button" class="btn btn-primary"><i class="fa-solid fa-plus"></i>เพิ่มผู้ใช้ใหม่</button>
                    </div>

                    <div id="stat-cards-container" class="stat-cards-grid"></div>
                    
                    <div class="panel">
                        <div class="toolbar">
                            <div class="search-filter-group">
                                <div class="search-wrapper">
                                    <i class="fa-solid fa-search"></i>
                                    <input type="text" id="search-input" placeholder="ค้นหาชื่อหรืออีเมล..." class="search-input">
                                </div>
                                <select id="role-filter">
                                    <option value="">ทุกบทบาท</option>
                                    ${Object.entries(this.roles).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}
                                </select>
                                <select id="status-filter">
                                    <option value="">ทุกสถานะ</option>
                                    <option value="Active">ใช้งาน</option>
                                    <option value="Invited">รอตอบรับ</option>
                                </select>
                            </div>
                        </div>
                        <div class="table-wrapper">
                            <table class="user-table">
                                <thead>
                                    <tr>
                                        <th>ชื่อ-สกุล</th>
                                        <th>บทบาท</th>
                                        <th>สถานะ</th>
                                        <th>วันที่ลงทะเบียน</th>
                                        <th>ล็อกอินล่าสุด</th>
                                        <th>การดำเนินการ</th>
                                    </tr>
                                </thead>
                                <tbody id="user-table-body"></tbody>
                            </table>
                        </div>
                        <div id="pagination-container" class="pagination-container"></div>
                    </div>
                </div>
                <div id="user-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3 id="user-modal-title"></h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><div class="modal-body"><form id="user-form"><div class="form-grid"><div><label for="user-firstname">ชื่อ</label><input type="text" id="user-firstname" required></div><div><label for="user-lastname">นามสกุล</label><input type="text" id="user-lastname" required></div></div><div style="margin-top: 1rem;"><label for="user-email">อีเมล</label><input type="email" id="user-email" required></div><div style="margin-top: 1rem;"><label for="user-role">บทบาท</label><div class="multi-select-container"><button type="button" id="role-select-btn"><span id="role-select-text" class="placeholder">-- เลือกบทบาท --</span><i class="fa-solid fa-chevron-down"></i></button><div id="role-select-dropdown">${Object.entries(this.roles).map(([key, label]) => `<label class="role-option"><input type="checkbox" name="roles" value="${key}"> ${label}</label>`).join('')}</div></div></div><div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึก</button></div></form></div></div></div>
                <div id="delete-confirm-modal" class="modal-backdrop"><div class="modal-content confirm-modal-content" style="max-width: 400px;"><div class="modal-body"><i class="fa-solid fa-trash-can"></i><h3>ยืนยันการลบ</h3><p id="delete-confirm-text"></p><div class="button-group" style="justify-content: center;"><button data-action="close-modal" class="btn btn-secondary">ยกเลิก</button><button id="confirm-delete-btn" class="btn btn-danger">ยืนยันการลบ</button></div></div></div></div>
                <div id="toast-notification" class="toast"><i id="toast-icon"></i><span id="toast-message"></span></div>
            </div>
        `;
        this.container.html(html);
    }

    init() {
        // $.get('Module/css/?get=ConfigUserManagement/ConfigUserManagement.css', cssData => {
        //     $(`<style>${cssData}</style>`).prependTo(this.container);
        // });

        this.elements = {
            addUserBtn: this.container.find('#add-user-btn'),
            tableBody: this.container.find('#user-table-body'),
            searchInput: this.container.find('#search-input'),
            roleFilter: this.container.find('#role-filter'),
            statusFilter: this.container.find('#status-filter'),
            statCardsContainer: this.container.find('#stat-cards-container'),
            paginationContainer: this.container.find('#pagination-container'),
            userModal: this.container.find('#user-modal'),
            userModalTitle: this.container.find('#user-modal-title'),
            userForm: this.container.find('#user-form'),
            roleSelectBtn: this.container.find('#role-select-btn'),
            roleSelectDropdown: this.container.find('#role-select-dropdown'),
            roleSelectText: this.container.find('#role-select-text'),
            deleteConfirmModal: this.container.find('#delete-confirm-modal'),
            confirmDeleteBtn: this.container.find('#confirm-delete-btn'),
            toast: this.container.find('#toast-notification')
        };

        this._loadInitialData();
        this._renderAll();
        this._setupEventListeners();
    }
    
    _generateMockUsers(count) {
        const firstNames = ['สมชาย', 'สมศรี', 'มานะ', 'ปิติ', 'ชูใจ', 'วีระ', 'ดวงใจ', 'สมศักดิ์', 'พรทิพย์', 'เกรียงไกร'];
        const lastNames = ['ใจดี', 'มีสุข', 'อดทน', 'ยินดี', 'กล้าหาญ', 'มานะดี', 'รุ่งเรือง', 'พัฒนา', 'เจริญสุข', 'รุ่งอรุณ'];
        const roleKeys = Object.keys(this.roles);
        const users = [];

        for (let i = 1; i <= count; i++) {
            const firstname = firstNames[Math.floor(Math.random() * firstNames.length)];
            const lastname = lastNames[Math.floor(Math.random() * lastNames.length)];
            const email = `${firstname.toLowerCase()}.${lastname.charAt(0).toLowerCase()}${i}@merl.com`;
            const status = Math.random() > 0.2 ? 'Active' : 'Invited';
            const numRoles = Math.floor(Math.random() * 3) + 1;
            const userRoles = [...roleKeys].sort(() => 0.5 - Math.random()).slice(0, numRoles);
            const registeredDate = new Date(2025, Math.floor(Math.random() * 9), Math.floor(Math.random() * 28) + 1);
            
            let lastLogin = null;
            if (status === 'Active') {
                lastLogin = new Date(registeredDate.getTime() + Math.random() * (new Date().getTime() - registeredDate.getTime()));
            }

            users.push({
                id: i,
                firstname,
                lastname,
                email,
                roles: userRoles,
                status,
                avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(firstname)}+${encodeURIComponent(lastname)}&background=random&color=fff`,
                registered_on: registeredDate.toISOString(),
                last_login: lastLogin ? lastLogin.toISOString() : null
            });
        }
        return users;
    }

    _loadInitialData() {
        this.state.users = this._generateMockUsers(40);
        this.state.filteredUsers = [...this.state.users];
    }

    _formatDateTime(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('th-TH', { 
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    }

    _renderAll() {
        this._applyFilters();
        this._renderStatCards();
        this._renderUserTable();
        this._renderPagination();
    }

    _renderStatCards() {
        const total = this.state.users.length;
        const active = this.state.users.filter(u => u.status === 'Active').length;
        const invited = total - active;
        const statHtml = `
            <div class="stat-card">
                <div class="icon-wrapper bg-primary-light"><i class="fa-solid fa-users"></i></div>
                <div class="stat-info"><div class="label">ผู้ใช้ทั้งหมด</div><div class="value">${total}</div></div>
            </div>
            <div class="stat-card">
                <div class="icon-wrapper bg-success-light"><i class="fa-solid fa-user-check"></i></div>
                <div class="stat-info"><div class="label">ใช้งานอยู่</div><div class="value">${active}</div></div>
            </div>
            <div class="stat-card">
                <div class="icon-wrapper bg-warning-light"><i class="fa-solid fa-user-clock"></i></div>
                <div class="stat-info"><div class="label">รอตอบรับ</div><div class="value">${invited}</div></div>
            </div>
        `;
        this.elements.statCardsContainer.html(statHtml);
    }
    
    _renderUserTable() {
        const start = (this.state.currentPage - 1) * this.state.itemsPerPage;
        const end = start + this.state.itemsPerPage;
        const paginatedUsers = this.state.filteredUsers.slice(start, end);

        if (paginatedUsers.length === 0) {
            this.elements.tableBody.html(`<tr><td colspan="6" style="text-align: center; padding: 2rem;">ไม่พบข้อมูลผู้ใช้</td></tr>`);
            return;
        }

        const tableHtml = paginatedUsers.map(user => `
            <tr>
                <td>
                    <div class="user-info">
                        <img src="${user.avatar}" alt="${user.firstname}">
                        <div><div class="name">${user.firstname} ${user.lastname}</div><div class="email">${user.email}</div></div>
                    </div>
                </td>
                <td>${user.roles.map(role => `<span class="role-badge">${this.roles[role] || role}</span>`).join('')}</td>
                <td><span class="status-badge ${user.status === 'Active' ? 'status-active' : 'status-invited'}">${user.status === 'Active' ? 'ใช้งาน' : 'รอตอบรับ'}</span></td>
                <td>${this._formatDateTime(user.registered_on)}</td>
                <td>${this._formatDateTime(user.last_login)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn" data-action="edit" data-id="${user.id}" title="แก้ไข"><i class="fa-solid fa-pencil"></i></button>
                        <button class="action-btn" data-action="delete" data-id="${user.id}" title="ลบ"><i class="fa-solid fa-trash-can"></i></button>
                        ${user.status === 'Invited' ? `<button class="action-btn" data-action="resend" data-id="${user.id}" title="ส่งคำเชิญอีกครั้ง"><i class="fa-solid fa-paper-plane"></i></button>` : ''}
                    </div>
                </td>
            </tr>
        `).join('');
        this.elements.tableBody.html(tableHtml);
    }

    _renderPagination() {
        const totalItems = this.state.filteredUsers.length;
        if (totalItems <= this.state.itemsPerPage) {
            this.elements.paginationContainer.html('');
            return;
        }
        const totalPages = Math.ceil(totalItems / this.state.itemsPerPage);
        const startItem = (this.state.currentPage - 1) * this.state.itemsPerPage + 1;
        const endItem = Math.min(startItem + this.state.itemsPerPage - 1, totalItems);

        let pageLinks = '';
        const maxVisiblePages = 5; 
        
        if (totalPages <= maxVisiblePages + 2) {
            for (let i = 1; i <= totalPages; i++) {
                pageLinks += `<button class="page-link ${i === this.state.currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
            }
        } else {
            pageLinks += `<button class="page-link ${1 === this.state.currentPage ? 'active' : ''}" data-page="1">1</button>`;
            
            let startPage = Math.max(2, this.state.currentPage - 2);
            let endPage = Math.min(totalPages - 1, this.state.currentPage + 2);

            if (this.state.currentPage <= 3) { endPage = maxVisiblePages - 1; }
            if (this.state.currentPage >= totalPages - 2) { startPage = totalPages - maxVisiblePages + 2; }

            if (startPage > 2) {
                pageLinks += `<span class="page-link ellipsis">...</span>`;
            }
            
            for (let i = startPage; i <= endPage; i++) {
                pageLinks += `<button class="page-link ${i === this.state.currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
            }
            
            if (endPage < totalPages - 1) {
                pageLinks += `<span class="page-link ellipsis">...</span>`;
            }

            pageLinks += `<button class="page-link ${totalPages === this.state.currentPage ? 'active' : ''}" data-page="${totalPages}">${totalPages}</button>`;
        }

        const paginationHtml = `
            <div class="pagination-info">
                แสดง ${startItem} - ${endItem} จาก ${totalItems}
            </div>
            <div class="pagination-nav">
                <button class="page-link" id="prev-page" ${this.state.currentPage === 1 ? 'disabled' : ''}><i class="fa-solid fa-chevron-left"></i></button>
                ${pageLinks}
                <button class="page-link" id="next-page" ${this.state.currentPage === totalPages ? 'disabled' : ''}><i class="fa-solid fa-chevron-right"></i></button>
            </div>
        `;
        this.elements.paginationContainer.html(paginationHtml);
    }

    _applyFilters() {
        const searchTerm = this.elements.searchInput.val().toLowerCase();
        const roleTerm = this.elements.roleFilter.val();
        const statusTerm = this.elements.statusFilter.val();
        
        this.state.filteredUsers = this.state.users.filter(user => {
            const fullName = `${user.firstname} ${user.lastname}`.toLowerCase();
            const matchesSearch = fullName.includes(searchTerm) || user.email.toLowerCase().includes(searchTerm);
            const matchesRole = roleTerm ? user.roles.includes(roleTerm) : true;
            const matchesStatus = statusTerm ? user.status === statusTerm : true;
            return matchesSearch && matchesRole && matchesStatus;
        });
    }

    _updateRoleSelectText() {
        const selectedRoles = this.elements.userForm.find('input[name="roles"]:checked').map(function() {
            return this.value;
        }).get();

        const selectedLabels = selectedRoles.map(key => this.roles[key]);
        
        if (selectedLabels.length === 0) {
            this.elements.roleSelectText.text('-- เลือกบทบาท --').addClass('placeholder');
        } else {
            this.elements.roleSelectText.text(selectedLabels.join(', ')).removeClass('placeholder');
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

        this.container.on('click', '#add-user-btn', () => {
            this.state.editingUserId = null;
            this.elements.userModalTitle.text('เพิ่มผู้ใช้ใหม่');
            this.elements.userForm[0].reset();
            this.container.find('#user-email').prop('disabled', false);
            this._updateRoleSelectText();
            this._showModal(this.elements.userModal);
        });

        this.container.on('input', '#search-input', () => {
            this.state.currentPage = 1;
            this._renderAll();
        });
        this.container.on('change', '#role-filter, #status-filter', () => {
            this.state.currentPage = 1;
            this._renderAll();
        });

        this.container.on('click', '#role-select-btn', () => {
            this.elements.roleSelectDropdown.toggleClass('show');
        });
        
        $(document).on('click', (e) => {
            if (!$(e.target).closest('.multi-select-container').length) {
                this.elements.roleSelectDropdown.removeClass('show');
            }
        });
        
        this.container.on('change', 'input[name="roles"]', () => this._updateRoleSelectText());
        
        this.container.on('click', '.page-link', (e) => {
            const pageLink = $(e.currentTarget);
            if (pageLink.is(':disabled') || pageLink.hasClass('ellipsis')) return;
            
            if (pageLink.attr('id') === 'prev-page') {
                 this.state.currentPage--;
            } else if (pageLink.attr('id') === 'next-page') {
                this.state.currentPage++;
            } else if (pageLink.data('page')) {
                 this.state.currentPage = parseInt(pageLink.data('page'));
            }
            this._renderUserTable();
            this._renderPagination();
        });

        this.container.on('click', '.action-btn', (e) => {
            const actionBtn = $(e.currentTarget);
            const action = actionBtn.data('action');
            const id = parseInt(actionBtn.data('id'));
            const user = this.state.users.find(u => u.id === id);
            if (!user) return;

            if (action === 'edit') {
                this.state.editingUserId = id;
                this.elements.userModalTitle.text('แก้ไขข้อมูลผู้ใช้');
                this.elements.userForm.find('#user-firstname').val(user.firstname);
                this.elements.userForm.find('#user-lastname').val(user.lastname);
                this.elements.userForm.find('#user-email').val(user.email).prop('disabled', true);
                this.elements.userForm.find('input[name="roles"]').each(function() {
                    $(this).prop('checked', user.roles.includes(this.value));
                });
                this._updateRoleSelectText();
                this._showModal(this.elements.userModal);
            } else if (action === 'delete') {
                this.container.find('#delete-confirm-text').text(`คุณแน่ใจหรือไม่ว่าต้องการลบผู้ใช้ "${user.firstname} ${user.lastname}"?`);
                this.elements.confirmDeleteBtn.data('id', id);
                this._showModal(this.elements.deleteConfirmModal);
            } else if (action === 'resend') {
                this._showToast(`ส่งคำเชิญอีกครั้งไปที่ ${user.email} แล้ว`);
            }
        });

        this.container.on('click', '[data-action="close-modal"]', (e) => {
            this._hideModal($(e.currentTarget).closest('.modal-backdrop'));
        });

        this.container.on('click', '#confirm-delete-btn', (e) => {
            const id = $(e.currentTarget).data('id');
            this.state.users = this.state.users.filter(u => u.id !== id);
            this.state.currentPage = 1;
            this._renderAll();
            this._hideModal(this.elements.deleteConfirmModal);
            this._showToast('ลบผู้ใช้เรียบร้อยแล้ว');
        });

        this.container.on('submit', '#user-form', (e) => {
            e.preventDefault();
            const firstname = this.elements.userForm.find('#user-firstname').val();
            const lastname = this.elements.userForm.find('#user-lastname').val();
            const email = this.elements.userForm.find('#user-email').val();
            const roles = this.elements.userForm.find('input[name="roles"]:checked').map(function() { return this.value; }).get();
            
            if (roles.length === 0) {
                this._showToast('กรุณาเลือกบทบาทอย่างน้อย 1 อย่าง', 'error');
                return;
            }

            if (this.state.editingUserId) { // Editing
                const user = this.state.users.find(u => u.id === this.state.editingUserId);
                user.firstname = firstname;
                user.lastname = lastname;
                user.roles = roles;
                user.avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(firstname)}+${encodeURIComponent(lastname)}&background=random&color=fff`;
                this._showToast('แก้ไขข้อมูลผู้ใช้เรียบร้อยแล้ว');
            } else { // Adding new
                const newUser = {
                    id: Date.now(),
                    firstname, lastname, email, roles,
                    status: 'Invited',
                    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(firstname)}+${encodeURIComponent(lastname)}&background=random&color=fff`,
                    registered_on: new Date().toISOString(),
                    last_login: null
                };
                this.state.users.unshift(newUser);
                this._showToast('เพิ่มและส่งคำเชิญเรียบร้อยแล้ว');
            }
            
            this.state.currentPage = 1;
            this._renderAll();
            this._hideModal(this.elements.userModal);
        });
    }
}