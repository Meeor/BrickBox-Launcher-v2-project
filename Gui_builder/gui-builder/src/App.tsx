import React, { useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import type { GuiDocument, GuiStyle } from './types';
import { LeftPanel } from './LeftPanel';
import { Eye, Code, Maximize, Minimize } from 'lucide-react';
import { DEFAULT_COMPONENTS } from './defaults';

const initialGui: GuiDocument = {
  meta: { version: 1, author: "User" },
  layout: { width: 1100, height: 700 },
  components: {
    ...DEFAULT_COMPONENTS
  }
};

// Resize Handle definitions
const HANDLES = [
  { id: 'n', cursor: 'n-resize', style: { top: -4, left: '50%', marginLeft: -4 } },
  { id: 's', cursor: 's-resize', style: { bottom: -4, left: '50%', marginLeft: -4 } },
  { id: 'e', cursor: 'e-resize', style: { right: -4, top: '50%', marginTop: -4 } },
  { id: 'w', cursor: 'w-resize', style: { left: -4, top: '50%', marginTop: -4 } },
  { id: 'ne', cursor: 'ne-resize', style: { top: -4, right: -4 } },
  { id: 'nw', cursor: 'nw-resize', style: { top: -4, left: -4 } },
  { id: 'se', cursor: 'se-resize', style: { bottom: -4, right: -4 } },
  { id: 'sw', cursor: 'sw-resize', style: { bottom: -4, left: -4 } },
];

// Helper to convert GUI layout properties to CSS
function getLayoutStyle(layout: any): React.CSSProperties {
  const css: React.CSSProperties = {};
  const x = layout?.x || '0';
  const y = layout?.y || '0';
  const w = layout?.w || '200';
  const h = layout?.h || '50';

  // Width / Height
  if (w === 'auto') css.width = '100%';
  else if (w.includes('%')) css.width = w;
  else css.width = `${w}px`;

  if (h === 'auto') css.height = '100%';
  else if (h.includes('%')) css.height = h;
  else css.height = `${h}px`;

  // X Position
  let translateX = '';
  if (x === 'center') {
    css.left = '50%';
    translateX = '-50%';
  } else if (x === 'right') {
    css.right = 0;
    css.left = 'auto'; // Explicitly reset left
  } else if (x === 'left') {
    css.left = 0;
  } else if (x.includes('%')) {
    css.left = x;
  } else {
    css.left = `${parseInt(x || '0')}px`;
  }

  // Y Position
  let translateY = '';
  if (y === 'center') {
    css.top = '50%';
    translateY = '-50%';
  } else if (y === 'bottom') {
    css.bottom = 0;
    css.top = 'auto';
  } else if (y === 'top') {
    css.top = 0;
  } else if (y.includes('%')) {
    css.top = y;
  } else {
    css.top = `${parseInt(y || '0')}px`;
  }

  if (translateX || translateY) {
    css.transform = `translate(${translateX || '0'}, ${translateY || '0'})`;
  }

  return css;
}

function App() {
  const [gui, setGui] = useState<GuiDocument>(initialGui);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // --- Drag State (Move) ---
  const [dragState, setDragState] = useState<{
    id: string;
    startX: number;
    startY: number;
    initialLeft: number;
    initialTop: number;
  } | null>(null);

  // --- Resize State ---
  const [resizeState, setResizeState] = useState<{
    id: string;
    handle: string;
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
    initialW: number;
    initialH: number;
  } | null>(null);

  // --- Animation Preview State ---
  const [activePreviews, setActivePreviews] = useState<Record<string, { style: GuiStyle & { opacity?: number }, transition: string }>>({});
  const [previewImages, setPreviewImages] = useState<Record<string, string>>({});
  const [previewFocusGroup, setPreviewFocusGroup] = useState<'all' | 'main' | 'setting' | 'loading'>('all');

  // JSON View update
  const jsonString = JSON.stringify(gui, null, 2);

  // --- Handlers ---

  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Prevent triggering container click

    // 1. If trying to drag a DIFFERENT component, ignore it (Preview mode restriction)
    if (selectedId !== id) {
      return;
    }

    // 2. If clicking the ALREADY SELECTED component, start dragging.
    const comp = gui.components?.[id];
    if (!comp || !comp.layout) return;

    const currentLeft = parseInt(comp.layout.x?.toString() || '0', 10) || 0;
    const currentTop = parseInt(comp.layout.y?.toString() || '0', 10) || 0;

    setDragState({
      id,
      startX: e.clientX,
      startY: e.clientY,
      initialLeft: currentLeft,
      initialTop: currentTop
    });
  };

  const handleResizeStart = (e: React.MouseEvent, id: string, handle: string) => {
    e.stopPropagation(); // Prevent drag start
    const comp = gui.components?.[id];
    if (!comp || !comp.layout) return;

    const currentX = parseInt(comp.layout.x?.toString() || '0', 10) || 0;
    const currentY = parseInt(comp.layout.y?.toString() || '0', 10) || 0;
    const currentW = parseInt(comp.layout.w?.toString() || '0', 10) || 0;
    const currentH = parseInt(comp.layout.h?.toString() || '0', 10) || 0;

    setResizeState({
      id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      initialX: currentX,
      initialY: currentY,
      initialW: currentW,
      initialH: currentH
    });
  };

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isFullscreen) return; // Disable drag/resize in fullscreen for now (preview only)

    // Zoom scale 반영
    const scaleFactor = 1 / 0.5;

    // --- Handling Move ---
    if (dragState) {
      const deltaX = e.clientX - dragState.startX;
      const deltaY = e.clientY - dragState.startY;

      let newLeft = dragState.initialLeft + (deltaX * scaleFactor);
      let newTop = dragState.initialTop + (deltaY * scaleFactor);

      // Clamp Calculation
      const rootW = gui.layout?.width || 1100;
      const rootH = gui.layout?.height || 700;

      const comp = gui.components?.[dragState.id];
      if (comp && comp.layout) {
        // Parse current dimensions (fallback to default if % or missing)
        // Note: For full robustness, % handling would be needed, but assuming px for checking logic mainly
        const compW = parseInt(comp.layout.w?.toString() || '200', 10) || 200;
        const compH = parseInt(comp.layout.h?.toString() || '50', 10) || 50;

        newLeft = Math.max(0, Math.min(newLeft, rootW - compW));
        newTop = Math.max(0, Math.min(newTop, rootH - compH));
      }

      setGui(prev => {
        if (!prev.components || !prev.components[dragState.id]) return prev;
        return {
          ...prev,
          components: {
            ...prev.components,
            [dragState.id]: {
              ...prev.components[dragState.id],
              layout: {
                ...prev.components[dragState.id].layout,
                x: `${Math.round(newLeft)}`,
                y: `${Math.round(newTop)}`
              }
            }
          }
        };
      });
      return;
    }

    // --- Handling Resize ---
    if (resizeState) {
      const deltaX = (e.clientX - resizeState.startX) * scaleFactor;
      const deltaY = (e.clientY - resizeState.startY) * scaleFactor;

      let { initialX, initialY, initialW, initialH } = resizeState;
      let newX = initialX;
      let newY = initialY;
      let newW = initialW;
      let newH = initialH;

      const rootW = gui.layout?.width || 1100;
      const rootH = gui.layout?.height || 700;

      // Calculate changes based on handle
      if (resizeState.handle.includes('e')) {
        newW = initialW + deltaX;
        // Clamp Width: cannot exceed root width - x
        newW = Math.max(10, Math.min(newW, rootW - newX));
      }
      if (resizeState.handle.includes('w')) {
        newW = initialW - deltaX;
        newX = initialX + deltaX;
        // Clamp X: cannot be < 0
        if (newX < 0) {
          newW += newX; // Reduce width by the amount we overshot 0
          newX = 0;
        }
        // Clamp Min Width
        if (newW < 10) {
          newX = initialX + initialW - 10;
          newW = 10;
        }
      }
      if (resizeState.handle.includes('s')) {
        newH = initialH + deltaY;
        // Clamp Height: cannot exceed root height - y
        newH = Math.max(10, Math.min(newH, rootH - newY));
      }
      if (resizeState.handle.includes('n')) {
        newH = initialH - deltaY;
        newY = initialY + deltaY;
        // Clamp Y: cannot be < 0
        if (newY < 0) {
          newH += newY;
          newY = 0;
        }
        // Clamp Min Height
        if (newH < 10) {
          newY = initialY + initialH - 10;
          newH = 10;
        }
      }

      setGui(prev => {
        if (!prev.components || !prev.components[resizeState.id]) return prev;
        return {
          ...prev,
          components: {
            ...prev.components,
            [resizeState.id]: {
              ...prev.components[resizeState.id],
              layout: {
                ...prev.components[resizeState.id].layout,
                x: `${Math.round(newX)}`,
                y: `${Math.round(newY)}`,
                w: `${Math.round(newW)}`,
                h: `${Math.round(newH)}`
              }
            }
          }
        };
      });
    }
  }, [dragState, resizeState, isFullscreen]);

  const handleMouseUp = () => {
    setDragState(null);
    setResizeState(null);
  };

  // Clear previews when interacting with GUI or changing selection
  React.useEffect(() => {
    setActivePreviews({});
  }, [gui, selectedId]);

  const handlePreviewAnimation = (id: string, animName: string) => {
    const comp = gui.components?.[id];
    if (!comp || !comp.animations?.[animName]) return;

    const anim = comp.animations[animName];
    const targetStyle = anim.style || {};
    const transitions = anim.transitions || {};

    const transitionParts: string[] = [];

    // Background transition
    if (transitions.background) {
      const { type, duration } = transitions.background;
      if (type === 'fade') {
        transitionParts.push(`background-color ${duration}ms ease`);
      }
    }

    // Layout transition
    if (transitions.layout) {
      const { type, duration } = transitions.layout;
      if (type === 'slide') {
        transitionParts.push(`left ${duration}ms ease`);
        transitionParts.push(`top ${duration}ms ease`);
        transitionParts.push(`width ${duration}ms ease`);
        transitionParts.push(`height ${duration}ms ease`);
      }
    }

    const transitionStr = transitionParts.join(', ');

    setActivePreviews(prev => ({
      ...prev,
      [id]: {
        style: targetStyle,
        transition: transitionStr
      }
    }));
  };

  const handlePreviewAppear = (id: string, type: 'appear', config: any) => {
    if (type === 'appear' && config) {
      const duration = config.durationMs || 300;
      const delay = config.delayMs || 0;

      // 1. Initial State (Invisible/Offset)
      let initialStyle: GuiStyle & { opacity?: number } = { opacity: 0 };
      if (config.type === 'slide') {
        const dir = config.direction || 'left';
        if (dir === 'left') initialStyle.transform = 'translateX(-20px)';
        else if (dir === 'right') initialStyle.transform = 'translateX(20px)';
        else if (dir === 'up') initialStyle.transform = 'translateY(-20px)';
        else if (dir === 'down') initialStyle.transform = 'translateY(20px)';
        else initialStyle.transform = 'translateX(-20px)';
      }

      setActivePreviews(prev => ({
        ...prev,
        [id]: {
          style: initialStyle,
          transition: 'none'
        }
      }));

      // 2. Animate to Final State (Visible/Normal)
      setTimeout(() => {
        setActivePreviews(prev => ({
          ...prev,
          [id]: {
            style: { opacity: 1, transform: config.type === 'slide' ? (config.direction === 'up' || config.direction === 'down' ? 'translateY(0px)' : 'translateX(0px)') : 'none' },
            transition: `all ${duration}ms ease`
          }
        }));
      }, delay + 50); // slight buffer for render

      // 3. Cleanup
      setTimeout(() => {
        setActivePreviews(prev => {
          const newP = { ...prev };
          delete newP[id];
          return newP;
        });
      }, delay + duration + 1000);
    }
  };

  const handleImageUpload = (name: string, url: string) => {
    setPreviewImages(prev => ({
      ...prev,
      [name]: url
    }));
  };

  const renderPreviewContent = (isFull: boolean) => {
    // Explicit styles for Fullscreen to ensure it covers everything regardless of parent styles
    const containerStyle: React.CSSProperties = isFull ? {
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      zIndex: 99999,
      margin: 0, // Reset any potential margins
      backgroundColor: '#111827' // bg-gray-900 equivalent
    } : {
      // Normal mode: handled by flex classes, but ensure height
    };

    return (
      <div
        className={`flex flex-col bg-gray-900 ${isFull ? '' : 'relative h-1/2'}`}
        style={containerStyle}
      >
        <div className="bg-gray-800 px-4 py-2 text-xs font-bold text-gray-400 flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-2">
            <Eye size={14} /> GUI 미리보기
            <span className="text-yellow-500 text-[10px] font-normal flex items-center gap-1 bg-yellow-500/10 px-2 py-0.5 rounded border border-yellow-500/20">
              ⚠️ 주의: 미리보기는 임시 형태입니다. 실제 적용 모습과 다를 수 있습니다.
            </span>
          </div>

          {/* Group Focus Tabs */}
          <div className="flex bg-gray-900 rounded p-0.5 border border-gray-700">
            {(['all', 'main', 'setting', 'loading'] as const).map(group => (
              <button
                key={group}
                onClick={() => setPreviewFocusGroup(group)}
                className={`px-3 py-1 text-[10px] rounded uppercase font-bold transition-colors ${previewFocusGroup === group
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'
                  }`}
              >
                {group}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">

            <button
              onClick={() => setIsFullscreen(!isFull)}
              className="p-1 hover:text-white hover:bg-gray-700 rounded transition-colors"
              title={isFull ? "전체화면 종료 (Exit Fullscreen)" : "전체화면 (Fullscreen)"}
            >
              {isFull ? <Minimize size={14} /> : <Maximize size={14} />}
            </button>
          </div>
        </div>

        <div
          className={`flex-1 p-4 flex bg-[url('')] ${isFull ? 'overflow-auto' : 'overflow-hidden justify-center items-center'}`}
          onClick={() => setSelectedId(null)}
        >
          <div
            className={`bg-black relative shadow-2xl border border-gray-700 transition-all duration-500 ease-in-out shrink-0 ${isFull ? 'm-auto' : ''}`}
            style={{
              width: gui.layout?.width || 1100,
              height: gui.layout?.height || 700,
              // Fullscreen이면 1:1, 아니면 0.5 축소
              transform: isFull ? 'none' : 'scale(0.5)',
              transformOrigin: 'center center',
              transition: (dragState || resizeState) ? 'none' : 'transform 0.3s ease'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {Object.entries(gui.components || {})
              .sort(([, a], [, b]) => (b.order || 0) - (a.order || 0)) // Lower order = Front (Rendered Last)
              .map(([id, comp]) => {
                const isSelected = selectedId === id;
                let { layout, style } = comp;

                // Apply Preview Overrides
                const preview = activePreviews[id];
                const transitionStyle = preview ? preview.transition : ((dragState || resizeState) ? 'none' : 'none');

                if (preview && preview.style) {
                  const previewStyle = preview.style;
                  style = { ...style, ...previewStyle };
                  if (previewStyle.layout) {
                    layout = { ...layout, ...previewStyle.layout };
                  }
                }

                // Calculate Layout CSS
                const layoutStyle = getLayoutStyle(layout);

                // Compose Transforms (Layout + Animation)
                const finalTransform = [
                  layoutStyle.transform,
                  style?.transform
                ].filter(Boolean).join(' ');

                // Preview Focus Logic
                const currentGroup = comp.group || 'main'; // Default to main
                const isFocusActive = previewFocusGroup !== 'all';
                const isGroupMatched = previewFocusGroup === 'all' || currentGroup === previewFocusGroup;

                // Focus: Matched gets full opacity, others 0.4. Matched ignores explicit hidden if focus is active (User Request)
                const focusOpacity = isGroupMatched ? 1 : 0.4;
                const focusZIndex = (isFocusActive && isGroupMatched) ? 1000 : undefined;
                // If focus active & matched, force flex. Otherwise respect visible setting.
                const focusDisplay = (isFocusActive && isGroupMatched) ? 'flex' : (comp.visible === false ? 'none' : 'flex');

                return (
                  <div
                    key={id}
                    onMouseDown={(e) => handleMouseDown(e, id)}
                    // 선택된 경우만 cursor-move (아니면 pointer), 선택된 경우 z-index 높임
                    className={`absolute select-none group 
                    ${isSelected ? 'cursor-move ring-2 ring-yellow-400 z-50' : 'cursor-pointer hover:ring-2 hover:ring-blue-400'}
                  `}
                    style={{
                      ...layoutStyle,
                      backgroundColor: (['bar', 'spinner', 'image'].includes(comp.type)) ? 'transparent' : (style?.background || 'rgba(255,255,255,0.1)'),
                      color: style?.color || 'white',
                      borderRadius: style?.radius ? `${style.radius}px` : undefined,
                      display: focusDisplay,
                      zIndex: focusZIndex,
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: style?.fontSize ? `${style.fontSize}px` : undefined,
                      fontWeight: style?.fontWeight,
                      textDecoration: [
                        style?.underline ? 'underline' : '',
                        style?.strike ? 'line-through' : ''
                      ].filter(Boolean).join(' ') || undefined,
                      fontFamily: style?.fontId ? `var(--font-${style.fontId})` : style?.fontFamily,
                      opacity: focusOpacity,
                      backgroundImage: style?.image ? `url(${previewImages[style.image] || style.image})` : undefined,
                      backgroundSize: style?.imageFit || 'cover',
                      backgroundPosition: 'center',
                      backgroundRepeat: 'no-repeat',
                      transition: transitionStyle,
                      transform: finalTransform || undefined
                    }}
                  >
                    {/* Component Content Rendering */}
                    {comp.type === 'bar' ? (
                      <div className="w-[80%] h-[10px] bg-gray-600 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 w-1/2" />
                      </div>
                    ) : comp.type === 'spinner' ? (
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                    ) : comp.type === 'panel' ? (
                      null
                    ) : comp.type === 'image' ? (
                      null
                    ) : (
                      comp.text || id
                    )}

                    {/* Resize Handles (Selected Only) */}
                    {isSelected && !isFull && HANDLES.map(handle => (
                      <div
                        key={handle.id}
                        className="absolute w-2 h-2 bg-white border border-blue-600 z-50 rounded-full"
                        style={{ ...handle.style, cursor: handle.cursor }}
                        onMouseDown={(e) => handleResizeStart(e, id, handle.id)}
                      />
                    ))}
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className="flex h-screen bg-gray-900 text-white overflow-hidden font-sans"
      onMouseUp={handleMouseUp}
      onMouseMove={handleMouseMove}
    >

      {/* 왼쪽 50%: 속성 편집기 (전체화면일 때도 렌더링은 유지하나 가려짐) */}
      <div className="w-1/2 flex flex-col border-r border-gray-700">
        <LeftPanel
          gui={gui}
          setGui={setGui}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          onPreviewAnimation={handlePreviewAnimation}
          onPreviewAppear={handlePreviewAppear}
          onImageUpload={handleImageUpload}
        />
      </div>

      {/* 오른쪽 50%: 미리보기 영역 */}
      <div className="w-1/2 flex flex-col">

        {/* 우측 상단 50%: JSON Code View */}
        <div className="h-1/2 flex flex-col border-b border-gray-700 bg-[#1e1e1e] overflow-hidden">
          <div className="bg-gray-800 px-4 py-2 text-xs font-bold text-gray-400 flex items-center gap-2">
            <Code size={14} /> JSON 코드
          </div>
          <div className="flex-1 overflow-auto p-4">
            <pre className="text-green-400 font-mono text-sm leading-relaxed whitespace-pre-wrap">
              {jsonString}
            </pre>
          </div>
        </div>

        {/* 우측 하단 50%: GUI Preview */}
        {/* Fullscreen일 때는 Portal로 body에 렌더링, 아닐 때는 여기에 렌더링 */}
        {isFullscreen
          ? createPortal(renderPreviewContent(true), document.body)
          : renderPreviewContent(false)
        }
      </div>
    </div>
  );
}

export default App;
