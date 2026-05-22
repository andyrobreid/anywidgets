# anywidgets

A small collection of custom widgets built with [`anywidget`](https://anywidget.dev/).

## Install locally

```bash
cd /home/andyrobreid/dev/anywidgets
uv pip install -e .
```

## Current widgets

| Widget | Purpose |
|---|---|
| [`SignalDrawWidget`](widgets/signal-draw.md) | Draw and edit a time-series signal for generated test data. |

## Development pattern

Each widget should live in its own Python module and use external static assets:

```text
anywidgets/
  signal_draw.py
  static/
    signal-draw.js
    signal-draw.css
```

Export public widgets from `anywidgets/__init__.py`.
