# Screen Specification

## Related IDs

Requirement IDs: `REQ-BOOKING-001`, `REQ-BOOKING-002`, `REQ-BOOKING-003`
Flow IDs: `FLOW-BOOKING-001`
QA IDs: `QA-BOOKING-001`, `QA-BOOKING-002`, `QA-BOOKING-003`
API/Data IDs: `API-BOOKING-CREATE-001`, `DATA-BOOKING-001`

## Screen ID

`SCREEN-BOOKING-CREATE-001`

## Screen Name

Reservation Create

## Purpose

Collect reservation details and create a pending reservation.

## Fields

- Date
- Time
- Party size
- Name
- Phone
- Notes

## Actions / Buttons

- Submit reservation
- Cancel and return to list

## Validation Rules

- Date and time are required.
- Party size must be between 1 and 12.
- Phone is required for confirmation.

## State Rules

- Loading while checking availability.
- Empty state when no time slots are available.
- Error state when the selected slot becomes unavailable.
- Success state after reservation is created.

## Screen ID

`SCREEN-BOOKING-DETAIL-001`

## Screen Name

Reservation Detail

## Purpose

Show reservation status and admin cancellation controls when allowed.
