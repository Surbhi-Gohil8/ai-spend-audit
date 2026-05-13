# Metrics

## North star

**Qualified audits completed per week** where “qualified” means: ≥2 line items **or** ≥$500 modeled monthly spend—filters toy submissions.

## Activation funnel

| Step | Event | Notes |
| --- | --- | --- |
| Land | `page_view` (optional wiring) | `/` bounce vs scroll depth (future). |
| Start | `audit_started` | Could fire on `/audit` mount. |
| Complete | `audit_completed` | Stored in `AnalyticsEvent` today. |
| Share | `share_created` | Virality proxy. |
| Lead | `lead_submitted` | Post-value conversion. |

## Guardrail metrics

- **Template summary rate** — high rate means Groq instability or missing keys.  
- **Honeypot trips** — spam attempts.  
- **Rate-limit hits** — abuse signal.

## Revenue proxies (later)

- Meetings booked from audit leads.  
- Credits attach rate among audited accounts.

## Dashboards

Until BI is wired, query Mongo:

```js
db.analyticsevents.aggregate([
  { $match: { type: "audit_completed" } },
  { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, c: { $sum: 1 } } },
  { $sort: { _id: -1 } },
])
```
