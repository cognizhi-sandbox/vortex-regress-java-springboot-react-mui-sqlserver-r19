-- What Hibernate cannot make, run after it creates the tables. {schema} is this process's own
-- schema; a line holding GO ends a statement.
CREATE VIEW {schema}.app_user_name AS SELECT id, name FROM {schema}.app_user
GO
CREATE PROCEDURE {schema}.rename_user @id bigint, @name nvarchar(200) AS
BEGIN
  SET NOCOUNT ON;
  IF NOT EXISTS (SELECT 1 FROM {schema}.app_user WHERE id = @id)
    THROW 50001, N'No user has that id.', 1;
  UPDATE {schema}.app_user SET name = @name WHERE id = @id;
END
GO
CREATE TRIGGER {schema}.app_user_email_lower ON {schema}.app_user AFTER INSERT, UPDATE AS
BEGIN
  SET NOCOUNT ON;
  UPDATE u SET email = LOWER(u.email)
    FROM {schema}.app_user u JOIN inserted i ON i.id = u.id
    WHERE u.email COLLATE Latin1_General_CS_AS <> LOWER(u.email);
END
GO
CREATE TRIGGER {schema}.time_entry_note_tidy ON {schema}.time_entry AFTER INSERT, UPDATE AS
BEGIN
  SET NOCOUNT ON;
  -- Trim the note and collapse each run of spaces to one, whatever way the row was written.
  UPDATE t SET note = NULLIF(
      LTRIM(RTRIM(REPLACE(REPLACE(REPLACE(t.note, '  ', ' ' + CHAR(7)), CHAR(7) + ' ', ''), CHAR(7), ''))), '')
    FROM {schema}.time_entry t JOIN inserted i ON i.id = t.id
    WHERE t.note IS NOT NULL;
END
GO
CREATE VIEW {schema}.daily_totals AS
  SELECT user_id, entry_date, SUM(hours) AS total_hours
  FROM {schema}.time_entry GROUP BY user_id, entry_date
GO
CREATE VIEW {schema}.daily_totals_all AS
  SELECT entry_date, SUM(hours) AS total_hours
  FROM {schema}.time_entry GROUP BY entry_date
GO
CREATE PROCEDURE {schema}.lock_week @week_start date, @locked_by nvarchar(256) AS
BEGIN
  SET NOCOUNT ON;
  -- 1900-01-01 was a Monday, so a Monday is a whole number of weeks after it.
  IF DATEDIFF(day, '1900-01-01', @week_start) % 7 <> 0
    THROW 50010, N'The week must start on a Monday.', 1;
  IF EXISTS (SELECT 1 FROM {schema}.locked_week WHERE week_start = @week_start)
    THROW 50011, N'That week is already locked.', 1;
  INSERT INTO {schema}.locked_week (week_start, locked_by, locked_at)
    VALUES (@week_start, @locked_by, SYSDATETIMEOFFSET());
END
GO
CREATE TRIGGER {schema}.time_entry_locked_week ON {schema}.time_entry AFTER INSERT, UPDATE AS
BEGIN
  SET NOCOUNT ON;
  -- The backstop of the locked-week rule: no insert, and no update that touches a date in a
  -- locked week (the new date or the old one), whoever makes it.
  IF EXISTS (
       SELECT 1 FROM inserted i JOIN {schema}.locked_week w
         ON w.week_start = DATEADD(day, -(DATEDIFF(day, '1900-01-01', i.entry_date) % 7), i.entry_date))
     OR EXISTS (
       SELECT 1 FROM deleted d JOIN {schema}.locked_week w
         ON w.week_start = DATEADD(day, -(DATEDIFF(day, '1900-01-01', d.entry_date) % 7), d.entry_date))
  BEGIN
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW 50020, N'That week is locked: entries dated in it cannot be added or changed.', 1;
  END
END
GO
CREATE TRIGGER {schema}.time_entry_audit ON {schema}.time_entry AFTER INSERT, UPDATE, DELETE AS
BEGIN
  SET NOCOUNT ON;
  -- The tidy trigger's own update of the note is not a change by a person.
  IF TRIGGER_NESTLEVEL() > 1 RETURN;
  IF EXISTS (SELECT 1 FROM inserted) AND EXISTS (SELECT 1 FROM deleted)
    INSERT INTO {schema}.audit_log (entity, entity_id, action, user_id, old_values, new_values, changed_at)
      SELECT 'time_entry', CAST(i.id AS nvarchar(64)), 'UPDATE', i.user_id,
             CONCAT('date=', d.entry_date, ';hours=', d.hours, ';note=', d.note),
             CONCAT('date=', i.entry_date, ';hours=', i.hours, ';note=', i.note), SYSDATETIMEOFFSET()
        FROM inserted i JOIN deleted d ON d.id = i.id;
  ELSE IF EXISTS (SELECT 1 FROM inserted)
    INSERT INTO {schema}.audit_log (entity, entity_id, action, user_id, old_values, new_values, changed_at)
      SELECT 'time_entry', CAST(i.id AS nvarchar(64)), 'INSERT', i.user_id, NULL,
             CONCAT('date=', i.entry_date, ';hours=', i.hours, ';note=', i.note), SYSDATETIMEOFFSET()
        FROM inserted i;
  ELSE
    INSERT INTO {schema}.audit_log (entity, entity_id, action, user_id, old_values, new_values, changed_at)
      SELECT 'time_entry', CAST(d.id AS nvarchar(64)), 'DELETE', d.user_id,
             CONCAT('date=', d.entry_date, ';hours=', d.hours, ';note=', d.note), NULL, SYSDATETIMEOFFSET()
        FROM deleted d;
END
GO
CREATE TRIGGER {schema}.locked_week_audit ON {schema}.locked_week AFTER INSERT, UPDATE, DELETE AS
BEGIN
  SET NOCOUNT ON;
  IF EXISTS (SELECT 1 FROM inserted) AND EXISTS (SELECT 1 FROM deleted)
    INSERT INTO {schema}.audit_log (entity, entity_id, action, user_id, old_values, new_values, changed_at)
      SELECT 'locked_week', CONVERT(nvarchar(64), i.week_start, 23), 'UPDATE', i.locked_by,
             CONCAT('lockedBy=', d.locked_by), CONCAT('lockedBy=', i.locked_by), SYSDATETIMEOFFSET()
        FROM inserted i JOIN deleted d ON d.week_start = i.week_start;
  ELSE IF EXISTS (SELECT 1 FROM inserted)
    INSERT INTO {schema}.audit_log (entity, entity_id, action, user_id, old_values, new_values, changed_at)
      SELECT 'locked_week', CONVERT(nvarchar(64), i.week_start, 23), 'INSERT', i.locked_by, NULL,
             CONCAT('lockedBy=', i.locked_by), SYSDATETIMEOFFSET()
        FROM inserted i;
  ELSE
    INSERT INTO {schema}.audit_log (entity, entity_id, action, user_id, old_values, new_values, changed_at)
      SELECT 'locked_week', CONVERT(nvarchar(64), d.week_start, 23), 'DELETE', d.locked_by,
             CONCAT('lockedBy=', d.locked_by), NULL, SYSDATETIMEOFFSET()
        FROM deleted d;
END
GO
