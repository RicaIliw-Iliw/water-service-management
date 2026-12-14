-- ORIGINAL MySQL Database project. Replace this file with your own full mysqldump export (structure + data).
-- Water Service Management System (revised schema)
-- Changes vs. original: SERVICE_CONCERN.Location + Is_Archived, Priority is NULLable (blank until Admin sets it),
-- ASSIGNMENT allows 'Reassigned' (history), NOTIFICATION is linked to the creating Admin ACCOUNT.
CREATE DATABASE IF NOT EXISTS water_service_management;
USE water_service_management;

CREATE TABLE RESIDENT (
    Resident_ID INT AUTO_INCREMENT PRIMARY KEY,
    Full_Name VARCHAR(100) NOT NULL,
    Address VARCHAR(255) NOT NULL,
    Contact_Number VARCHAR(20),
    Email VARCHAR(100) UNIQUE
) ENGINE=InnoDB;

CREATE TABLE PERSONNEL (
    Personnel_ID INT AUTO_INCREMENT PRIMARY KEY,
    Full_Name VARCHAR(100) NOT NULL,
    Position VARCHAR(50) NOT NULL,
    Contact_Number VARCHAR(20),
    Email VARCHAR(100) UNIQUE
) ENGINE=InnoDB;

CREATE TABLE USER_ACCOUNT (
    Account_ID INT AUTO_INCREMENT PRIMARY KEY,
    Resident_ID INT NULL UNIQUE,
    Personnel_ID INT NULL UNIQUE,
    Role VARCHAR(20) NOT NULL,
    Username VARCHAR(50) NOT NULL UNIQUE,
    Password_Hash VARCHAR(255) NOT NULL,           -- bcrypt hash only, never plain text
    Account_Status VARCHAR(20) NOT NULL DEFAULT 'Active',
    CONSTRAINT fk_account_resident  FOREIGN KEY (Resident_ID)  REFERENCES RESIDENT(Resident_ID)   ON DELETE RESTRICT,
    CONSTRAINT fk_account_personnel FOREIGN KEY (Personnel_ID) REFERENCES PERSONNEL(Personnel_ID) ON DELETE RESTRICT,
    CONSTRAINT chk_account_role   CHECK (Role IN ('Admin','Personnel','Resident')),
    CONSTRAINT chk_account_status CHECK (Account_Status IN ('Active','Inactive')),
    CONSTRAINT chk_account_role_link CHECK (
        (Role='Admin'     AND Resident_ID IS NULL     AND Personnel_ID IS NULL) OR
        (Role='Personnel' AND Resident_ID IS NULL     AND Personnel_ID IS NOT NULL) OR
        (Role='Resident'  AND Resident_ID IS NOT NULL AND Personnel_ID IS NULL))
) ENGINE=InnoDB;

CREATE TABLE SERVICE_CONCERN (
    Concern_ID INT AUTO_INCREMENT PRIMARY KEY,
    Resident_ID INT NOT NULL,
    Concern_Type VARCHAR(50) NOT NULL,
    Description TEXT NOT NULL,
    Location VARCHAR(255) NULL,
    Date_Reported DATETIME NOT NULL,
    Priority VARCHAR(20) NULL,                      -- NULL until the Admin sets it
    Status VARCHAR(30) NOT NULL DEFAULT 'Pending',
    Is_Archived TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_concern_resident FOREIGN KEY (Resident_ID) REFERENCES RESIDENT(Resident_ID) ON DELETE RESTRICT,
    CONSTRAINT chk_concern_priority CHECK (Priority IS NULL OR Priority IN ('Low','Medium','High')),
    CONSTRAINT chk_concern_status   CHECK (Status IN ('Pending','Assigned','In Progress','Resolved'))
) ENGINE=InnoDB;

CREATE TABLE ASSIGNMENT (
    Assignment_ID INT AUTO_INCREMENT PRIMARY KEY,
    Concern_ID INT NOT NULL,
    Personnel_ID INT NOT NULL,
    Assigned_Date DATETIME NOT NULL,
    Assignment_Status VARCHAR(30) NOT NULL,
    CONSTRAINT fk_assignment_concern   FOREIGN KEY (Concern_ID)   REFERENCES SERVICE_CONCERN(Concern_ID) ON DELETE RESTRICT,
    CONSTRAINT fk_assignment_personnel FOREIGN KEY (Personnel_ID) REFERENCES PERSONNEL(Personnel_ID)     ON DELETE RESTRICT,
    CONSTRAINT chk_assignment_status CHECK (Assignment_Status IN ('Assigned','In Progress','Completed','Reassigned'))
) ENGINE=InnoDB;

