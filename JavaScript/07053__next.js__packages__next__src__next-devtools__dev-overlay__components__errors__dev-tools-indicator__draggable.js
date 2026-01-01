"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Draggable = Draggable;
const react_1 = require("react");
const drag_context_1 = require("./drag-context");
function Draggable({ children, padding, position: currentCorner, setPosition: setCurrentCorner, onDragStart, dragHandleSelector, disableDrag = false, avoidZone, ...props }) {
    const { ref, animate, ...drag } = useDrag({
        disabled: disableDrag,
        handles: (0, drag_context_1.useDragContext)()?.handles,
        threshold: 5,
        onDragStart,
        onDragEnd,
        onAnimationEnd,
        dragHandleSelector,
    });
    function onDragEnd(translation, velocity) {
        const distance = Math.sqrt(translation.x * translation.x + translation.y * translation.y);
        if (distance === 0) {
            ref.current?.style.removeProperty('translate');
            return;
        }
        const projectedPosition = {
            x: translation.x + project(velocity.x),
            y: translation.y + project(velocity.y),
        };
        const nearestCorner = getNearestCorner(projectedPosition);
        animate(nearestCorner);
    }
    function onAnimationEnd({ corner }) {
        setTimeout(() => {
            ref.current?.style.removeProperty('translate');
            setCurrentCorner(corner);
        });
    }
    function getNearestCorner({ x, y }) {
        const allCorners = getCorners();
        const distances = Object.entries(allCorners).map(([key, translation]) => {
            const distance = Math.sqrt((x - translation.x) ** 2 + (y - translation.y) ** 2);
            return { key, distance };
        });
        const min = Math.min(...distances.map((d) => d.distance));
        const nearest = distances.find((d) => d.distance === min);
        if (!nearest) {
            // this should be guarded by an invariant, shouldn't ever happen
            return { corner: currentCorner, translation: allCorners[currentCorner] };
        }
        return {
            translation: allCorners[nearest.key],
            corner: nearest.key,
        };
    }
    function getCorners() {
        const offset = padding * 2;
        const triggerWidth = ref.current?.offsetWidth || 0;
        const triggerHeight = ref.current?.offsetHeight || 0;
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        function getAbsolutePosition(corner) {
            const isRight = corner.includes('right');
            const isBottom = corner.includes('bottom');
            // Base positions flush against the chosen corner
            let x = isRight
                ? window.innerWidth - scrollbarWidth - offset - triggerWidth
                : 0;
            let y = isBottom ? window.innerHeight - offset - triggerHeight : 0;
            // Apply avoidZone offset if this corner is occupied. We only move along
            // the vertical axis to keep the panel within the viewport. For bottom
            // corners we move the panel up, for top corners we move it down.
            if (avoidZone && avoidZone.corner === corner) {
                const delta = avoidZone.square + avoidZone.padding;
                if (isBottom) {
                    // move up
                    y -= delta;
                }
                else {
                    // move down
                    y += delta;
                }
            }
            return { x, y };
        }
        const basePosition = getAbsolutePosition(currentCorner);
        function rel(pos) {
            return {
                x: pos.x - basePosition.x,
                y: pos.y - basePosition.y,
            };
        }
        return {
            'top-left': rel(getAbsolutePosition('top-left')),
            'top-right': rel(getAbsolutePosition('top-right')),
            'bottom-left': rel(getAbsolutePosition('bottom-left')),
            'bottom-right': rel(getAbsolutePosition('bottom-right')),
        };
    }
    return (<div {...props} {...drag} ref={ref}>
      {children}
    </div>);
}
function useDrag(options) {
    const ref = (0, react_1.useRef)(null);
    const machine = (0, react_1.useRef)({
        state: 'idle',
    });
    const cleanup = (0, react_1.useRef)(null);
    const origin = (0, react_1.useRef)({ x: 0, y: 0 });
    const translation = (0, react_1.useRef)({ x: 0, y: 0 });
    const lastTimestamp = (0, react_1.useRef)(0);
    const velocities = (0, react_1.useRef)([]);
    const cancel = (0, react_1.useCallback)(() => {
        if (machine.current.state === 'drag') {
            ref.current?.releasePointerCapture(machine.current.pointerId);
        }
        machine.current =
            machine.current.state === 'drag'
                ? { state: 'drag-end' }
                : { state: 'idle' };
        if (cleanup.current !== null) {
            cleanup.current();
            cleanup.current = null;
        }
        velocities.current = [];
        ref.current?.classList.remove('dev-tools-grabbing');
        ref.current?.style.removeProperty('-webkit-user-select');
        document.body.style.removeProperty('user-select');
        document.body.style.removeProperty('-webkit-user-select');
    }, []);
    (0, react_1.useLayoutEffect)(() => {
        if (options.disabled) {
            cancel();
        }
    }, [cancel, options.disabled]);
    function set(position) {
        if (ref.current) {
            translation.current = position;
            ref.current.style.translate = `${position.x}px ${position.y}px`;
        }
    }
    function animate(corner) {
        const el = ref.current;
        if (el === null)
            return;
        function listener(e) {
            if (e.propertyName === 'translate') {
                options.onAnimationEnd?.(corner);
                translation.current = { x: 0, y: 0 };
                el.style.transition = '';
                el.removeEventListener('transitionend', listener);
            }
        }
        // Generated from https://www.easing.dev/spring
        el.style.transition = 'translate 491.22ms var(--timing-bounce)';
        el.addEventListener('transitionend', listener);
        set(corner.translation);
    }
    function onClick(e) {
        if (machine.current.state === 'drag-end') {
            e.preventDefault();
            e.stopPropagation();
            machine.current = { state: 'idle' };
            ref.current?.removeEventListener('click', onClick);
        }
    }
    function isValidDragHandle(target) {
        if (!target || !ref.current)
            return true;
        if (options.handles && options.handles.size > 0) {
            let node = target;
            while (node && node !== ref.current) {
                if (options.handles.has(node))
                    return true;
                node = node.parentElement;
            }
            return false;
        }
        if (options.dragHandleSelector) {
            const element = target;
            return element.closest(options.dragHandleSelector) !== null;
        }
        return true;
    }
    function onPointerDown(e) {
        if (e.button !== 0) {
            return; // ignore right click
        }
        // Check if the pointer down event is on a valid drag handle
        if (!isValidDragHandle(e.target)) {
            return;
        }
        origin.current = { x: e.clientX, y: e.clientY };
        machine.current = { state: 'press' };
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        if (cleanup.current !== null) {
            cleanup.current();
            cleanup.current = null;
        }
        cleanup.current = () => {
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
        };
        ref.current?.addEventListener('click', onClick);
    }
    function onPointerMove(e) {
        if (machine.current.state === 'press') {
            const dx = e.clientX - origin.current.x;
            const dy = e.clientY - origin.current.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance >= options.threshold) {
                machine.current = { state: 'drag', pointerId: e.pointerId };
                ref.current?.setPointerCapture(e.pointerId);
                ref.current?.classList.add('dev-tools-grabbing');
                ref.current?.style.setProperty('-webkit-user-select', 'none');
                document.body.style.userSelect = 'none';
                document.body.style.webkitUserSelect = 'none';
                options.onDragStart?.();
            }
        }
        if (machine.current.state !== 'drag')
            return;
        const currentPosition = { x: e.clientX, y: e.clientY };
        const dx = currentPosition.x - origin.current.x;
        const dy = currentPosition.y - origin.current.y;
        origin.current = currentPosition;
        const newTranslation = {
            x: translation.current.x + dx,
            y: translation.current.y + dy,
        };
        set(newTranslation);
        // Keep a history of recent positions for velocity calculation
        // Only store points that are at least 10ms apart to avoid too many samples
        const now = Date.now();
        const shouldAddToHistory = now - lastTimestamp.current >= 10;
        if (shouldAddToHistory) {
            velocities.current = [
                ...velocities.current.slice(-5),
                { position: currentPosition, timestamp: now },
            ];
        }
        lastTimestamp.current = now;
        options.onDrag?.(translation.current);
    }
    function onPointerUp() {
        const velocity = calculateVelocity(velocities.current);
        cancel();
        // TODO: This is the onDragEnd when the pointerdown event was fired not the onDragEnd when the pointerup event was fired
        options.onDragEnd?.(translation.current, velocity);
    }
    if (options.disabled) {
        return {
            ref,
            animate,
        };
    }
    return {
        ref,
        onPointerDown,
        animate,
    };
}
function calculateVelocity(history) {
    if (history.length < 2) {
        return { x: 0, y: 0 };
    }
    const oldestPoint = history[0];
    const latestPoint = history[history.length - 1];
    const timeDelta = latestPoint.timestamp - oldestPoint.timestamp;
    if (timeDelta === 0) {
        return { x: 0, y: 0 };
    }
    // Calculate pixels per millisecond
    const velocityX = (latestPoint.position.x - oldestPoint.position.x) / timeDelta;
    const velocityY = (latestPoint.position.y - oldestPoint.position.y) / timeDelta;
    // Convert to pixels per second for more intuitive values
    return {
        x: velocityX * 1000,
        y: velocityY * 1000,
    };
}
function project(initialVelocity, decelerationRate = 0.999) {
    return ((initialVelocity / 1000) * decelerationRate) / (1 - decelerationRate);
}
