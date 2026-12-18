const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_TAGS = new Set(['circle', 'line', 'path', 'polyline', 'rect', 'svg']);
const SVG_PROPS = {
  className: 'class',
  strokeLinecap: 'stroke-linecap',
  strokeLinejoin: 'stroke-linejoin',
  strokeWidth: 'stroke-width',
  viewBox: 'viewBox',
};

let rootContainer = null;
let rootVNode = null;
let activeHooks = null;
let activeHookIndex = 0;
let renderQueued = false;

const hookStore = new Map();

function flattenChildren(children) {
  return children
    .flat(Infinity)
    .filter((child) => child !== null && child !== undefined && child !== false && child !== true);
}

export function createElement(type, props = {}, ...children) {
  return {
    type,
    props: {
      ...(props || {}),
      children: flattenChildren(children),
    },
  };
}

function areDepsEqual(left, right) {
  if (!left || !right || left.length !== right.length) {
    return false;
  }

  return left.every((item, index) => Object.is(item, right[index]));
}

function scheduleRender() {
  if (renderQueued || !rootContainer || !rootVNode) {
    return;
  }

  renderQueued = true;
  queueMicrotask(() => {
    renderQueued = false;
    renderRoot();
  });
}

export function useState(initialValue) {
  const hooks = activeHooks;
  const hookIndex = activeHookIndex;

  if (!hooks) {
    throw new Error('useState can only be used inside a component');
  }

  if (!(hookIndex in hooks)) {
    hooks[hookIndex] = typeof initialValue === 'function' ? initialValue() : initialValue;
  }

  function setState(nextValue) {
    const currentValue = hooks[hookIndex];
    const resolvedValue = typeof nextValue === 'function' ? nextValue(currentValue) : nextValue;

    if (Object.is(currentValue, resolvedValue)) {
      return;
    }

    hooks[hookIndex] = resolvedValue;
    scheduleRender();
  }

  activeHookIndex += 1;
  return [hooks[hookIndex], setState];
}

export function useMemo(factory, deps) {
  const hooks = activeHooks;
  const hookIndex = activeHookIndex;

  if (!hooks) {
    throw new Error('useMemo can only be used inside a component');
  }

  const cached = hooks[hookIndex];
  if (cached && areDepsEqual(cached.deps, deps)) {
    activeHookIndex += 1;
    return cached.value;
  }

  const value = factory();
  hooks[hookIndex] = { deps, value };
  activeHookIndex += 1;
  return value;
}

function setProperty(element, name, value, isSvg) {
  if (name === 'children' || value === null || value === undefined) {
    return;
  }

  if (value === false) {
    if (!isSvg && name in element) {
      try {
        element[name] = false;
      } catch {
        element.removeAttribute(name);
      }
    } else {
      element.removeAttribute(isSvg ? SVG_PROPS[name] || name : name);
    }
    return;
  }

  if (name === 'className') {
    element.setAttribute('class', value);
    return;
  }

  if (name === 'style' && typeof value === 'object') {
    Object.assign(element.style, value);
    return;
  }

  if (name.startsWith('on') && typeof value === 'function') {
    const eventName = name.slice(2).toLowerCase();
    const inputType = String(element.type || '').toLowerCase();
    const nativeEvent =
      eventName === 'change' &&
      (element.tagName === 'TEXTAREA' ||
        (element.tagName === 'INPUT' && !['checkbox', 'file', 'radio'].includes(inputType)))
        ? 'input'
        : eventName;
    element.addEventListener(nativeEvent, value);
    return;
  }

  if (!isSvg && name in element) {
    try {
      element[name] = value;
      return;
    } catch {
      element.setAttribute(name, String(value));
      return;
    }
  }

  if (value === true) {
    element.setAttribute(isSvg ? SVG_PROPS[name] || name : name, '');
    return;
  }

  element.setAttribute(isSvg ? SVG_PROPS[name] || name : name, String(value));
}

