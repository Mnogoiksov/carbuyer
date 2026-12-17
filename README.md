<p align="center">
  <img src="assets/banner.svg" alt="CarBuyer" width="100%">
</p>

# CarBuyer

## Overview

CarBuyer is a vehicle research and purchasing decision-support project. It brings vehicle information, auction listings, market comparisons, repair estimates and purchasing costs into a structured research workflow.

## Capabilities

- Lot research, VIN decoding, vehicle metadata and safety information.
- Comparable listing research and market-price estimates.
- Repair estimation, parts research and photo-assisted damage analysis.
- Auction costs, transportation estimates and scenario-based purchase evaluation.
- Watchlists, snapshots, source provenance and research dashboards.

Market asking prices are not verified transaction prices. Repair and shipping estimates are uncertain; the tools support human judgment rather than guarantee a purchase outcome.

## Architecture

```mermaid
flowchart LR
    A[Research dashboard] --> B[Application API]
    B --> C[(Local database)]
    D[Public vehicle APIs] --> B
    E[Data collectors] --> C
    F[Repair and parts research] --> B
    B --> G[Decision support]
    G --> A
```

## Selected code

[Public vehicle-data API adapter](samples/nhtsa.ts) — original source from the project for NHTSA VIN decoding and model-year recall/complaint retrieval. It includes response normalization and independent failure handling. The sample references application types from the private codebase and is provided for inspection, not standalone deployment.

## Stack

TypeScript · React · Next.js · Python · FastAPI · SQLite · REST APIs · AI-assisted image analysis

## Repository scope

This public showcase intentionally excludes the private auction assistant, its userscript, bidding and valuation rules, auction-specific automation, collectors, stored auction data, database dumps and credentials. No automated bidding or live auction access is included.

## Application screenshots

Captured from the original application running locally against a fresh isolated demonstration database. The listings, mileage, bids and locations are synthetic examples; displayed cost estimates are illustrative. Live auction sources, external requests and browser write operations were disabled. No real VINs, auction credentials, collector configurations, or proprietary strategy code are included in these captures.

### Vehicle research catalog

![Vehicle research catalog](screenshots/01-research-catalog.png)

### Manual vehicle entry — filled demonstration form

![Manual vehicle entry](screenshots/02-manual-lot-form.png)

### Vehicle details and acquisition cost breakdown

![Vehicle details and acquisition cost breakdown](screenshots/03-vehicle-details.png)

### Advanced catalog filters

![Advanced catalog filters](screenshots/04-advanced-catalog.png)

### Calculated bid envelope — parts-only demo

![Calculated bid envelope — parts-only demo](screenshots/05-bid-calculator.png)

### VIN-based parts search and offer comparison

![VIN-based parts search and offer comparison](screenshots/08-parts-search.png)

This capture shows the parts research form only. No VIN lookup, external parts retrieval or live offer comparison was run.

### Photo repair estimate input — providers offline

![Photo repair estimate input — providers offline](screenshots/06-photo-repair-estimate.png)

The bid calculator ran against the isolated local API using illustrative input values and saved its result only to the demonstration database. Labor is excluded. The photo-estimation screenshot shows the input screen only; AI providers were not connected and no image analysis was performed.
