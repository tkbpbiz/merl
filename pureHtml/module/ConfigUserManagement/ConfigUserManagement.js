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
        if (typeof param.onInit === 'function') {
            param.onInit(this);
        }
    }

    render() {
        const html = `
            <div class="user-management-scope">
                <div class="space-y-6">
                    <div class="header">
                        <div>
                            <h2>จัดการผู้ใช้</h2>
                            <p>เพิ่ม, แก้ไข, และจัดการสิทธิ์การเข้าถึงของผู้ใช้ในระบบ</p>
                        </div>
                    </div>

                    <div id="stat-cards-container" class="stat-cards-grid"></div>
                    
                    <div class="panel invite-panel">
                        <h3 style="font-size: 1.25rem; font-weight: 600; margin: 0 0 1.5rem 0;">เชิญผู้ใช้ใหม่</h3>
                        <form id="invite-form">
                            <div class="form-grid">
                                <div>
                                    <label for="invite-firstname">ชื่อ</label>
                                    <input type="text" id="invite-firstname" required>
                                </div>
                                <div>
                                    <label for="invite-lastname">นามสกุล</label>
                                    <input type="text" id="invite-lastname" required>
                                </div>
                            </div>
                            <div style="margin-top: 1rem;">
                                <label for="invite-email">อีเมล</label>
                                <input type="email" id="invite-email" required>
                            </div>
                            <div style="margin-top: 1rem;">
                                <label for="invite-role">บทบาท</label>
                                <div class="multi-select-container">
                                    <button type="button" class="multi-select-btn" id="invite-role-btn">
                                        <span id="invite-role-text" class="multi-select-text placeholder">-- เลือกบทบาท --</span>
                                        <i class="fa-solid fa-chevron-down"></i>
                                    </button>
                                    <div class="multi-select-dropdown" id="invite-role-dropdown">
                                        ${Object.entries(this.roles).map(([key, label]) => `
                                            <label class="role-option">
                                                <input type="checkbox" name="invite-roles" value="${key}">
                                                ${label}
                                            </label>
                                        `).join('')}
                                    </div>
                                </div>
                            </div>
                            <div class="button-group">
                                <button type="submit" class="btn btn-primary"><i class="fa-solid fa-paper-plane"></i>ส่งคำเชิญ</button>
                            </div>
                        </form>
                    </div>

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

                <div id="user-modal" class="modal-backdrop"><div class="modal-content"><div class="modal-header"><h3 id="user-modal-title">แก้ไขข้อมูลผู้ใช้</h3><button data-action="close-modal" class="modal-close-btn">&times;</button></div><div class="modal-body"><form id="user-form"><div class="form-grid"><div><label for="user-firstname">ชื่อ</label><input type="text" id="user-firstname" required></div><div><label for="user-lastname">นามสกุล</label><input type="text" id="user-lastname" required></div></div><div style="margin-top: 1rem;"><label for="user-email">อีเมล</label><input type="email" id="user-email" required disabled></div><div style="margin-top: 1rem;"><label>บทบาท</label><div class="multi-select-container"><button type="button" id="edit-role-btn" class="multi-select-btn"><span id="edit-role-text" class="multi-select-text"></span></button><div id="edit-role-dropdown" class="multi-select-dropdown">${Object.entries(this.roles).map(([key, label]) => `<label class="role-option"><input type="checkbox" name="edit-roles" value="${key}">${label}</label>`).join('')}</div></div></div><div class="button-group"><button data-action="close-modal" type="button" class="btn btn-secondary">ยกเลิก</button><button type="submit" class="btn btn-primary">บันทึก</button></div></form></div></div></div>
                <div id="delete-confirm-modal" class="modal-backdrop"><div class="modal-content confirm-modal-content"><div class="modal-body"><i class="fa-solid fa-trash-can"></i><h3>ยืนยันการลบ</h3><p id="delete-confirm-text"></p><div class="button-group" style="justify-content: center;"><button data-action="close-modal" class="btn btn-secondary">ยกเลิก</button><button id="confirm-delete-btn" class="btn btn-danger">ยืนยันการลบ</button></div></div></div></div>
                <div id="toast-notification" class="toast"><i id="toast-icon"></i><span id="toast-message"></span></div>
            </div>
        `;
        this.container.html(html);
    }

    init() {
        this.elements = {
            inviteForm: this.container.find('#invite-form'),
            inviteRoleBtn: this.container.find('#invite-role-btn'),
            inviteRoleDropdown: this.container.find('#invite-role-dropdown'),
            inviteRoleText: this.container.find('#invite-role-text'),
            tableBody: this.container.find('#user-table-body'),
            searchInput: this.container.find('#search-input'),
            roleFilter: this.container.find('#role-filter'),
            statusFilter: this.container.find('#status-filter'),
            statCardsContainer: this.container.find('#stat-cards-container'),
            paginationContainer: this.container.find('#pagination-container'),
            userModal: this.container.find('#user-modal'),
            userModalTitle: this.container.find('#user-modal-title'),
            userForm: this.container.find('#user-form'),
            editRoleBtn: this.container.find('#edit-role-btn'),
            editRoleDropdown: this.container.find('#edit-role-dropdown'),
            editRoleText: this.container.find('#edit-role-text'),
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
                id: i, firstname, lastname, email, roles: userRoles, status,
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
        return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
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
        this.elements.statCardsContainer.html(`
            <div class="stat-card"><div class="icon-wrapper bg-primary-light"><i class="fa-solid fa-users"></i></div><div class="stat-info"><div class="label">ผู้ใช้ทั้งหมด</div><div class="value">${total}</div></div></div>
            <div class="stat-card"><div class="icon-wrapper bg-success-light"><i class="fa-solid fa-user-check"></i></div><div class="stat-info"><div class="label">ใช้งานอยู่</div><div class="value">${active}</div></div></div>
            <div class="stat-card"><div class="icon-wrapper bg-warning-light"><i class="fa-solid fa-user-clock"></i></div><div class="stat-info"><div class="label">รอตอบรับ</div><div class="value">${invited}</div></div></div>`);
    }
    
    _renderUserTable() {
        const start = (this.state.currentPage - 1) * this.state.itemsPerPage;
        const end = start + this.state.itemsPerPage;
        const paginatedUsers = this.state.filteredUsers.slice(start, end);

        if (paginatedUsers.length === 0) {
            this.elements.tableBody.html(`<tr><td colspan="6" style="text-align: center; padding: 2rem;">ไม่พบข้อมูลผู้ใช้</td></tr>`);
            return;
        }

        this.elements.tableBody.html(paginatedUsers.map(user => `
            <tr>
                <td><div class="user-info"><img src="${user.avatar}" alt="${user.firstname}"><div><div class="name">${user.firstname} ${user.lastname}</div><div class="email">${user.email}</div></div></div></td>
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
        `).join(''));
    }

    _renderPagination() {
        const totalItems = this.state.filteredUsers.length;
        if (totalItems <= this.state.itemsPerPage) { this.elements.paginationContainer.html(''); return; }
        const totalPages = Math.ceil(totalItems / this.state.itemsPerPage);
        const startItem = (this.state.currentPage - 1) * this.state.itemsPerPage + 1;
        const endItem = Math.min(startItem + this.state.itemsPerPage - 1, totalItems);

        let pageLinks = '';
        const maxVisiblePages = 5; 
        if (totalPages <= maxVisiblePages + 2) { for (let i = 1; i <= totalPages; i++) { pageLinks += `<button class="page-link ${i === this.state.currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`; }
        } else {
            pageLinks += `<button class="page-link ${1 === this.state.currentPage ? 'active' : ''}" data-page="1">1</button>`;
            let startPage = Math.max(2, this.state.currentPage - 2); let endPage = Math.min(totalPages - 1, this.state.currentPage + 2);
            if (this.state.currentPage <= 3) { endPage = maxVisiblePages - 1; }
            if (this.state.currentPage >= totalPages - 2) { startPage = totalPages - maxVisiblePages + 2; }
            if (startPage > 2) { pageLinks += `<span class="page-link ellipsis">...</span>`; }
            for (let i = startPage; i <= endPage; i++) { pageLinks += `<button class="page-link ${i === this.state.currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`; }
            if (endPage < totalPages - 1) { pageLinks += `<span class="page-link ellipsis">...</span>`; }
            pageLinks += `<button class="page-link ${totalPages === this.state.currentPage ? 'active' : ''}" data-page="${totalPages}">${totalPages}</button>`;
        }

        this.elements.paginationContainer.html(`
            <div class="pagination-info">แสดง ${startItem} - ${endItem} จาก ${totalItems}</div>
            <div class="pagination-nav">
                <button class="page-link" id="prev-page" ${this.state.currentPage === 1 ? 'disabled' : ''}><i class="fa-solid fa-chevron-left"></i></button>
                ${pageLinks}
                <button class="page-link" id="next-page" ${this.state.currentPage === totalPages ? 'disabled' : ''}><i class="fa-solid fa-chevron-right"></i></button>
            </div>`);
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

    _updateRoleSelectText(type) {
        const dropdown = type === 'invite' ? this.elements.inviteRoleDropdown : this.elements.editRoleDropdown;
        const textEl = type === 'invite' ? this.elements.inviteRoleText : this.elements.editRoleText;
        const selectedRoles = dropdown.find('input:checked').map((i, el) => this.roles[$(el).val()]).get();
        
        if (selectedRoles.length === 0) {
            textEl.text('-- เลือกบทบาท --').addClass('placeholder');
        } else {
            textEl.text(selectedRoles.join(', ')).removeClass('placeholder');
        }
    }

    _showModal(modal) { modal.addClass('show'); }
    _hideModal(modal) { modal.removeClass('show'); }
    _showToast(message, type = 'success') {
        const toast = this.elements.toast;
        const icon = toast.find('#toast-icon');
        toast.find('#toast-message').text(message);
        icon.prop('class', `fa-solid ${type === 'success' ? 'fa-check-circle toast-success' : 'fa-solid fa-times-circle toast-error'}`);
        toast.addClass('show');
        setTimeout(() => toast.removeClass('show'), 3000);
    }

    _setupEventListeners() {
        this.container.off();

        // Filters
        this.container.on('input', '#search-input', () => { this.state.currentPage = 1; this._renderAll(); });
        this.container.on('change', '#role-filter, #status-filter', () => { this.state.currentPage = 1; this._renderAll(); });

        // Invite form
        this.container.on('click', '#invite-role-btn', () => this.elements.inviteRoleDropdown.toggleClass('show'));
        this.container.on('change', 'input[name="invite-roles"]', () => this._updateRoleSelectText('invite'));
        this.container.on('submit', '#invite-form', (e) => {
            e.preventDefault();
            const firstname = this.elements.inviteForm.find('#invite-firstname').val();
            const lastname = this.elements.inviteForm.find('#invite-lastname').val();
            const email = this.elements.inviteForm.find('#invite-email').val();
            const roles = this.elements.inviteForm.find('input[name="invite-roles"]:checked').map((i, el) => $(el).val()).get();
            
            if (roles.length === 0) { this._showToast('กรุณาเลือกบทบาทอย่างน้อย 1 อย่าง', 'error'); return; }
            
            const newUser = {
                id: Date.now(), firstname, lastname, email, roles, status: 'Invited',
                avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(firstname)}+${encodeURIComponent(lastname)}&background=random&color=fff`,
                registered_on: new Date().toISOString(), last_login: null
            };
            this.state.users.unshift(newUser);
            this._showToast('เพิ่มและส่งคำเชิญเรียบร้อยแล้ว');
            this.elements.inviteForm[0].reset();
            this._updateRoleSelectText('invite');
            this.state.currentPage = 1;
            this._renderAll();
        });

        // Edit form
        this.container.on('click', '#edit-role-btn', () => this.elements.editRoleDropdown.toggleClass('show'));
        this.container.on('change', 'input[name="edit-roles"]', () => this._updateRoleSelectText('edit'));
        this.container.on('submit', '#user-form', (e) => {
            e.preventDefault();
            if (this.state.editingUserId) {
                const user = this.state.users.find(u => u.id === this.state.editingUserId);
                user.firstname = this.elements.userForm.find('#user-firstname').val();
                user.lastname = this.elements.userForm.find('#user-lastname').val();
                user.roles = this.elements.userForm.find('input[name="edit-roles"]:checked').map((i, el) => $(el).val()).get();
                this._showToast('แก้ไขข้อมูลผู้ใช้เรียบร้อยแล้ว');
                this._renderAll();
                this._hideModal(this.elements.userModal);
            }
        });

        // Close dropdowns
        $(document).on('click.userManagement', (e) => {
            if (!$(e.target).closest('.multi-select-container').length) {
                this.elements.inviteRoleDropdown.removeClass('show');
                this.elements.editRoleDropdown.removeClass('show');
            }
        });

        // Pagination
        this.container.on('click', '.page-link', (e) => {
            const pageLink = $(e.currentTarget);
            if (pageLink.is(':disabled') || pageLink.hasClass('ellipsis')) return;
            if (pageLink.attr('id') === 'prev-page') this.state.currentPage--;
            else if (pageLink.attr('id') === 'next-page') this.state.currentPage++;
            else if (pageLink.data('page')) this.state.currentPage = parseInt(pageLink.data('page'));
            this._renderUserTable(); this._renderPagination();
        });

        // Table actions
        this.container.on('click', '.action-btn', (e) => {
            const actionBtn = $(e.currentTarget);
            const action = actionBtn.data('action');
            const id = parseInt(actionBtn.data('id'));
            const user = this.state.users.find(u => u.id === id);
            if (!user) return;

            if (action === 'edit') {
                this.state.editingUserId = id;
                this.elements.userForm.find('#user-firstname').val(user.firstname);
                this.elements.userForm.find('#user-lastname').val(user.lastname);
                this.elements.userForm.find('#user-email').val(user.email);
                this.elements.userForm.find('input[name="edit-roles"]').each((i, el) => {
                    $(el).prop('checked', user.roles.includes($(el).val()));
                });
                this._updateRoleSelectText('edit');
                this._showModal(this.elements.userModal);
            } else if (action === 'delete') {
                this.container.find('#delete-confirm-text').text(`คุณแน่ใจหรือไม่ว่าต้องการลบผู้ใช้ "${user.firstname} ${user.lastname}"?`);
                this.elements.confirmDeleteBtn.data('id', id);
                this._showModal(this.elements.deleteConfirmModal);
            } else if (action === 'resend') {
                this._showToast(`ส่งคำเชิญอีกครั้งไปที่ ${user.email} แล้ว`);
            }
        });

        // Modal actions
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
    }

    destroy() {
        $(document).off('click.userManagement');
    }
}
