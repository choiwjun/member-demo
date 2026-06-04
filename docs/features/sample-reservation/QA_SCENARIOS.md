# QA Scenarios

## QA IDs

- `QA-BOOKING-001`: Create reservation successfully.
- `QA-BOOKING-002`: Block unavailable slot.
- `QA-BOOKING-003`: Admin cancels reservation.

## Normal Scenarios

| QA ID | Scenario | Related IDs | Expected Result |
|---|---|---|---|
| QA-BOOKING-001 | User submits valid reservation details | REQ-BOOKING-001 / SCREEN-BOOKING-CREATE-001 / API-BOOKING-CREATE-001 | Reservation is created as pending |

## Edge Cases

| QA ID | Scenario | Related IDs | Expected Result |
|---|---|---|---|
| QA-BOOKING-002 | User selects a slot that became unavailable | REQ-BOOKING-001 / STATE-BOOKING-CONFLICT-001 | User sees unavailable-slot error |

## Permission Cases

| QA ID | Scenario | Related IDs | Expected Result |
|---|---|---|---|
| QA-BOOKING-003 | Admin cancels reservation with reason | REQ-BOOKING-003 / SCREEN-BOOKING-DETAIL-001 | Status changes to cancelled and reason is recorded |
