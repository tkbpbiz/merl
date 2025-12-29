import Aside from '/module/_layout/Aside.js';
import Header from '/module/_layout/Header.js';
import ConfigEmailTemplate from '/module/ConfigEmailTemplate/ConfigEmailTemplate.js';
import ConfigUserManagement from '/module/ConfigUserManagement/ConfigUserManagement.js';
import ConfigMetrics from '/module/ConfigMetrics/ConfigMetrics.js';
import ConfigOutputTypes from '/module/ConfigOutputTypes/ConfigOutputTypes.js';
import ProjNRIISImport from '/module/ProjNRIISImport/ProjNRIISImport.js';
import ProjOutputManagement from '/module/ProjOutputManagement/ProjOutputManagement.js';

import ProjManagement from '/module/ProjManagement/ProjManagement.js';

import ProjEvalSetup from '/module/ProjEvalSetup/ProjEvalSetup.js';
import ProjProgressImport from '/module/ProjProgressImport/ProjProgressImport.js';
import ProjFormManagement from '/module/ProjFormManagement/ProjFormManagement.js';
import ProjEvaluation from '/module/ProjEvaluation/ProjEvaluation.js';
import ProjSummary from '/module/ProjSummary/ProjSummary.js';
import ProjImprovementLog from '/module/ProjImprovementLog/ProjImprovementLog.js';
import PlanImport from '/module/PlanImport/PlanImport.js';
import PlanEvalSetup from '/module/PlanEvalSetup/PlanEvalSetup.js';
import PlanDashboard from '/module/PlanDashboard/PlanDashboard.js';
import PlanFormManagement from '/module/PlanFormManagement/PlanFormManagement.js';
import PlanEvaluation from '/module/PlanEvaluation/PlanEvaluation.js';
import PlanSummary from '/module/PlanSummary/PlanSummary.js';
import PlanImprovementLog from '/module/PlanImprovementLog/PlanImprovementLog.js';
import KmManagement from '/module/KmManagement/KmManagement.js';
import KmSearch from '/module/KmSearch/KmSearch.js';

export default class App{

    template= null;
    container= null;
    suffix= null;

    home= "ManageUser";

    aside= null;
    header= null;

    roles= {
        Admin: { title: 'ผู้ดูแลระบบ', description: 'จัดการผู้ใช้, สิทธิ์, และตั้งค่าภาพรวมของระบบ', color: 'red' },
        FundOfficer: { title: 'เจ้าหน้าที่ทุน', description: 'ดูแลเรื่องงบประมาณ, การจัดสรรทุน, และรายงานทางการเงิน', color: 'purple' },
        Researcher: { title: 'นักวิจัย', description: 'บันทึกความก้าวหน้า, อัปโหลดหลักฐาน, และรายงานปัญหา', color: 'green' },
        PlanResponsible: { title: 'ผู้รับผิดชอบแผนฯ', description: 'จัดการแผนการดำเนินงานและเชื่อมโยงโครงการ', color: 'blue' },
        ProjectEvaluator: { title: 'ผู้ประเมินโครงการ', description: 'ประเมินผลโครงการ, ให้ข้อเสนอแนะ, และตรวจสอบหลักฐาน', color: 'teal' },
        PlanEvaluator: { title: 'คณะติดตามและประเมินแผนฯ', description: 'ประเมินผลระดับแผนงานและให้ข้อเสนอแนะ', color: 'orange' },
        Funder: { title: 'เจ้าหน้าที่หน่วยงานผู้ให้ทุน', description: 'กำหนดเวลาและตรวจสอบข้อมูลในภาพรวม', color: 'indigo' }
    }

