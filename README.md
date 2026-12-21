# Reorder Planner: browser demo for a food wholesaler

A purchasing dashboard for a food wholesaler. It works out what needs to be reordered and by when, groups it into one order per supplier, and takes each order through approval, supplier email and delivery.

It runs entirely in the browser, with no framework, build step or dependencies to install.

> This is a demo version. The company, suppliers, prices and stock figures are fictitious, and it never sends email or connects to an accounts system.

![Dashboard overview](docs/dashboard.png)

## The problem it solves

Imported stock can take weeks to arrive, so by the time a shelf looks low it is often too late to reorder. The dashboard compares how long current stock will last with how long a replacement takes to arrive, and flags each product while there is still time to act.

## Features

- **Reorder radar:** ranks products by urgency, with a run-out date, an order-by date and a suggested quantity.
- **Orders by supplier:** collects everything due from one supplier into a single order. Lines can be removed, changed or added.
- **Approval flow:** approving an order gives it a PO number, a printable PO sheet and a drafted supplier email.
- **Supplier emails:** shows how proformas, price changes and shipping notices could be reviewed before records are updated (example messages).
- **Stock alerts:** low stock, overstock, stock held at outside cold stores, and missing or damaged items.
- **CSV import:** reads product, stock activity and supplier exports from Sage 50.
- **Responsive layout and dark mode:** tables become cards on a phone.

![Purchase order preview](docs/purchase-order.png)

## How the reorder logic works

| Step | Rule |
| --- | --- |
| Weekly demand | 60% of the average for the last 4 weeks + 40% of the average for the 4 weeks before |
| Available stock | In stock − allocated + on order |
| Days of cover | Available stock ÷ daily demand |
| Order-by date | Run-out date − lead time − safety days |
| Suggested quantity | Demand over lead time, safety days and the order period, less available stock, rounded up to the case multiple |

A product shows **Order now** when its order-by date has arrived, and **Order soon** when it is within 14 days. Lead times, safety days, order cover and maximum cover can all be edited on the page. The calculation is in `calc()` in [`js/app.js`](js/app.js).

## Run it

Download the repository and open `index.html` in a browser.

## Try this

1. In the reorder radar, click **Supplier order** next to a product.
2. Change a quantity, then click **Preview** to see the purchase order.
3. Click **Create order**, then **Approve** it in the stock report to see the drafted email.
4. Click **Reset sample data** to start again.

## Built with

HTML, CSS and plain JavaScript. Changes are kept in the browser's `localStorage`.

```
index.html        page structure
css/styles.css    layout, themes and print styles
js/app.js         sample data, reorder logic, rendering and CSV import
docs/             screenshots
```
