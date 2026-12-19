-- Existing PostgreSQL owner databases only. Run once before starting the updated service.
BEGIN;

ALTER TABLE printing_services
    ADD COLUMN IF NOT EXISTS available boolean,
    ADD COLUMN IF NOT EXISTS pdf boolean,
    ADD COLUMN IF NOT EXISTS image boolean;

ALTER TABLE print_request_files
    ADD COLUMN IF NOT EXISTS file_id varchar(255),
    ADD COLUMN IF NOT EXISTS public_id varchar(255);

ALTER TABLE print_requests
    ADD COLUMN IF NOT EXISTS service_name varchar(255),
    ADD COLUMN IF NOT EXISTS submission_id varchar(255);

CREATE UNIQUE INDEX IF NOT EXISTS print_requests_submission_id_key ON print_requests (submission_id);

-- Replace the original Hibernate status check atomically. Existing rows must still validate.
ALTER TABLE print_requests
    DROP CONSTRAINT IF EXISTS print_requests_status_check,
    ADD CONSTRAINT print_requests_status_check
        CHECK (status IN ('PENDING', 'ACCEPTED', 'COMPLETED', 'REJECTED'));

COMMIT;
