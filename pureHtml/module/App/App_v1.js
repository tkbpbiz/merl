
import Aside from '/module/_layout/Aside.js';
import Header from '/module/_layout/Header.js';
import ConfigEmailTemplate from '/module/ConfigEmailTemplate/ConfigEmailTemplate.js';
import ConfigUserManagement from '/module/ConfigUserManagement/ConfigUserManagement.js';
import ConfigMetrics from '/module/ConfigMetrics/ConfigMetrics.js';
import ConfigOutputTypes from '/module/ConfigOutputTypes/ConfigOutputTypes.js';
import ProjNRIISImport from '/module/ProjNRIISImport/ProjNRIISImport.js';
import ProjOutputManagement from '/module/ProjOutputManagement/ProjOutputManagement.js';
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
    aside= null;
    header= null;
    instance= {};
    loadedScripts = {}; // State for tracking loaded scripts

    roles= {
        Admin: { title: 'ผู้ดูแลระบบ', description: 'จัดการผู้ใช้, สิทธิ์, และตั้งค่าภาพรวมของระบบ', color: 'red' },
        FundOfficer: { title: 'เจ้าหน้าที่ทุน', description: 'ดูแลเรื่องงบประมาณ, การจัดสรรทุน, และรายงานทางการเงิน', color: 'purple' },
        Researcher: { title: 'นักวิจัย', description: 'บันทึกความก้าวหน้า, อัปโหลดหลักฐาน, และรายงานปัญหา', color: 'green' },
        PlanResponsible: { title: 'ผู้รับผิดชอบแผนฯ', description: 'จัดการแผนการดำเนินงานและเชื่อมโยงโครงการ', color: 'blue' },
        ProjectEvaluator: { title: 'ผู้ประเมินโครงการ', description: 'ประเมินผลโครงการ, ให้ข้อเสนอแนะ, และตรวจสอบหลักฐาน', color: 'teal' },
        PlanEvaluator: { title: 'คณะติดตามและประเมินแผนฯ', description: 'ประเมินผลระดับแผนงานและให้ข้อเสนอแนะ', color: 'orange' },
        Funder: { title: 'เจ้าหน้าที่หน่วยงานผู้ให้ทุน', description: 'กำหนดเวลาและตรวจสอบข้อมูลในภาพรวม', color: 'indigo' }
    }

    // *** จุดที่แก้ไข 1: เพิ่ม property 'dependencies' สำหรับ CKEditor ***
    menuStructure = [
        { title: 'บริหารจัดการข้อมูล', items: [
            { id: 'config-user-management', icon: 'fa-users-cog', text: 'จัดการผู้ใช้', roles: ['Admin', 'FundOfficer'] },
            { 
                id: 'config-email-template', 
                icon: 'fa-envelope-open-text', 
                text: 'จัดการเทมเพลตอีเมล', 
                roles: ['Admin'],
                dependencies: ['ckeditor'] // <-- ระบุว่าโมดูลนี้ต้องใช้ ckeditor
            },
            { id: 'config-metrics', icon: 'fa-ruler-combined', text: 'จัดการเกณฑ์การประเมิน', roles: ['Admin'] },
            { id: 'config-output-types', icon: 'fa-box-archive', text: 'จัดการประเภทผลผลิต', roles: ['Admin'] }
        ]},
        // ... (ส่วนที่เหลือของ menuStructure เหมือนเดิม)
    ];

    moduleMapper = {
        'config-user-management': ConfigUserManagement,
        'config-email-template': ConfigEmailTemplate,
        'config-metrics': ConfigMetrics,
        'config-output-types': ConfigOutputTypes,
        // ... (ส่วนที่เหลือของ moduleMapper เหมือนเดิม)
    };

    constructor(param){
        var thisObj= this;
        thisObj.suffix= Date.now();
        thisObj.container= param.container;
        thisObj.render();
    }

    render(){
        var thisObj= this;

        // โหลด Global CSS เข้า <head> ทันที เพื่อให้พร้อมใช้งานเสมอ
        $.get('Module/css/?get=App/App.css', function(cssData){
            // เช็คก่อนว่ายังไม่มี style tag นี้อยู่ เพื่อป้องกันการโหลดซ้ำ
            if ($('#global-styles').length === 0) {
                $(`<style id="global-styles">${cssData}</style>`).appendTo('head');
            }
        });

        $.get('Module/template/?get=App/App.template.html', function(data){
            thisObj.template= $(`<div id="app-${thisObj.suffix}" page="App">${data}</div>`);
            thisObj.container.append(thisObj.template);

            thisObj.aside= new Aside({
                container: thisObj.container.find(`[container="body"]`),
                menuStructure: thisObj.menuStructure,
                onClick: (id)=>{
                    thisObj.showModule(id); // ส่งแค่ ID
                }
            });
            thisObj.aside.render("Admin");

            thisObj.header= new Header({
                container: thisObj.container.find(`[container="body"]`),
            });
            thisObj.moduleContainer= thisObj.header.container.find(`main`);
        });
    }

    // *** จุดที่แก้ไข 2: เขียนฟังก์ชัน showModule ใหม่ทั้งหมดเพื่อรองรับ Dependencies ***
    showModule(instanceID){
        const thisObj = this;
        const moduleInfo = thisObj.menuStructure.flatMap(g => g.items).find(item => item.id === instanceID);
        const moduleClass = thisObj.moduleMapper[instanceID];

        if (!moduleClass) {
            console.error(`Module class for "${instanceID}" not found in moduleMapper.`);
            return;
        }

        // ซ่อนโมดูลอื่นทั้งหมดก่อน
        thisObj.moduleContainer.children().hide();

        // ถ้าโมดูลเคยถูกสร้างแล้ว, ให้แสดงขึ้นมาแล้วจบการทำงาน
        if (thisObj.instance[instanceID]) {
            thisObj.moduleContainer.find(`[moduleID="${instanceID}"]`).show();
            return;
        }

        // ฟังก์ชันสำหรับสร้าง Instance ของโมดูล
        const createModuleInstance = () => {
            if(thisObj.moduleContainer.find(`[moduleID="${instanceID}"]`).length === 0){
                thisObj.moduleContainer.append($(`<div moduleID="${instanceID}"></div>`));
            }
            const thisModuleContainer = thisObj.moduleContainer.find(`[moduleID="${instanceID}"]`);
            
            thisObj.instance[instanceID] = new moduleClass({
                container: thisModuleContainer
            });
            thisModuleContainer.show();
        };

        // ตรวจสอบและโหลด Dependencies
        const dependencies = moduleInfo.dependencies || [];
        const scriptsToLoad = [];
        
        if (dependencies.includes('ckeditor') && !thisObj.loadedScripts['ckeditor']) {
            scriptsToLoad.push(
                $.getScript("https://cdn.ckeditor.com/ckeditor5/41.4.2/classic/ckeditor.js")
                    .done(() => { thisObj.loadedScripts['ckeditor'] = true; })
            );
        }
        // สามารถเพิ่มเงื่อนไขสำหรับ library อื่นๆ ได้ที่นี่ (เช่น Chart.js, D3.js)

        // เมื่อโหลด script ทั้งหมด (ถ้ามี) เสร็จแล้ว จึงสร้างโมดูล
        $.when.apply($, scriptsToLoad).done(function() {
            createModuleInstance();
        }).fail(function() {
            console.error("Failed to load one or more script dependencies.");
            // อาจจะแสดงข้อความ Error บนหน้าจอ
        });
    }
}