function syncControlledValue(element, props, isSvg) {
  if (isSvg || !Object.prototype.hasOwnProperty.call(props, 'value') || !('value' in element)) {
    return;
  }

  const nextValue = props.value ?? '';
  if (element.value !== nextValue) {
    element.value = nextValue;
  }
}

function renderNode(vnode, path = '0', parentSvg = false) {
  if (Array.isArray(vnode)) {
    const fragment = document.createDocumentFragment();
    vnode.forEach((child, index) => fragment.appendChild(renderNode(child, `${path}.${index}`, parentSvg)));
    return fragment;
  }

  if (vnode === null || vnode === undefined || vnode === false || vnode === true) {
    return document.createTextNode('');
  }

  if (typeof vnode === 'string' || typeof vnode === 'number') {
    return document.createTextNode(String(vnode));
  }

  if (typeof vnode.type === 'function') {
    const componentKey = `${path}:${vnode.type.name || 'Component'}`;
    const previousHooks = activeHooks;
    const previousHookIndex = activeHookIndex;

    if (!hookStore.has(componentKey)) {
      hookStore.set(componentKey, []);
    }

    activeHooks = hookStore.get(componentKey);
    activeHookIndex = 0;

    const rendered = vnode.type(vnode.props || {});

    activeHooks = previousHooks;
    activeHookIndex = previousHookIndex;

    return renderNode(rendered, path, parentSvg);
  }

  const isSvg = parentSvg || SVG_TAGS.has(vnode.type);
  const element = isSvg
    ? document.createElementNS(SVG_NS, vnode.type)
    : document.createElement(vnode.type);
  const props = vnode.props || {};

  Object.entries(props).forEach(([name, value]) => setProperty(element, name, value, isSvg));
  (props.children || []).forEach((child, index) => {
    element.appendChild(renderNode(child, `${path}.${index}`, isSvg));
  });
  syncControlledValue(element, props, isSvg);

  return element;
}

function captureRenderState() {
  const activeElement = document.activeElement;
  const focusId =
    activeElement && activeElement.getAttribute ? activeElement.getAttribute('data-focus-id') : null;
  const panel = document.querySelector('.control-panel');

  return {
    focusId,
    selectionStart:
      activeElement && typeof activeElement.selectionStart === 'number' ? activeElement.selectionStart : null,
    selectionEnd:
      activeElement && typeof activeElement.selectionEnd === 'number' ? activeElement.selectionEnd : null,
    activeScrollTop: activeElement && typeof activeElement.scrollTop === 'number' ? activeElement.scrollTop : 0,
    windowX: window.scrollX,
    windowY: window.scrollY,
    panelScrollTop: panel ? panel.scrollTop : 0,
  };
}

function restoreRenderState(state) {
  const panel = document.querySelector('.control-panel');
  if (panel) {
    panel.scrollTop = state.panelScrollTop;
  }

  if (state.focusId) {
    const selector = `[data-focus-id="${state.focusId.replaceAll('"', '\\"')}"]`;
    const nextActiveElement = document.querySelector(selector);

    if (nextActiveElement) {
      try {
        nextActiveElement.focus({ preventScroll: true });
      } catch {
        nextActiveElement.focus();
      }

      if (
        typeof nextActiveElement.setSelectionRange === 'function' &&
        state.selectionStart !== null &&
        state.selectionEnd !== null
      ) {
        try {
          nextActiveElement.setSelectionRange(state.selectionStart, state.selectionEnd);
        } catch {
          // Some inputs do not support manual selection ranges.
        }
      }

      if (typeof nextActiveElement.scrollTop === 'number') {
        nextActiveElement.scrollTop = state.activeScrollTop;
      }
    }
  }

  window.scrollTo(state.windowX, state.windowY);
}

function renderRoot() {
  if (!rootContainer || !rootVNode) {
    return;
  }

  const renderState = captureRenderState();
  rootContainer.replaceChildren(renderNode(rootVNode));
  restoreRenderState(renderState);
}

export function createRoot(container) {
  return {
    render(vnode) {
      rootContainer = container;
      rootVNode = vnode;
      renderRoot();
    },
  };
}