    menuStructure = [
        { title: 'บริหารจัดการข้อมูล', items: [
            { id: 'config-user-management', icon: 'fa-users-cog', text: 'จัดการผู้ใช้', roles: ['Admin', 'FundOfficer'] },
            { id: 'config-email-template', icon: 'fa-envelope-open-text', text: 'จัดการเทมเพลตอีเมล', roles: ['Admin'] },
            { id: 'config-metrics', icon: 'fa-ruler-combined', text: 'จัดการมิติการประเมิน', roles: ['Admin'] },
            { id: 'config-output-types', icon: 'fa-box-archive', text: 'จัดการประเภทผลผลิต', roles: ['Admin'] }
        ]},
        { title: 'ระดับโครงการ', items: [
            { id: 'proj-nriis-import', icon: 'fa-file-import', text: 'นำเข้าข้อมูลจาก NRIIS', roles: ['Admin','FundOfficer'] },
            { id: 'proj-output-management', icon: 'fa-cubes', text: 'จัดการข้อมูลผลผลิต', roles: ['Admin','Researcher'] },

            { id: 'proj-management', icon: 'fa-cogs', text: 'จัดการโครงการ', roles: ['Admin','FundOfficer', 'PlanResponsible'] },

            { id: 'proj-eval-setup', icon: 'fa-cogs', text: 'จัดการแผน/เงื่อนไข', roles: ['Admin','FundOfficer', 'PlanResponsible'] },
            { id: 'proj-progress-import', icon: 'fa-file-upload', text: 'นำเข้าข้อมูลรายงาน', roles: ['Admin','Researcher'] },
            { id: 'proj-form-management', icon: 'fa-clipboard-list', text: 'จัดการแบบฟอร์ม', roles: ['Admin','FundOfficer'] },
            { id: 'proj-evaluation', icon: 'fa-tasks', text: 'ประเมินโครงการ', roles: ['Admin','ProjectEvaluator'] },
            { id: 'proj-summary', icon: 'fa-chart-bar', text: 'สรุปผลและรายงาน', roles: ['Admin','FundOfficer'] },
            { id: 'proj-improvement-log', icon: 'fa-history', text: 'บันทึกผลการปรับปรุง', roles: ['Admin','Researcher'] }
        ]},
        { title: 'ระดับแผนงาน', items: [
            { id: 'plan-import', icon: 'fa-sitemap', text: 'จัดการ/เชื่อมโยงแผนงาน', roles: ['Admin','PlanResponsible'] },
            { id: 'plan-eval-setup', icon: 'fa-calendar-alt', text: 'กำหนดการประเมินแผน', roles: ['Admin','Funder'] },
            { id: 'plan-dashboard', icon: 'fa-chart-pie', text: 'Dashboard แผนงาน', roles: ['Admin','FundOfficer'] },
            { id: 'plan-form-management', icon: 'fa-file-alt', text: 'จัดการแบบฟอร์มแผนงาน', roles: ['Admin'] },
            { id: 'plan-evaluation', icon: 'fa-check-double', text: 'ประเมินแผนงาน', roles: ['Admin','PlanEvaluator'] },
            { id: 'plan-summary', icon: 'fa-poll', text: 'สรุปผลและรายงานแผนงาน', roles: ['Admin','FundOfficer'] },
            { id: 'plan-improvement-log', icon: 'fa-undo', text: 'บันทึกผลการปรับปรุงแผนงาน', roles: ['Admin','PlanResponsible'] }
        ]},
        { title: 'ฐานความรู้', items: [
            { id: 'km-management', icon: 'fa-book-open', text: 'จัดการฐานความรู้', roles: ['Admin','FundOfficer'] },
            { id: 'km-search', icon: 'fa-search', text: 'สืบค้นข้อมูล', roles: ['Admin','Researcher'] }
        ]}
    ];

    moduleMapper = {
        // บริหารจัดการข้อมูล (Config)
        'config-user-management': ConfigUserManagement,
        'config-email-template': ConfigEmailTemplate,
        'config-metrics': ConfigMetrics,
        'config-output-types': ConfigOutputTypes,

        // ระดับโครงการ (Proj)
        'proj-nriis-import': ProjNRIISImport,
        'proj-output-management': ProjOutputManagement,
        'proj-management': ProjManagement,
        'proj-eval-setup': ProjEvalSetup,
        'proj-progress-import': ProjProgressImport,
        'proj-form-management': ProjFormManagement,
        'proj-evaluation': ProjEvaluation,
        'proj-summary': ProjSummary,
        'proj-improvement-log': ProjImprovementLog,

        // ระดับแผนงาน (Plan)
        'plan-import': PlanImport,
        'plan-eval-setup': PlanEvalSetup,
        'plan-dashboard': PlanDashboard,
        'plan-form-management': PlanFormManagement,
        'plan-evaluation': PlanEvaluation,
        'plan-summary': PlanSummary,
        'plan-improvement-log': PlanImprovementLog,

        // ฐานความรู้ (KM)
        'km-management': KmManagement,
        'km-search': KmSearch
    };

