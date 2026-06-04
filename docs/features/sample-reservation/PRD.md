# PRD

## Requirement IDs

- `REQ-BOOKING-001`: A user can create a reservation.
- `REQ-BOOKING-002`: A user can view reservation status.
- `REQ-BOOKING-003`: An admin can cancel a reservation.

## Goal

Allow users to create and manage reservations while allowing admins to review and cancel reservations when policy requires it.

## Target Users / Actors

- Guest user
- Registered user
- Admin

## Functional Requirements

- `REQ-BOOKING-001`: Registered users can create a reservation by selecting date, time, party size, and contact information.
- `REQ-BOOKING-002`: Users can view reservation status as pending, confirmed, cancelled, completed, or no-show.
- `REQ-BOOKING-003`: Admins can cancel reservations and provide a cancellation reason.

## States And Edge Cases

- Selected time is already full.
- User attempts to modify after cutoff time.
- Admin cancels while user is viewing the reservation.

## Non-Goals

- Payment collection.
- Waitlist automation.
- External calendar sync.

## Acceptance Criteria

- Reservation creation blocks unavailable time slots.
- Status changes are visible on the reservation detail screen.
- Admin cancellation records a reason and updates user-visible status.

## Change Log

| Date | Change | Reason |
|---|---|---|
| sample | Initial baseline | Example |
