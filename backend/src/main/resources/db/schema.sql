    create table app_user (
        id bigint not null,
        name nvarchar(200) not null,
        email nvarchar(320) not null,
        primary key (id)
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
