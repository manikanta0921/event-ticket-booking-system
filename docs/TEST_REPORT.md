# Test Report – Part 2 (Backend Foundation and Database)

Date: 2026-12-11

## Environment
- Python 3.13.0
- PostgreSQL 18 (local, port 5432)
- pytest 8.3.4

## Test Database
- `event_ticket_booking_test` (owned by `eventuser`)

## Command
```
cd backend && python -m pytest -v
```

## Results
```
collected 9 items
tests/test_database.py ......... [100%]
9 passed, 3 warnings in 2.21s
```

## Test Cases
1. test_database_connection – DB SELECT 1 succeeds.
2. test_tables_created – users/events/bookings in metadata.
3. test_create_user – user insert + id assignment.
4. test_user_email_unique – duplicate email raises IntegrityError.
5. test_create_event – event insert + id assignment.
6. test_event_code_unique – duplicate code raises IntegrityError.
7. test_booking_relationships – FKs and relationships resolve.
8. test_foreign_key_user – invalid user_id raises IntegrityError.
9. test_health_endpoint – GET /health returns 200, database connected.

## Warnings
- SAWarning "transaction already deassociated from connection" on rollback in 3 tests
  (duplicate-constraint cases). Non-fatal; tests still pass.

## Part 3 – Authentication Test Results

Date: 2026-12-11

Command: `cd backend && python -m pytest -v`

Results: 33 passed, 3 warnings (2.21s + 3.24s total run).
- tests/test_auth.py: 24 passed (registration, login, JWT, auth, authorization).
- tests/test_database.py: 9 passed.

Security verification:
- Argon2id hashing verified; plain-text passwords not stored.
- JWT generation/validation verified; expired/malformed/invalid-signature tokens rejected (401).
- Normal user denied admin dependency (403); admin allowed.
- Role escalation via registration ignored.
- End-to-end register/login verified via curl (201/200, duplicate 400).

## Migration Verification
- `alembic upgrade head` applied initial_schema successfully on dev DB.
- `alembic downgrade base` then `upgrade head` verified on test DB successfully.

## Part 4 – Event Management Test Results

Date: 2026-12-11

Command: `cd backend && python -m pytest -v`

Results: 62 passed, 3 warnings (21.48s).
- tests/test_database.py: 9 passed.
- tests/test_auth.py: 24 passed.
- tests/test_events.py: 29 passed.

Test cases (Part 4):
CREATE (8): admin create; normal user denied; unauthenticated rejected; duplicate code rejected; missing fields; negative price; negative seats; invalid datetime.
LIST (5): upcoming only (past excluded); empty list; event info returned; pagination; (included in suite).
SEARCH (10): by name; venue; category; date range; price range; combined filters; invalid date range; invalid price range; empty results; (case-insensitive).
UPDATE (6): admin update; normal user denied; missing event 404; duplicate code rejected; invalid values; id preserved.
DELETE (4): admin delete; normal user denied; missing event 404; bookings protected (409, booking remains).

Verification:
- Backend starts; PostgreSQL connected.
- All five endpoints verified via curl (create/list/search/update/delete).
- Admin authorization and normal-user restrictions verified.
- Duplicate event codes rejected; invalid input rejected.
- Existing Part 2 and Part 3 tests still pass.

Known issues:
- SAWarning about transaction deassociation on rollback in 3 duplicate-constraint tests (non-fatal).

## Part 5 – Booking Management Test Results

Date: 2026-12-11

Command: `cd backend && python -m pytest -v`

Results: 100 passed, 3 warnings (14.55s).
- tests/test_database.py: 9 passed.
- tests/test_auth.py: 24 passed.
- tests/test_events.py: 29 passed.
- tests/test_bookings.py: 38 passed.

Coverage of Part 5 tests:
- Book: success, 1 ticket, multiple tickets, zero/negative/fractional/missing rejected, insufficient seats, past event, nonexistent event, unauthenticated, record stored, total price, price snapshot preserved, failed booking no seat change.
- Add seats: admin success, normal user denied, unauthenticated, nonexistent 404, zero/negative/fractional rejected, incremental increase.
- My bookings: own bookings, empty, no cross-user, status returned.
- Cancel: owner success, another user denied, unauthenticated, nonexistent 404, past event rejected, already cancelled, seats restored, record not deleted, price unchanged, double cancel no double restore.
- Concurrency: concurrent booking no oversell (passed).

Verification:
- Backend starts; PostgreSQL connected.
- All four booking endpoints verified via curl (book, add-seats, me, cancel).
- Seat accounting verified (book reduces, cancel restores, add increases).
- Price snapshot preserved after event price change.
- Existing Part 2/3/4 tests still pass.

Known issues:
- SAWarning about transaction deassociation on rollback in 3 duplicate-constraint tests (non-fatal).
- Concurrency test uses TestClient/threading; passed in this environment.
