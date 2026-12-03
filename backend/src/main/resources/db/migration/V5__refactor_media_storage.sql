-- 1. Admin profile: profile image and resume
ALTER TABLE admin_profile
    ADD COLUMN profile_image_asset_id BIGINT,
    ADD COLUMN resume_asset_id BIGINT;

ALTER TABLE admin_profile
    ADD CONSTRAINT fk_admin_profile_image_asset
        FOREIGN KEY (profile_image_asset_id) REFERENCES admin_asset(id),
    ADD CONSTRAINT fk_admin_profile_resume_asset
        FOREIGN KEY (resume_asset_id) REFERENCES admin_asset(id);


-- 2. Education logo
ALTER TABLE admin_education
    ADD COLUMN school_logo_asset_id BIGINT;

ALTER TABLE admin_education
    ADD CONSTRAINT fk_admin_education_school_logo_asset
        FOREIGN KEY (school_logo_asset_id) REFERENCES admin_asset(id);

ALTER TABLE admin_education
DROP COLUMN school_logo_url;


-- 3. Experience logo
ALTER TABLE admin_experience
    ADD COLUMN company_logo_asset_id BIGINT;

ALTER TABLE admin_experience
    ADD CONSTRAINT fk_admin_experience_company_logo_asset
        FOREIGN KEY (company_logo_asset_id) REFERENCES admin_asset(id);

ALTER TABLE admin_experience
DROP COLUMN company_logo_url;


-- 4. Platform logo; keep url for platform navigation
ALTER TABLE admin_link
    ADD COLUMN platform_logo_asset_id BIGINT;

ALTER TABLE admin_link
    ADD CONSTRAINT fk_admin_link_platform_logo_asset
        FOREIGN KEY (platform_logo_asset_id) REFERENCES admin_asset(id);

ALTER TABLE admin_link
DROP COLUMN platform;


-- 5. Certification document and organization logo
ALTER TABLE admin_license_and_certification
    ADD COLUMN certificate_asset_id BIGINT,
    ADD COLUMN org_logo_asset_id BIGINT;

ALTER TABLE admin_license_and_certification
    ADD CONSTRAINT fk_admin_license_certificate_asset
        FOREIGN KEY (certificate_asset_id) REFERENCES admin_asset(id),
    ADD CONSTRAINT fk_admin_license_org_logo_asset
        FOREIGN KEY (org_logo_asset_id) REFERENCES admin_asset(id);

ALTER TABLE admin_license_and_certification
DROP COLUMN landc_url,
    DROP COLUMN org_logo_url,
    DROP COLUMN credential_url;


-- 6. Project media: multiple asset IDs
ALTER TABLE admin_project
    ADD COLUMN media_asset_ids JSONB NOT NULL DEFAULT '[]'::jsonb;


-- 7. Activity media: multiple asset IDs
ALTER TABLE admin_activity
    ADD COLUMN media_asset_ids JSONB NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE admin_activity
DROP COLUMN activity_media_url;


-- 8. Remove old resume storage; resume now references admin_asset
DROP TABLE admin_resume;


-- 9. Remove old profile image URL
ALTER TABLE admin_profile
DROP COLUMN profile_image_url;