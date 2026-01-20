# TruthLens — MVP

TruthLens is a conservative trust-verification system for online product listings.
It helps users understand whether a product page is safe, questionable, or high risk
based on explainable signals — not black-box predictions.

## What the MVP Does
- Chrome extension with manual analysis trigger
- Generates a Trust Score (0–100)
- Shows verdict: Safe / Caution / High Risk
- Explains *why* a verdict was given
- Detects high-confidence manipulative patterns only

## Architecture

### Frontend
- Chrome extension (desktop)
- Analyzes the currently open product page
- Displays trust score and reasoning

### Backend
- Rule-based trust analysis service
- Maintains seller and price history
- Computes explainable trust scores

The backend is included as a Git submodule to preserve independent development.

## MVP Philosophy
- Conservative by design
- Avoids false positives
- Warns users only when confidence is high

## Status
✅ MVP complete  
🔒 Scope locked