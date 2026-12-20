    create table app_user (
        id bigint not null,
        name nvarchar(200) not null,
        email nvarchar(320) not null,
        primary key (id)
    );

    create table audit_log (
        changed_at datetimeoffset(7) not null,
        id bigint identity not null,
        action nvarchar(16) not null,
        entity nvarchar(64) not null,
        entity_id nvarchar(64) not null,
        user_id nvarchar(256) not null,
        new_values nvarchar(2000),
        old_values nvarchar(2000),
        primary key (id)
    );

    create table locked_week (
        week_start date not null,
        locked_at datetimeoffset(7) not null,
        locked_by nvarchar(256) not null,
        primary key (week_start)
    );

    create table time_entry (
        entry_date date not null,
        hours numeric(4,2) not null,
        created_at datetimeoffset(7) not null,
        id bigint identity not null,
        user_id nvarchar(256) not null,
        note nvarchar(500),
        primary key (id)
    );

    alter table app_user 
       add constraint UK1j9d9a06i600gd43uu3km82jw unique (email);

    create index ix_time_entry_user_date 
       on time_entry (user_id, entry_date, id);
