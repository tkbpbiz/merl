#!/bin/bash


# ประกาศ array ของชื่อ Class ทั้งหมด
CLASSES=(
    ConfigUserManagement ConfigEmailTemplate ConfigMetrics ConfigOutputTypes
    ProjNRIISImport ProjOutputManagement ProjEvalSetup ProjProgressImport
    ProjFormManagement ProjEvaluation ProjSummary ProjImprovementLog
    PlanImport PlanEvalSetup PlanDashboard PlanFormManagement PlanEvaluation
    PlanSummary PlanImprovementLog
    KmManagement KmSearch
)

# วนลูปเพื่อสร้าง folder และ file
for CLASS_NAME in "${CLASSES[@]}"; do
    # 1. สร้าง Folder ที่ชื่อเหมือน Class
    mkdir -p "$CLASS_NAME"

    # 2. กำหนดชื่อไฟล์ .js
    FILE_NAME="$CLASS_NAME/$CLASS_NAME.js"

    # 3. สร้างไฟล์และใส่การประกาศ Class ลงไป
    echo "export default class $CLASS_NAME {" > "$FILE_NAME"
    echo "}" >> "$FILE_NAME"

    echo "Created: $FILE_NAME"
done


echo "---"
echo "Operation completed successfully."
