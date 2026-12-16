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