    moduleFolder= {
        // บริหารจัดการข้อมูล (Config)
        'config-user-management': 'ConfigUserManagement',
        'config-email-template': 'ConfigEmailTemplate',
        'config-metrics': 'ConfigMetrics',
        'config-output-types': 'ConfigOutputTypes',

        // ระดับโครงการ (Proj)
        'proj-nriis-import': 'ProjNRIISImport',
        'proj-output-management': 'ProjOutputManagement',
        'proj-management': 'ProjManagement',
        'proj-eval-setup': 'ProjEvalSetup',
        'proj-progress-import': 'ProjProgressImport',
        'proj-form-management': 'ProjFormManagement',
        'proj-evaluation': 'ProjEvaluation',
        'proj-summary': 'ProjSummary',
        'proj-improvement-log': 'ProjImprovementLog',

        // ระดับแผนงาน (Plan)
        'plan-import': 'PlanImport',
        'plan-eval-setup': 'PlanEvalSetup',
        'plan-dashboard': 'PlanDashboard',
        'plan-form-management': 'PlanFormManagement',
        'plan-evaluation': 'PlanEvaluation',
        'plan-summary': 'PlanSummary',
        'plan-improvement-log': 'PlanImprovementLog',

        // ฐานความรู้ (KM)
        'km-management': 'KmManagement',
        'km-search': 'KmSearch'
    }

    instance= {};

    constructor(param){
        var thisObj= this;
        thisObj.suffix= Date.now();
        thisObj.container= param.container;
        thisObj.render();

        thisObj.bpbiz= param.bpbiz;

        console.log(thisObj.bpbiz.getURLInfo());
    }

    render(){
        var thisObj= this;
        $.get('/module/App/App.template.html', function(data){
            thisObj.template= $(`<div id="app-${thisObj.suffix}" page="App">${data}</div>`);
            thisObj.container.append(thisObj.template);

            thisObj.aside= new Aside({
                container: thisObj.container.find(`[container="body"]`),
                menuStructure: thisObj.menuStructure,
                onClick: (id)=>{
                    thisObj.showModule(id, thisObj.moduleMapper[id]);
                }
            });
            thisObj.aside.render("Admin");

            thisObj.header= new Header({
                container: thisObj.container.find(`[container="body"]`),
            });
            thisObj.moduleContainer= thisObj.header.container.find(`main`);

            $.get('/module/App/App.css', function(cssData){
                $(`<style>${cssData}</style>`).prependTo(thisObj.container);
            });
        });
    }

    showModule(instanceID, thisInstance){
        var thisObj= this;
        if(thisObj.moduleContainer.find(`[moduleID="${instanceID}"]`).length === 0){
            thisObj.moduleContainer.append($(`<div moduleID="${instanceID}" class="module-${instanceID}"></div>`));
        }

        var thisModuleContainer= thisObj.moduleContainer.find(`[moduleID="${instanceID}"]`);

        if(typeof thisObj.instance[instanceID] === 'undefined'){

            $.get(`/module/${thisObj.moduleFolder[instanceID]}/${thisObj.moduleFolder[instanceID]}.css`, function(cssData){
                // $(`<style>${cssData}</style>`).appendTo('body');

                // console.log(`thisModuleContainer`, thisModuleContainer);

                thisObj.instance[instanceID] = new thisInstance({
                    container: thisModuleContainer,
                    onInit: function(){
                        // $(`<style>@scope (.module-${instanceID}) {${cssData}}</style>`).prependTo(thisModuleContainer);
                        $(`<style>${cssData}</style>`).prependTo(thisModuleContainer);
                    }
                });


                thisObj.moduleContainer.find(`[moduleID="${instanceID}"]`).show().siblings().hide();
            });
        }else{
            thisObj.moduleContainer.find(`[moduleID="${instanceID}"]`).show().siblings().hide();
        }

    }

}