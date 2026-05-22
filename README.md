# anywidgets

A local collection of custom [`anywidget`](https://anywidget.dev/) components.

This repository is structured so new widgets can be added incrementally:

```text
anywidgets/
  __init__.py
  signal_draw.py
  static/
    signal-draw.js
    signal-draw.css
docs/
examples/
```

## Install locally

```bash
cd /home/andyrobreid/dev/anywidgets
uv pip install -e .
```

or use directly from another project:

```bash
uv run --with-editable /home/andyrobreid/dev/anywidgets python -c "from anywidgets import SignalDrawWidget; print(SignalDrawWidget)"
```

## Widgets

- `SignalDrawWidget` — draw and edit a time-series signal; drag blank space to add points, drag existing nodes to move them.

## Launch notebooks

Open marimo over the examples folder, so all notebooks in that folder are available from the marimo file browser:

```bash
just marimo-edit
```

Or pass another folder:

```bash
just marimo-edit notebooks
```

## Basic usage

```python
from anywidgets import SignalDrawWidget

widget = SignalDrawWidget()
widget
```

In marimo:

```python
import marimo as mo
from anywidgets import SignalDrawWidget

signal_draw = mo.ui.anywidget(SignalDrawWidget())
signal_draw
```

The synced value contains:

```python
signal_draw.value
# {
#   "points": [{"t": 0.0, "value": 10.0}, ...],
#   "time_max": 10.0,
#   "value_min": 0.0,
#   "value_max": 100.0,
#   ...
# }
```
