import React, { useEffect, useRef } from 'react';
import { useLanguage } from '../../../app/LanguageProvider.jsx';
import {
  CROP_HEIGHT,
  CROP_WIDTH,
  DEFAULT_CROP,
  MAX_ZOOM,
  MIN_ZOOM,
  drawCrop,
  panCrop,
  zoomCrop
} from '../crop.js';

function relativePoint(element, point) {
  const bounds = element.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(1, (point.clientX - bounds.left) / bounds.width)),
    y: Math.max(0, Math.min(1, (point.clientY - bounds.top) / bounds.height))
  };
}

function gesture(points) {
  const [first, second] = points;
  if (!second) return { x: first.clientX, y: first.clientY, distance: 0 };
  return {
    x: (first.clientX + second.clientX) / 2,
    y: (first.clientY + second.clientY) / 2,
    distance: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY)
  };
}

export function PhotoCropEditor({ image, crop, onChange }) {
  const { content } = useLanguage();
  const text = content.studio.crop;
  const canvasRef = useRef(null);
  const viewportRef = useRef(null);
  const pointers = useRef(new Map());
  const current = useRef(crop);
  const frame = useRef(null);
  if (frame.current === null) current.current = crop;

  function flush() {
    if (frame.current === null) return;
    cancelAnimationFrame(frame.current);
    frame.current = null;
    onChange(current.current);
  }

  function commit(next) {
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
    current.current = next;
    onChange(next);
  }

  function previewMove(next) {
    current.current = next;
    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      onChange(current.current);
    });
  }

  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    []
  );

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d');
    ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
    ctx.clearRect(0, 0, CROP_WIDTH, CROP_HEIGHT);
    drawCrop(ctx, image, crop);
  }, [image, crop]);

  useEffect(() => {
    const viewport = viewportRef.current;
    function onWheel(event) {
      event.preventDefault();
      const delta =
        event.deltaY *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1);
      const nextZoom = current.current.zoom * Math.exp(-delta * 0.002);
      commit(zoomCrop(image, current.current, nextZoom, relativePoint(viewport, event)));
    }
    viewport.addEventListener('wheel', onWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', onWheel);
  }, [image, onChange]);

  function pointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { clientX: event.clientX, clientY: event.clientY });
  }

  function pointerMove(event) {
    const active = pointers.current;
    if (!active.has(event.pointerId)) return;
    const before = gesture([...active.values()].slice(0, 2));
    active.set(event.pointerId, { clientX: event.clientX, clientY: event.clientY });
    const after = gesture([...active.values()].slice(0, 2));
    const viewport = event.currentTarget;
    const bounds = viewport.getBoundingClientRect();
    let next = current.current;
    if (before.distance > 0 && after.distance > 0) {
      const anchor = relativePoint(viewport, { clientX: before.x, clientY: before.y });
      next = zoomCrop(image, next, (next.zoom * after.distance) / before.distance, anchor);
    }
    next = panCrop(
      image,
      next,
      (after.x - before.x) / bounds.width,
      (after.y - before.y) / bounds.height
    );
    previewMove(next);
  }

  function pointerEnd(event) {
    pointers.current.delete(event.pointerId);
    flush();
  }

  function keyDown(event) {
    const step = event.shiftKey ? 0.1 : 0.03;
    const moves = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step]
    };
    if (moves[event.key]) {
      event.preventDefault();
      commit(panCrop(image, current.current, ...moves[event.key]));
    } else if (['+', '=', '-', '_'].includes(event.key)) {
      event.preventDefault();
      const factor = ['+', '='].includes(event.key) ? 1.15 : 1 / 1.15;
      commit(zoomCrop(image, current.current, current.current.zoom * factor));
    }
  }

  function changeZoom(zoom) {
    commit(zoomCrop(image, current.current, zoom));
  }

  return (
    <section className="studio-panel crop-editor">
      <h2>{text.title}</h2>
      <p>{text.hint}</p>
      <div
        className="crop-viewport"
        ref={viewportRef}
        tabIndex={0}
        role="group"
        aria-label={text.canvasLabel}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={pointerEnd}
        onPointerCancel={pointerEnd}
        onLostPointerCapture={pointerEnd}
        onKeyDown={keyDown}
      >
        <canvas ref={canvasRef} width="540" height="720" aria-hidden="true" />
      </div>
      <div className="zoom-controls">
        <button
          className="pill compact zoom-button"
          type="button"
          aria-label={text.zoomOut}
          disabled={crop.zoom <= MIN_ZOOM}
          onClick={() => changeZoom(current.current.zoom / 1.2)}
        >
          −
        </button>
        <label className="zoom-slider">
          <span>
            {text.zoom} <output>{Math.round(crop.zoom * 100)}%</output>
          </span>
          <input
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step=".01"
            value={crop.zoom}
            onChange={(event) => changeZoom(Number(event.target.value))}
          />
        </label>
        <button
          className="pill compact zoom-button"
          type="button"
          aria-label={text.zoomIn}
          disabled={crop.zoom >= MAX_ZOOM}
          onClick={() => changeZoom(current.current.zoom * 1.2)}
        >
          +
        </button>
      </div>
      <button className="pill compact" type="button" onClick={() => commit(DEFAULT_CROP)}>
        {text.reset}
      </button>
    </section>
  );
}
