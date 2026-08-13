# HireReady

HireReady is a digital-product landing page and checkout application for the **HireReady ATS Resume Kit**. The project presents a conversion-focused sales page, supports Razorpay-backed checkout, verifies payment status server-side, creates private digital fulfillment, and provides a protected order view for the project owner.

> This repository contains application source code only. It intentionally excludes all production credentials, private product files, database access details, signed download URLs, and deployment-specific configuration.

## Landing-page features

The public landing page includes a mobile-first sales experience, authentic previews drawn from the delivered HireReady kit, verified product contents, ATS-focused resume education, one-time ₹199 pricing, buyer-focused FAQ content, and consistent purchase calls to action.

The purchase flow preserves the customer-details form at the top of checkout on mobile, begins a Razorpay payment session, and confirms completion only after the server verifies payment state.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4 |
| Application server | Node.js, Express 4, tRPC 11 |
| Database | Drizzle ORM with MySQL/TiDB-compatible storage |
| Payments | Razorpay server-side order and signature verification |
| File delivery | Private object storage with time-limited signed download URLs |
| Testing | Vitest |

## Local development

### Prerequisites

Use Node.js 22+ and pnpm 10+.

### Install and run

```bash
pnpm install
pnpm dev
```

The local server starts the React application and API on the port selected by the runtime.

### Quality checks

```bash
pnpm test
pnpm check
pnpm build
```

## Configuration

Use [`config/environment.example`](config/environment.example) as a blank reference. Copy the keys into your deployment platform’s secret manager or a local, untracked environment file. Never commit real values.

| Variable | Required for | Visibility |
| --- | --- | --- |
| `RAZORPAY_KEY_ID` | Razorpay checkout order creation | Server only |
| `RAZORPAY_KEY_SECRET` | Razorpay API authentication | Server only |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook verification | Server only |
| `HIREREADY_PRODUCT_STORAGE_KEY` | Private product-object lookup | Server only |
| `VITE_META_PIXEL_ID` | Browser Meta Pixel initialization | Browser-safe configuration |
| `DATABASE_URL` | Database connection | Server only |
| `JWT_SECRET` | Session signing | Server only |

Additional Manus/OAuth/runtime settings may be required by the fullstack template when deploying outside Manus. Keep all service credentials in the target host’s secret manager.

## Production and deployment notes

The production webhook endpoint is mounted at:

```text
/api/razorpay/webhook
```

Configure Razorpay to send `payment.captured` and `payment.failed` events to the deployed HTTPS address. The handler validates the Razorpay signature, records events idempotently, marks captured payments as paid, and creates delivery only for verified successful payment states.

The product ZIP must remain private. The application stores only an object key and returns a short-lived signed download URL after a verified paid fulfillment. Do not use a public file URL or commit the product package into this repository.

> Before deploying, set real secret values in the hosting provider’s secret manager, run database migrations through an approved schema workflow, and test the webhook using a controlled event. Do not place real values in repository files.

## Repository safety policy

The following are intentionally excluded from version control:

- Secret environment files and service credentials.
- Razorpay keys, webhook secrets, database connection strings, API tokens, and session secrets.
- Private storage keys, signed download URLs, and the HireReady ATS Resume Kit ZIP.
- Build output, dependency folders, logs, caches, local databases, and editor/runtime artifacts.

## License

MIT. The application source is provided under the repository license. Product content, brand assets, and commercial distribution rights remain subject to their applicable business terms.
