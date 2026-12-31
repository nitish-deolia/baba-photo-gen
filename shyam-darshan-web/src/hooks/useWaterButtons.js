import { useEffect } from 'react';

const controls = 'button, .pill, .nav-links a, .back-link, .chant-editor summary';

export function useWaterButtons() {
  useEffect(() => {
    const timers = new Map();
    let frame = null;
    let pending = null;

    function controlFor(event) {
      const control = event.target instanceof Element ? event.target.closest(controls) : null;
      return control && !control.matches(':disabled, [aria-disabled="true"]') ? control : null;
    }

    function positionHighlight(control, x, y) {
      control.style.setProperty('--water-x', `${x}px`);
      control.style.setProperty('--water-y', `${y}px`);
    }

    function move(event) {
      if (event.pointerType === 'touch') return;
      const control = controlFor(event);
      if (!control) return;
      pending = { control, x: event.clientX, y: event.clientY };
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        if (!pending || !pending.control.isConnected) return;
        const bounds = pending.control.getBoundingClientRect();
        positionHighlight(pending.control, pending.x - bounds.left, pending.y - bounds.top);
        pending = null;
      });
    }

    function ripple(control) {
      clearTimeout(timers.get(control));
      control.classList.remove('water-ripple');
      void control.offsetWidth;
      control.classList.add('water-ripple');
      timers.set(
        control,
        setTimeout(() => {
          control.classList.remove('water-ripple');
          timers.delete(control);
        }, 700)
      );
    }

    function press(event) {
      const control = controlFor(event);
      if (!control || event.button !== 0) return;
      const bounds = control.getBoundingClientRect();
      positionHighlight(control, event.clientX - bounds.left, event.clientY - bounds.top);
      ripple(control);
    }

    function keyboardClick(event) {
      const control = controlFor(event);
      if (!control || event.detail !== 0) return;
      control.style.setProperty('--water-x', '50%');
      control.style.setProperty('--water-y', '50%');
      ripple(control);
    }

    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerdown', press, { passive: true });
    document.addEventListener('click', keyboardClick);
    return () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerdown', press);
      document.removeEventListener('click', keyboardClick);
      if (frame !== null) cancelAnimationFrame(frame);
      timers.forEach((timer, control) => {
        clearTimeout(timer);
        control.classList.remove('water-ripple');
      });
    };
  }, []);
}