function icon(paths) {
  return function RuntimeIcon({ size = 18, strokeWidth = 1.9, ...props } = {}) {
    return createElement(
      'svg',
      {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        ...props,
      },
      ...paths,
    );
  };
}

const path = (d) => createElement('path', { d });
const line = (x1, y1, x2, y2) => createElement('line', { x1, y1, x2, y2 });
const circle = (cx, cy, r) => createElement('circle', { cx, cy, r });
const rect = (x, y, width, height, rx = 2) => createElement('rect', { x, y, width, height, rx });
const polyline = (points) => createElement('polyline', { points });

export const Aperture = icon([
  circle(12, 12, 9),
  path('M14.3 3.4 9.8 11.2'),
  path('M20.1 9H11'),
  path('M17.8 17.5 13.3 9.8'),
  path('M9.7 20.6 14.2 12.8'),
  path('M3.9 15H13'),
  path('M6.2 6.5 10.7 14.2'),
]);

export const CheckCircle = icon([circle(12, 12, 9), path('m8.5 12.2 2.2 2.2 4.8-5')]);
export const ChevronDown = icon([path('m6 9 6 6 6-6')]);
export const Clapperboard = icon([rect(3, 5, 18, 14, 2), path('m3 9 18-4'), line(8, 5, 11, 9), line(14, 4, 17, 8)]);
export const Copy = icon([rect(8, 8, 11, 11, 2), path('M5 15H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1')]);
export const Film = icon([rect(3, 5, 18, 14, 2), line(7, 5, 7, 19), line(17, 5, 17, 19), line(3, 9, 7, 9), line(17, 9, 21, 9), line(3, 15, 7, 15), line(17, 15, 21, 15)]);
export const ImagePlus = icon([rect(3, 5, 18, 14, 2), circle(8.5, 10, 1.5), path('m21 15-4.5-4.5L8 19'), line(15, 6, 15, 12), line(12, 9, 18, 9)]);
export const Languages = icon([path('m5 8 6 6'), path('m4 14 6-6 2-3'), path('M2 5h12'), path('M7 2h1'), path('M22 22l-5-10-5 10'), path('M14 18h6')]);
export const Mic = icon([path('M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z'), path('M19 10v2a7 7 0 0 1-14 0v-2'), line(12, 19, 12, 22), line(8, 22, 16, 22)]);
export const Palette = icon([path('M12 3a9 9 0 0 0 0 18h1.5a2 2 0 0 0 0-4H12a1.5 1.5 0 0 1 0-3h1a8 8 0 0 0 8-8c0-2-4-3-9-3Z'), circle(7.5, 10.5, 1), circle(10.5, 7.5, 1), circle(14.5, 7.5, 1)]);
export const RefreshCw = icon([path('M21 12a9 9 0 0 1-15.5 6.2'), polyline('3 18 5.5 18 5.5 20.5'), path('M3 12A9 9 0 0 1 18.5 5.8'), polyline('21 6 18.5 6 18.5 3.5')]);
export const Shuffle = icon([path('M16 3h5v5'), path('M4 20 21 3'), path('M21 16v5h-5'), path('M15 15l6 6'), path('M4 4l5 5')]);
export const Sparkles = icon([path('M12 3 14 9l6 2-6 2-2 6-2-6-6-2 6-2 2-6Z'), path('M19 3v4'), path('M21 5h-4'), path('M5 17v3'), path('M6.5 18.5h-3')]);
export const Tags = icon([path('M20 10 12 2H5v7l8 8a2.8 2.8 0 0 0 4 0l3-3a2.8 2.8 0 0 0 0-4Z'), circle(8, 6, 1)]);
export const Trash2 = icon([path('M3 6h18'), path('M8 6V4h8v2'), path('M6 6l1 15h10l1-15'), line(10, 10, 10, 17), line(14, 10, 14, 17)]);
export const Wand2 = icon([path('M15 4 20 9'), path('M4 20 19 5'), path('m14 5 5 5'), path('M6 5v3'), path('M7.5 6.5h-3'), path('M18 15v3'), path('M19.5 16.5h-3')]);

const React = { createElement };

export default React;
