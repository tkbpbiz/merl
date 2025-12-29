export default class Header{

    temp= {
        template: `
            <div class="flex-1 flex flex-col">
                <header class="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
                    <button data-action="toggle-sidebar" class="md:hidden text-gray-600"><svg class="w-6 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10zm0 5.25a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 01-.75-.75z" clip-rule="evenodd" /></svg></button>
                    <div class="flex-1 text-center text-sm text-gray-500">เข้าใช้งานในฐานะ: <span id="user-role-display" class="font-semibold text-merl-primary"></span></div>
                    <div class="relative">
                        <button data-action="toggle-profile-menu" class="flex items-center space-x-2">
                            <img id="user-avatar" src="https://ui-avatars.com/api/?name=Admin+User&background=1E3A8A&color=fff&rounded=true&size=32" alt="Admin User" class="w-8 h-8 rounded-full">
                            <span id="user-name-display" class="hidden md:block font-medium text-gray-700">วิษณุ ป.</span>
                        </button>
                        <div id="profile-menu" class="hidden absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-20 ring-1 ring-black ring-opacity-5">
                            <a href="#" data-action="switch-role" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">สลับบทบาท</a>
                            <div class="border-t border-gray-100 my-1"></div>
                            <a href="#" data-action="logout" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">ออกจากระบบ</a>
                        </div>
                    </div>
                </header>
                <main class="flex-1 p-6 lg:p-8 overflow-y-auto" id="main-content-area">
                    <!-- Content will be injected here by JS -->
                </main>
            </div>
        `
    };

    constructor(param){
        var thisObj= this;
        thisObj.container= $(thisObj.temp.template);
        param.container.append(thisObj.container);

    }
}