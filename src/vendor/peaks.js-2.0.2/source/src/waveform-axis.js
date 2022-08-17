/**
 * @file
 *
 * Defines the {@link WaveformAxis} class.
 *
 * @module waveform-axis
 */

import { formatTime, roundUpToNearest } from './utils';
import Konva from 'konva/lib/Core';

/**
 * Creates the waveform axis shapes and adds them to the given view layer.
 *
 * @class
 * @alias WaveformAxis
 *
 * @param {WaveformOverview|WaveformZoomView} view
 * @param {Object} options
 * @param {String} options.axisGridlineColor
 * @param {String} options.axisLabelColor
 * @param {Boolean} options.showAxisLabels
 * @param {Function} options.formatAxisTime
 * @param {String} options.fontFamily
 * @param {Number} options.fontSize
 * @param {String} options.fontStyle
 */

function WaveformAxis(view, options) {
  var self = this;

  self._axisGridlineColor = options.axisGridlineColor;
  self._axisLabelColor    = options.axisLabelColor;
  self._showAxisLabels    = options.showAxisLabels;

  if (options.formatAxisTime) {
    self._formatAxisTime = options.formatAxisTime;
  }
  else {
    self._formatAxisTime = function(time) {
      // precision = 0, drops the fractional seconds
      return formatTime(time, 0);
    };
  }

  self._axisLabelFont = WaveformAxis._buildFontString(
    options.fontFamily,
    options.fontSize,
    options.fontStyle
  );

  self._axisShape = new Konva.Shape({
    sceneFunc: function(context) {
      self._drawAxis(context, view);
    }
  });
}

WaveformAxis._buildFontString = function(fontFamily, fontSize, fontStyle) {
  if (!fontSize) {
    fontSize = 11;
  }

  if (!fontFamily) {
    fontFamily = 'sans-serif';
  }

  if (!fontStyle) {
    fontStyle = 'normal';
  }

  return fontStyle + ' ' + fontSize + 'px ' + fontFamily;
};

WaveformAxis.prototype.addToLayer = function(layer) {
  layer.add(this._axisShape);
};

WaveformAxis.prototype.showAxisLabels = function(show) {
  this._showAxisLabels = show;
};

/**
 * Returns number of seconds for each x-axis marker, appropriate for the
 * current zoom level, ensuring that markers are not too close together
 * and that markers are placed at intuitive time intervals (i.e., every 1,
 * 2, 5, 10, 20, 30 seconds, then every 1, 2, 5, 10, 20, 30 minutes, then
 * every 1, 2, 5, 10, 20, 30 hours).
 *
 * @param {WaveformOverview|WaveformZoomView} view
 * @returns {Number}
 */

WaveformAxis.prototype._getAxisLabelScale = function(view) {
  var baseSecs   = 1; // seconds
  var steps      = [1, 2, 5, 10, 20, 30];
  var minSpacing = 60;
  var index      = 0;

  var secs;

  for (;;) {
    secs = baseSecs * steps[index];
    var pixels = view.timeToPixels(secs);

    if (pixels < minSpacing) {
      if (++index === steps.length) {
        baseSecs *= 60; // seconds -> minutes -> hours
        index = 0;
      }
    }
    else {
      break;
    }
  }

  return secs;
};

/**
 * Draws the time axis and labels onto a view.
 *
 * @param {Konva.Context} context The context to draw on.
 * @param {WaveformOverview|WaveformZoomView} view
 */

WaveformAxis.prototype._drawAxis = function(context, view) {
  var currentFrameStartTime = view.getStartTime();

  // Draw axis markers
  var markerHeight = 10;

  // Time interval between axis markers (seconds)
  var axisLabelIntervalSecs = this._getAxisLabelScale(view);

  // Time of first axis marker (seconds)
  var firstAxisLabelSecs = roundUpToNearest(currentFrameStartTime, axisLabelIntervalSecs);

  // Distance between waveform start time and first axis marker (seconds)
  var axisLabelOffsetSecs = firstAxisLabelSecs - currentFrameStartTime;

  // Distance between waveform start time and first axis marker (pixels)
  var axisLabelOffsetPixels = view.timeToPixels(axisLabelOffsetSecs);

  context.setAttr('strokeStyle', this._axisGridlineColor);
  context.setAttr('lineWidth', 1);

  // Set text style
  context.setAttr('font', this._axisLabelFont);
  context.setAttr('fillStyle', this._axisLabelColor);
  context.setAttr('textAlign', 'left');
  context.setAttr('textBaseline', 'bottom');

  var secs = firstAxisLabelSecs;
  var x;

  let width  = view.getWidth();
  let height = view.getHeight();
  let textMetrics = context.measureText('00:00');
  let fontHeight = textMetrics.actualBoundingBoxAscent +
      (textMetrics.actualBoundingBoxDescent * -1);

  context.fillText('0:00', 0, fontHeight);
  context.beginPath();
  context.moveTo(0, fontHeight + 3);
  context.lineTo(0, fontHeight + 8);
  context.stroke();

  for (;;) {
    // Position of axis marker (pixels)
    x = axisLabelOffsetPixels + view.timeToPixels(secs - firstAxisLabelSecs);
    if (x >= width) {
      break;
    }

    if (this._showAxisLabels) {
      let label      = this._formatAxisTime(secs);
      let labelWidth = context.measureText(label).width;
      let labelX     = x - labelWidth / 2;
      let labelY     = fontHeight;

      if (labelX >= 0) {
        context.fillText(label, labelX, labelY);
      }

      context.beginPath();
      context.moveTo(labelX + (labelWidth / 2), fontHeight + 3);
      context.lineTo(labelX + (labelWidth / 2), fontHeight + 8);
      context.stroke();
    }

    secs += axisLabelIntervalSecs;
  }

  context.beginPath();
  context.moveTo(0, fontHeight + 3);
  context.lineTo(width, fontHeight + 3);
  context.stroke();
};

export default WaveformAxis;
