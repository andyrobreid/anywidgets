# SignalDrawWidget

`SignalDrawWidget` is an editable time-series drawing widget.

It was first built for generating synthetic CAN input data: draw a physical signal over time, then encode the sampled values into CAN frames.

## Interaction

- Drag blank plot space to add/sketch points.
- Hover an existing point to highlight it.
- Drag an existing point to move it.
- Use **Undo point** to remove the latest point.
- Use **Clear** to reset the signal.
- Use the duration slider to change the x-axis time window.
- Use `y min` / `y max` to change the physical-value range.

## Usage

```python
from anywidgets import SignalDrawWidget

widget = SignalDrawWidget(
    time_max=10,
    value_min=0,
    value_max=100,
)
widget
```

In marimo:

```python
import marimo as mo
from anywidgets import SignalDrawWidget

signal_draw = mo.ui.anywidget(SignalDrawWidget())
signal_draw
```

## Synced value

When wrapped with `mo.ui.anywidget`, the value is a dictionary containing the synced traitlets:

```python
signal_draw.value["points"]
# [{"t": 0.0, "value": 10.0}, ...]
```

Useful keys:

| Key | Meaning |
|---|---|
| `points` | List of `{t, value}` points. |
| `time_max` | Duration of the x-axis in seconds. |
| `value_min` | Minimum y-axis value. |
| `value_max` | Maximum y-axis value. |
| `width` | SVG viewBox width. |
| `height` | SVG viewBox height. |

## Python helpers

```python
widget.data_as_polars
widget.data_as_pandas
```
