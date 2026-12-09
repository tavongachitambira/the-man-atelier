# Entity-Relationship Diagrams

> **Purpose:** Visual model of the R1 core and the R2 commerce additions. Column detail is in [database-schema.md](database-schema.md).
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Data model](data-model.md)

## 1. R1 core

```mermaid
erDiagram
  STAFF ||--o{ AVAILABILITY_RULE : has
  STAFF ||--o{ AVAILABILITY_EXCEPTION : has
  STAFF ||--o{ SCHEDULE_ENTRY : occupies
  SERVICE_CATEGORY ||--o{ SERVICE : groups
  CUSTOMER ||--o{ APPOINTMENT : requests
  CUSTOMER ||--o{ CONSENT_RECORD : gives
  CUSTOMER ||--o{ CUSTOMER_NOTE : has
  APPOINTMENT ||--|{ APPOINTMENT_SERVICE : includes
  SERVICE ||--o{ APPOINTMENT_SERVICE : snapshotted_in
  APPOINTMENT ||--o{ APPOINTMENT_PREFERENCE : prefers
  APPOINTMENT ||--o{ COUNTER_OFFER : receives
  APPOINTMENT ||--o| SCHEDULE_ENTRY : reserves
  APPOINTMENT ||--o{ MANAGE_TOKEN : accessed_by
  APPOINTMENT ||--o| APPOINTMENT : reschedule_of
  APPOINTMENT ||--o{ MEDIA_ASSET : reference_photos
  PORTFOLIO_ITEM ||--|{ PORTFOLIO_ITEM_MEDIA : shows
  MEDIA_ASSET ||--o{ PORTFOLIO_ITEM_MEDIA : used_in
  PORTFOLIO_ITEM }o--o| CONSENT_RECORD : released_by
  PORTFOLIO_ITEM }o--o| SERVICE : relates_to
  POLICY_DOCUMENT ||--o{ CONSENT_RECORD : version_of
  OUTBOX_EVENT ||--o{ NOTIFICATION : produces
  USER ||--o{ AUDIT_LOG : acts
```

## 2. R2 commerce

```mermaid
erDiagram
  PRODUCT ||--|{ PRODUCT_VARIANT : has
  PRODUCT_VARIANT ||--o{ STOCK_BATCH : stocked_as
  PRODUCT_VARIANT ||--o{ STOCK_RESERVATION : reserved_in
  CUSTOMER ||--o{ ORDER_HEADER : places
  ORDER_HEADER ||--|{ ORDER_ITEM : contains
  ORDER_HEADER ||--o{ PAYMENT : paid_by
  PAYMENT ||--o{ REFUND : refunded_by
  ORDER_HEADER ||--o| SHIPMENT : fulfilled_by
  ORDER_HEADER ||--o{ RETURN_REQUEST : may_have
  ORDER_HEADER ||--o{ STOCK_RESERVATION : holds
  APPOINTMENT ||--o{ ORDER_ITEM : pickup_with
  CUSTOMER ||--o{ ADDRESS : saves
```
*(`ORDER_HEADER` stands for the `order` table, renamed here only because `ORDER` is an SQL keyword; the real name is chosen at implementation, e.g. `customer_order`.)*
