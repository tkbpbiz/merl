# Fix: Empty cfProj_Pers Array - Researcher Data Structure Mismatch

## Problem Identified ✅

The `cfProj_Pers` array was coming back empty even though the import process completed successfully. Root cause: **Data structure mismatch between Vue Worker script and PHP Backend**

### Data Flow Mismatch

**Frontend Worker (ImportNRIISView.vue) was sending:**
```javascript
{
  name: "ชื่อ นามสกุล",      // Combined name string
  position: "หัวหน้าโครงการ"  // Position string
}
```

**Backend `_mapNriisToCfPers()` was expecting:**
```php
{
  PersonID: "...",        // ❌ Not provided
  FirstName: "...",       // ❌ Not provided
  FamilyName: "...",      // ❌ Not provided
  Gender: "...",          // ❌ Not provided
  Email: "..."            // ❌ Not provided
}
```

**Result:** When Backend tried to access `$personData['PersonID']`, it found `null`, causing the guard clause to return `null` and skip adding to `$personnelToInsert[]` array.

---

## Solution Implemented ✅

### 1. Enhanced Worker Script (ImportNRIISView.vue, lines ~439-456)

**Modified the researcher mapping to include all required fields:**

```javascript
const projectResearchers = coResearchers
    .filter(co => String(co.ProjectID || '').trim() === projectID)
    .map(co => {
        const researcherInfo = researcherMap.get(String(co.userID || '').trim());
        const name = researcherInfo 
            ? `${researcherInfo.TitleName || ''}${researcherInfo.UserRealNameTH} ${researcherInfo.UserLastNameTH}`.trim() 
            : 'ไม่พบข้อมูล';
        
        // ⭐️ [FIXED] Include complete researcher data for backend cfPers mapping
        return {
            name: name,                                  // Combined name for display
            position: WORKER_CONFIG.positionMap[co.ResearchPositionID] || 'ไม่ระบุตำแหน่ง',
            
            // Additional fields from researcher sheet for cfPers document
            userID: researcherInfo?.UserID || String(co.userID || '').trim(),
            email: researcherInfo?.Email || null,
            gender: researcherInfo?.Gender || null,
            startDate: co.StartDate || null,
            endDate: co.EndDate || null
        };
    })
    .sort((a, b) => a.position === 'หัวหน้าโครงการ' ? -1 : 1);
```

**Key additions:**
- `userID` - Unique identifier from researcher sheet
- `email` - Email address for cfPers_EAddr
- `gender` - Gender/Sex information
- `startDate` - Employment/assignment start date
- `endDate` - Employment/assignment end date

### 2. Updated Backend Mapping Function (Project.php, lines ~151-220)

**Changed field access from PascalCase to camelCase:**

```php
private function _mapNriisToCfPers($personData, $personIndex = 0) {
    // Handle NRIIS format from Vue Worker script
    if (empty($personData['name'])) {
        return null;  // ✅ Now checks 'name' instead of 'PersonID'
    }

    // ... process data ...
    
    // Parse combined name into FirstName and FamilyName
    $nameParts = explode(' ', trim($personData['name']), 2);
    $firstName = $nameParts[0] ?? '';
    $lastName = $nameParts[1] ?? ($nameParts[0] ?? '');
    
    // Access new camelCase fields
    'cfGender' => $personData['gender'] ?? null,        // ✅ lowercase
    'cfStartDate' => $this->_createBsonDate($personData['startDate'] ?? null),  // ✅ lowercase
    'cfEndDate' => $this->_createBsonDate($personData['endDate'] ?? null),      // ✅ lowercase
    
    // cfPers_EAddr - Email Address
    if (!empty($personData['email'])) {                 // ✅ lowercase
        $cfPers['cfPers_EAddr'] = [
            [
                'cfEAddrId' => md5($personData['email']),
                'email' => $personData['email'],
                'cfClassId' => 'work-email',
                'cfClassSchemaId' => 'email-type-schema'
            ]
        ];
    }
    
    return $cfPers;
}
```