CREATE TABLE SERVICE_ACTION (
    Action_ID INT AUTO_INCREMENT PRIMARY KEY,
    Concern_ID INT NOT NULL,
    Personnel_ID INT NOT NULL,
    Action_Description TEXT NOT NULL,
    Action_Date DATETIME NOT NULL,
    CONSTRAINT fk_action_concern   FOREIGN KEY (Concern_ID)   REFERENCES SERVICE_CONCERN(Concern_ID) ON DELETE RESTRICT,
    CONSTRAINT fk_action_personnel FOREIGN KEY (Personnel_ID) REFERENCES PERSONNEL(Personnel_ID)     ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE WATER_SCHEDULE (
    Schedule_ID INT AUTO_INCREMENT PRIMARY KEY,
    Personnel_ID INT NOT NULL,
    Area VARCHAR(100) NOT NULL,
    Schedule_Date DATE NOT NULL,
    Start_Time TIME NOT NULL,
    End_Time TIME NOT NULL,
    Schedule_Status VARCHAR(30) NOT NULL,
    CONSTRAINT fk_schedule_personnel FOREIGN KEY (Personnel_ID) REFERENCES PERSONNEL(Personnel_ID) ON DELETE RESTRICT,
    CONSTRAINT chk_schedule_status CHECK (Schedule_Status IN ('Active','Changed','Cancelled')),
    CONSTRAINT chk_schedule_time   CHECK (End_Time > Start_Time)
) ENGINE=InnoDB;

CREATE TABLE NOTIFICATION (
    Notification_ID INT AUTO_INCREMENT PRIMARY KEY,
    Account_ID INT NOT NULL,                        -- the Admin account that created it
    Title VARCHAR(150) NOT NULL,
    Message TEXT NOT NULL,
    Notification_Type VARCHAR(50) NOT NULL,
    Date_Posted DATETIME NOT NULL,
    CONSTRAINT fk_notification_account FOREIGN KEY (Account_ID) REFERENCES USER_ACCOUNT(Account_ID) ON DELETE RESTRICT,
    CONSTRAINT chk_notification_type CHECK (Notification_Type IN ('Schedule','Interruption','Service Update','Announcement'))
) ENGINE=InnoDB;

CREATE INDEX idx_concern_status_priority_date ON SERVICE_CONCERN (Status, Priority, Date_Reported);
CREATE INDEX idx_concern_resident_date ON SERVICE_CONCERN (Resident_ID, Date_Reported);
CREATE INDEX idx_assignment_personnel_status ON ASSIGNMENT (Personnel_ID, Assignment_Status);
CREATE INDEX idx_schedule_date_status ON WATER_SCHEDULE (Schedule_Date, Schedule_Status);
CREATE INDEX idx_notification_type_date ON NOTIFICATION (Notification_Type, Date_Posted);
CREATE INDEX idx_resident_fullname ON RESIDENT (Full_Name);

-- ------------------------------------------------------------------
-- OPTIONAL: run AFTER you insert your seed RESIDENT / PERSONNEL / SERVICE_CONCERN rows.
-- 1) Use each resident's address as the concern location.
-- UPDATE SERVICE_CONCERN c JOIN RESIDENT r ON r.Resident_ID=c.Resident_ID SET c.Location=r.Address WHERE c.Location IS NULL;
-- 2) Give already-started seed concerns an assignment (spread across personnel) and a service action if Resolved.
-- INSERT INTO ASSIGNMENT (Concern_ID,Personnel_ID,Assigned_Date,Assignment_Status)
--   SELECT Concern_ID, ((Concern_ID-1) % (SELECT COUNT(*) FROM PERSONNEL))+1, Date_Reported,
--          CASE Status WHEN 'Resolved' THEN 'Completed' ELSE Status END
--   FROM SERVICE_CONCERN WHERE Status<>'Pending';
-- INSERT INTO SERVICE_ACTION (Concern_ID,Personnel_ID,Action_Description,Action_Date)
--   SELECT c.Concern_ID, a.Personnel_ID, 'Issue resolved on site.', c.Date_Reported
--   FROM SERVICE_CONCERN c JOIN ASSIGNMENT a ON a.Concern_ID=c.Concern_ID WHERE c.Status='Resolved';
-- The default admin (admin / admin123) is created automatically by the backend on first start.
