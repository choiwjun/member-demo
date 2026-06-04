# TRD

## Technical IDs

- `API-BOOKING-CREATE-001`
- `API-BOOKING-CANCEL-001`
- `DATA-BOOKING-001`
- `TASK-BOOKING-API-001`

## Source Documents

- `PRD.md`
- `SCREEN_SPEC.md`
- `QA_SCENARIOS.md`

## Data Model

`Booking`

- id
- user_id
- date
- time
- party_size
- status
- contact_name
- contact_phone
- admin_cancel_reason
- created_at
- updated_at

## API / Integration Contracts

### `API-BOOKING-CREATE-001`

`POST /api/bookings`

Request:

- date
- time
- party_size
- contact_name
- contact_phone
- notes

Response:

- booking_id
- status

### `API-BOOKING-CANCEL-001`

`POST /api/bookings/{id}/cancel`

Admin-only endpoint. Requires cancellation reason.

## Verification Strategy

- Unit tests for validation and status transitions.
- Integration tests for create and cancel APIs.
- QA scenarios from `QA_SCENARIOS.md`.