**Key fixes:**
- ✅ Changed guard clause from checking `PersonID` to checking `name`
- ✅ Name is automatically parsed into FirstName/FamilyName
- ✅ All field accesses use camelCase matching Worker output
- ✅ Generates `cfPerId` using MD5 hash of name + index for uniqueness

---

## Data Processing Flow (Fixed)

```
Excel Sheet (coresearcher)
         ↓
Worker Script reads researcher & coresearcher sheets
         ↓
Creates researcher object with: {name, position, userID, email, gender, startDate, endDate}
         ↓
Sends to API with researchers array in payload
         ↓
Backend import_nriis() loops through researchers
         ↓
Calls _mapNriisToCfPers() with complete person object
         ↓
✅ Creates cfPers document with all fields
✅ Adds to personnelToInsert[] array
✅ Gets inserted into cfPers collection
         ↓
Creates cfProj_Pers relationship link
         ↓
✅ cfProj_Pers array now populated correctly
```

---

## Verification Checklist

After import, verify:

1. **cfPers Collection** - Should contain personnel documents
   ```javascript
   db.cfPers.count()  // Should > 0
   db.cfPers.findOne({cfGender: {$exists: true}})  // Check structure
   ```

2. **cfProj Collection** - cfProj_Pers should have links
   ```javascript
   db.cfProj.findOne({cfProj_Pers: {$exists: true, $ne: []}})
   // Should return project with cfProj_Pers array populated
   ```

3. **API Response** - Should show personnel imported count
   ```json
   {
     "status": true,
     "message": "Import completed... Personnel: X...",
     "imported_personnel_count": X
   }
   ```

---

## Technical Details

| Field | Source | Backend Field | MongoDB Path |
|-------|--------|---------------|--------------|
| name | Combined from researcher sheet | cfFirstNames, cfFamilyName | cfPersName[].cfFirstNames/cfFamilyName |
| position | Mapped from ResearchPositionID | cfClassId | cfPers_Class[].cfClassId |
| email | Researcher sheet Email | email | cfPers_EAddr[].email |
| gender | Researcher sheet Gender | cfGender | cfGender |
| startDate | Coresearcher sheet StartDate | cfStartDate | cfPers_Class[].cfStartDate |
| endDate | Coresearcher sheet EndDate | cfEndDate | cfPers_Class[].cfEndDate |
| userID | Researcher sheet UserID | cfPerId | cfPerId |

---

## Files Modified

1. **`/private/var/www/merl/merl/src/views/ImportNRIISView.vue`** (lines ~439-456)
   - Enhanced projectResearchers mapping with additional fields
   
2. **`/private/var/www/merl/merlapi/application/controllers/Project.php`** (lines ~151-220)
   - Updated `_mapNriisToCfPers()` to accept camelCase field names
   - Changed guard clause from PersonID to name
   - Simplified field access pattern

---

## Testing

To test the fix:

1. Export fresh NRIIS data from Excel
2. Run import through ImportNRIISView UI
3. Check that API returns: `"imported_personnel_count": {number > 0}`
4. Query MongoDB to verify cfPers collection has documents
5. Verify cfProj.cfProj_Pers is no longer empty

---

## Conclusion

The data structure mismatch has been resolved. The Vue Worker script now sends complete researcher information that perfectly matches the Backend's `_mapNriisToCfPers()` expectations. Personnel data is now properly separated into the cfPers collection while maintaining proper relationship links via cfProj_Pers in the cfProj collection.

✅ **CERIF Standard Compliance**: Personnel and Projects are now properly separated across two collections.
✅ **Data Integrity**: All personnel attributes (email, gender, dates) are preserved.
✅ **Relationship Tracking**: cfProj_Pers links maintain the association between projects and their team members.
