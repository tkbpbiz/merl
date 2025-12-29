export default class Aside{

    menuStructure = null

    temp={
        template: `
            <aside id="sidebar" class="w-64 bg-merl-primary text-white flex-shrink-0 flex-col transition-all duration-300 ease-in-out md:flex">
                <div class="h-16 flex items-center justify-center px-4 border-b border-white/20">
                    <h1 class="text-2xl font-bold tracking-wider sidebar-text whitespace-nowrap">MERL</h1>
                </div>
                <nav id="main-nav" class="flex-1 px-4 py-6 overflow-y-auto"></nav>
                <div class="px-4 py-4 border-t border-white/20">
                    <button data-action="toggle-sidebar-collapse" class="w-full flex items-center justify-center p-2 rounded-lg text-white/80 hover:bg-white/10">
                        <i id="sidebar-toggle-icon" class="fa-solid fa-chevron-left"></i>
                    </button>
                </div>
            </aside>
        `
    }

    onClick= null;

    constructor(param){
        var thisObj= this;
        thisObj.container= param.container;
        thisObj.menuStructure= param.menuStructure;
        thisObj.template= $(thisObj.temp.template);
        thisObj.container.append(thisObj.template);
        thisObj.onClick= param.onClick;

    }

    render(currentRole){
        var thisObj= this;
        let sidebarHtml = '';
        thisObj.menuStructure.forEach(group => {
            const accessibleItems = group.items.filter(item => item.roles.includes(currentRole));
            if (accessibleItems.length > 0) {
                sidebarHtml += `<div class="space-y-1"><h3 class="px-4 mb-2 mt-4 text-sm font-semibold text-white/50 uppercase tracking-wider sidebar-text whitespace-nowrap">${group.title}</h3>`;
                accessibleItems.forEach(item => {
                    sidebarHtml += `<a href="javascript: " module-action="${item.id}" class="nav-link relative flex items-center px-4 py-2.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"><i class="fa-solid ${item.icon} w-5 text-center mr-3"></i><span class="sidebar-text whitespace-nowrap">${item.text}</span></a>`;
                });
                sidebarHtml += `</div>`;
            }
        });

        thisObj.container.find(`nav`).html(sidebarHtml);

        thisObj.container.find(`nav`).find(`[module-action]`).click(function(){
            thisObj.container.find(`nav`).find(`[module-action]`).removeClass('bg-white/10');
            thisObj.container.find(`nav`).find(`[module-action]`).removeClass('text-white');
            thisObj.container.find(`nav`).find(`[module-action]`).removeClass('font-semibold');
            $(this).addClass('bg-white/10');
            $(this).addClass('text-white');
            $(this).addClass('font-semibold');
            var actionId= $(this).attr('module-action');
            if(thisObj.onClick){
                thisObj.onClick(actionId);
            }
        });
    }
}