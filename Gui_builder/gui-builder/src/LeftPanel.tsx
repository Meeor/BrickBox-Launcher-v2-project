import React, { useState, useEffect } from 'react';
import type { GuiDocument, GuiComponentDto, GuiLayout, GuiStyle, GuiAction, GuiTransition } from './types';

import { COMPONENT_CONSTRAINTS } from './defaults';
import { MultiSelect } from './components/MultiSelect';
import { Plus, Trash2, X, Settings, Upload, Download, Info, Play, Lock, Copy, Edit } from 'lucide-react';

// Help Icon with Tooltip
const HelpIcon = ({ description }: { description: string }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    return (
        <div className="relative group inline-block ml-1.5 align-middle" ref={containerRef} onClick={(e) => e.preventDefault()}>
            <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsOpen(!isOpen); }}
                className={`transition-colors focus:outline-none ${isOpen ? 'text-blue-400' : 'text-gray-500 hover:text-blue-400'}`}
                title="도움말"
            >
                <Info size={12} />
            </button>
            {/* Tooltip Content */}
            {isOpen && (
                <div className="absolute left-0 bottom-full mb-2 w-64 bg-gray-900 border border-gray-600 text-gray-200 text-xs p-2 rounded shadow-xl z-50 normal-case tracking-normal whitespace-pre-wrap leading-relaxed animate-in fade-in zoom-in-95 duration-200 cursor-auto" onClick={(e) => e.stopPropagation()}>
                    {description}
                    {/* Arrow */}
                    <div className="absolute left-1.5 -bottom-1 w-2 h-2 bg-gray-900 border-r border-b border-gray-600 transform rotate-45"></div>
                </div>
            )}
        </div>
    );
};

const HelpLabel = ({ label, description }: { label: string, description: string }) => {
    return (
        <label className="block text-gray-400 mb-1.5 text-xs font-semibold uppercase flex items-center">
            {label}
            <HelpIcon description={description} />
        </label>
    );
};

// Image Upload Input Component
const ImageUploadInput = ({ value, onChange, onUpload, placeholder = "이미지 업로드" }: { value: string, onChange: (val: string) => void, onUpload?: (name: string, url: string) => void, placeholder?: string }) => {
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Extract name without extension
        const lastDotIndex = file.name.lastIndexOf('.');
        const name = lastDotIndex === -1 ? file.name : file.name.substring(0, lastDotIndex);

        // Validation: English, Numbers, Underscore only
        if (!/^[a-zA-Z0-9_]+$/.test(name)) {
            alert("이미지 파일명은 영어, 숫자, 밑줄(_)만 사용할 수 있습니다.");
            e.target.value = ''; // Reset input
            return;
        }

        // Create Blob URL for preview
        const objectUrl = URL.createObjectURL(file);
        onUpload?.(name, objectUrl);

        onChange(name);
    };

    return (
        <div className="flex gap-2">
            <div className="flex-1 bg-gray-700 text-white p-2 text-xs rounded border border-gray-600 flex items-center justify-between">
                <span className={`truncate ${!value ? 'text-gray-400' : ''}`}>{value || placeholder}</span>
                {value && (
                    <button
                        onClick={(e) => { e.stopPropagation(); onChange(''); }}
                        className="text-gray-400 hover:text-red-400 ml-1"
                        title="제거"
                    >
                        <X size={12} />
                    </button>
                )}
            </div>
            <label className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded flex items-center justify-center cursor-pointer transition-colors shadow-sm" title="이미지 업로드">
                <Upload size={14} />
                <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                />
            </label>
        </div>
    );
};

// Internal Modal Component
const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100]" onClick={onClose}>
            <div className="bg-gray-900 border border-gray-700 rounded-lg shadow-2xl w-[500px] max-w-[90vw] overflow-hidden" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
                    <h3 className="text-white font-bold">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={18} /></button>
                </div>
                <div className="p-4">
                    {children}
                </div>
            </div>
        </div>
    );
};

// Smart Layout Input Component
const LayoutInput = ({ label, description, value, onChange, axis, limit, allowAuto = false }: {
    label: string,
    description: string,
    value: string,
    onChange: (val: string) => void,
    axis?: 'x' | 'y',
    limit: number,
    allowAuto?: boolean
}) => {
    // Current Mode Deduction
    let mode = 'px';
    let numericValue = '';

    if (value === 'center' || value === 'left' || value === 'right' || value === 'top' || value === 'bottom') {
        mode = value;
    } else if (value === 'auto') {
        mode = 'auto';
    } else if (value.endsWith('%')) {
        mode = '%';
        numericValue = value.replace('%', '');
    } else {
        mode = 'px';
        numericValue = value || ''; // Handle undefined/null as empty
    }

    const handleModeChange = (newMode: string) => {
        if (newMode === 'px') {
            onChange('0');
        } else if (newMode === '%') {
            onChange('0%');
        } else if (newMode === 'auto') {
            onChange('auto');
        } else {
            // align mode
            onChange(newMode);
        }
    };

    const handleValueChange = (val: string) => {
        // 입력 중에는 제한 없이 업데이트 (Suffix 유지)
        const intVal = parseInt(val) || 0;
        if (mode === '%') {
            onChange(`${intVal}%`);
        } else if (mode === 'px') {
            onChange(intVal.toString());
        }
    };

    const handleBlur = () => {
        // 입력 완료(Blur) 시점에 제한 적용
        const intVal = parseInt(numericValue) || 0;
        if (mode === '%') {
            const clamped = Math.max(0, Math.min(intVal, 100));
            onChange(`${clamped}%`);
        } else if (mode === 'px') {
            const clamped = Math.max(0, Math.min(intVal, limit));
            onChange(clamped.toString());
        }
    };

    return (
        <div>
            <HelpLabel label={label} description={description} />
            <div className="flex gap-2">
                <input
                    type="number"
                    className={`w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-green-500 outline-none ${['px', '%'].includes(mode) ? '' : 'text-gray-500 cursor-not-allowed'}`}
                    value={numericValue}
                    onChange={(e) => handleValueChange(e.target.value)}
                    onBlur={handleBlur}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleBlur(); }}
                    disabled={!['px', '%'].includes(mode)}
                    placeholder={mode === '%' ? "0-100" : `0-${limit}`}
                />
                <select
                    className="w-24 bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-green-500 outline-none h-full"
                    value={mode}
                    onChange={(e) => handleModeChange(e.target.value)}
                >
                    <optgroup label="단위">
                        <option value="px">px</option>
                        <option value="%">%</option>
                        {allowAuto && <option value="auto">auto</option>}
                    </optgroup>
                    {!allowAuto && axis && (
                        <optgroup label="정렬">
                            <option value="center">Center</option>
                            {axis === 'x' ? (
                                <>
                                    <option value="left">Left</option>
                                    <option value="right">Right</option>
                                </>
                            ) : (
                                <>
                                    <option value="top">Top</option>
                                    <option value="bottom">Bottom</option>
                                </>
                            )}
                        </optgroup>
                    )}
                </select>
            </div>
        </div>
    );
};

interface LeftPanelProps {
    gui: GuiDocument;
    setGui: React.Dispatch<React.SetStateAction<GuiDocument>>;
    selectedId: string | null;
    setSelectedId: (id: string | null) => void;
    onPreviewAnimation?: (id: string, animName: string) => void;
    onPreviewAppear?: (id: string, type: 'appear', config: any) => void;
    onImageUpload?: (name: string, url: string) => void;
}

// 실제 컴포넌트 타입만 남김
const COMPONENT_TYPES = ['panel', 'button', 'label', 'image', 'bar', 'spinner'];

const LAUNCHER_FUNCTIONS = [
    'login',
    'startGame',
    'handleRamSettings',
    'reloadServerConfig',
    'partialClean',
    'fullClean',
    'logout'
];

const ACTION_TYPES = [
    { value: 'setVisibility', label: '보이기 설정 (Set Visibility)' },
    { value: 'setEnabled', label: '활성화 설정 (Set Enabled)' },
    { value: 'playAnimation', label: '애니메이션 재생 (Play Animation)' },
    { value: 'callLauncherFunction', label: '기능 호출 (Call Function)' }
];

const TARGET_GROUPS = ['bg', 'main', 'loading', 'setting'];

const GROUP_RANGES: Record<string, { min: number, max: number }> = {
    bg: { min: 10000, max: 10000 },
    main: { min: 5000, max: 9999 },
    setting: { min: 1000, max: 4999 },
    loading: { min: 0, max: 999 }
};

export function LeftPanel({ gui, setGui, selectedId, setSelectedId, onPreviewAnimation, onPreviewAppear, onImageUpload }: LeftPanelProps) {


    const [isAdding, setIsAdding] = useState(false);
    const [newId, setNewId] = useState("");
    const [newType, setNewType] = useState(COMPONENT_TYPES[0]);

    // 설정 모달 상태
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isFontInfoOpen, setIsFontInfoOpen] = useState(false); // 폰트 정보 팝업 상태
    // 스타일 편집 모드 (UI 전용 state)
    const [styleMode, setStyleMode] = useState<'color' | 'image'>('color');
    // 이벤트 편집 탭 (UI 전용 state)
    const [activeEventType, setActiveEventType] = useState<'onClick' | 'onHover' | 'onHoverExit'>('onClick');

    // Import/Export State
    const [modalMode, setModalMode] = useState<'none' | 'import' | 'export'>('none');
    const [exportFilename, setExportFilename] = useState("gui.json");

    // Handlers
    const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const json = JSON.parse(event.target?.result as string);
                // Basic validation (check structure)
                if (typeof json === 'object' && json !== null) {
                    setGui(json);
                    setModalMode('none');
                    alert("가져오기 성공!");
                } else {
                    alert("올바르지 않은 JSON 파일입니다.");
                }
            } catch (err) {
                alert("JSON 파싱 오류: " + err);
            }
        };
        reader.readAsText(file);
    };

    const handleExport = () => {
        alert("***** REDACTED FOR PUBLIC PORTFOLIO *****");
        return;

        const jsonString = JSON.stringify(gui, null, 2);
        const blob = new Blob([jsonString], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = exportFilename.endsWith('.json') ? exportFilename : `${exportFilename}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setModalMode('none');
    };

    // 선택 변경 시 초기화 로직
    useEffect(() => {
        if (selectedId) {

            // 선택된 컴포넌트에 이미지가 있으면 이미지 모드로, 아니면 컬러 모드로 초기화
            const comp = gui.components?.[selectedId];
            if (comp?.style?.image) {
                setStyleMode('image');
            } else {
                setStyleMode('color');
            }
        } else {

        }
    }, [selectedId]);

    // 데이터 변경 시 정리(Cleanup) 로직
    // 데이터 변경 시 정리(Cleanup) 로직
    useEffect(() => {
        if (!selectedId || !gui.components) return;
        const comp = gui.components[selectedId];
        if (!comp) return;

        let isModified = false;
        const newComp = { ...comp };
        const newStyle = { ...comp.style };

        // 1. 공통 정리: 버튼 외에는 이벤트 제거
        if (comp.type !== 'button' && comp.events) {
            delete newComp.events;
            isModified = true;
        }

        // 2. 타입별 정리
        if (comp.type === 'panel') {
            if (newComp.text !== undefined) { delete newComp.text; isModified = true; }
        }
        else if (comp.type === 'image') {
            if (newComp.text !== undefined) { delete newComp.text; isModified = true; }
            // 이미지: 텍스트 관련 스타일 제거
            const textProps = ['color', 'fontSize', 'fontWeight', 'underline', 'strike', 'fontId', 'fontFamily', 'background', 'radius'];
            textProps.forEach(p => {
                // @ts-ignore
                if (newStyle[p] !== undefined) { delete newStyle[p]; isModified = true; }
            });
        }
        else if (comp.type === 'label') {
            // 라벨: 이미지 관련 제거
            if (newStyle.image !== undefined) { delete newStyle.image; isModified = true; }
            if (newStyle.imageFit !== undefined) { delete newStyle.imageFit; isModified = true; }
        }
        else if (comp.type === 'spinner') {
            const invalidKeys = ['style', 'events', 'animations', 'text', 'variant'];
            invalidKeys.forEach(key => {
                // @ts-ignore
                if (newComp[key] !== undefined) { delete newComp[key]; isModified = true; }
            });
        }
        else if (comp.type === 'bar') {
            if (newComp.text !== undefined) { delete newComp.text; isModified = true; }
            // 바: 텍스트/이미지/라운드 관련 제거
            const invalidProps = ['text', 'fontSize', 'fontWeight', 'fontId', 'fontFamily', 'image', 'imageFit', 'underline', 'strike', 'radius'];
            invalidProps.forEach(p => {
                // @ts-ignore
                if (newStyle[p] !== undefined) { delete newStyle[p]; isModified = true; }
            });

            // 변형별 정리
            if (comp.variant === 'circular') {
                if (newStyle.radius !== undefined) { delete newStyle.radius; isModified = true; }
            } else {
                if (newStyle.stroke !== undefined) { delete newStyle.stroke; isModified = true; }
            }
        }

        // 3. 애니메이션 속성 정리 (Animations Cleanup)
        if (comp.animations) {
            const newAnims = { ...comp.animations };
            let animModified = false;

            Object.keys(newAnims).forEach(key => {
                const anim = newAnims[key];
                if (anim.style) {
                    const newAnimStyle = { ...anim.style };
                    let styleChanged = false;

                    // Stroke 제거 (모든 타입)
                    if (newAnimStyle.stroke !== undefined) {
                        delete newAnimStyle.stroke;
                        styleChanged = true;
                    }

                    // 타입별 애니메이션 제한 (Type-specific Animation Restrictions)
                    if (comp.type === 'image') {
                        // Remove non-image props
                        ['color', 'fontSize', 'fontWeight', 'underline', 'strike', 'fontId', 'fontFamily', 'background', 'radius'].forEach(p => {
                            // @ts-ignore
                            if (newAnimStyle[p] !== undefined) { delete newAnimStyle[p]; styleChanged = true; }
                        });
                    } else if (comp.type === 'label') {
                        // Remove image props
                        ['image', 'imageFit'].forEach(p => {
                            // @ts-ignore
                            if (newAnimStyle[p] !== undefined) { delete newAnimStyle[p]; styleChanged = true; }
                        });
                    } else if (comp.type === 'bar') {
                        // Remove text/image/opacity
                        ['text', 'fontSize', 'fontWeight', 'fontId', 'fontFamily', 'image', 'imageFit', 'underline', 'strike'].forEach(p => {
                            // @ts-ignore
                            if (newAnimStyle[p] !== undefined) { delete newAnimStyle[p]; styleChanged = true; }
                        });
                        if (comp.variant === 'circular' && newAnimStyle.radius !== undefined) {
                            delete newAnimStyle.radius; styleChanged = true;
                        }
                    } else if (comp.type === 'panel') {
                        if (newAnimStyle.text !== undefined) { delete newAnimStyle.text; styleChanged = true; }
                    }

                    // [Bug Fix] Background Sync Logic
                    // If component has image, remove background from animation
                    if (newStyle.image) {
                        if (newAnimStyle.background !== undefined) { delete newAnimStyle.background; styleChanged = true; }
                    }
                    // If component has background (and no image intended, though image logic above handles type=image), 
                    // ensure we don't have stray image props in specific cases if needed, but mostly 'image' type check handles it.
                    // However, for BUTTONs which can be mixed (Image or Color):
                    if (comp.type === 'button') {
                        if (newStyle.image) {
                            // Image Mode: remove background/text-style from anims? 
                            // User request: "style에서 이미지 타입일때 ... background값이 남는경우가있습니다"
                            if (newAnimStyle.background !== undefined) { delete newAnimStyle.background; styleChanged = true; }
                        } else {
                            // Color Mode: remove image from anims
                            if (newAnimStyle.image !== undefined) { delete newAnimStyle.image; styleChanged = true; }
                            if (newAnimStyle.imageFit !== undefined) { delete newAnimStyle.imageFit; styleChanged = true; }
                        }
                    }

                    if (styleChanged) {
                        newAnims[key] = { ...anim, style: newAnimStyle };
                        animModified = true;
                    }
                }
            });

            if (animModified) {
                newComp.animations = newAnims;
                isModified = true;
            }
        }

        if (isModified) {
            newComp.style = newStyle;
            setGui((prev: GuiDocument) => ({
                ...prev,
                components: {
                    ...prev.components,
                    [selectedId]: newComp
                }
            }));
        }
    }, [selectedId, gui.components]);

    const openAddModal = () => {
        setNewId(`comp_${Date.now()}`);
        setNewType('panel');
        setIsAdding(true);
    };

    const handleCreate = () => {
        if (!newId.trim()) {
            alert("유효한 ID를 입력해주세요.");
            return;
        }
        if (gui.components && gui.components[newId]) {
            alert("이미 존재하는 ID입니다! 다른 이름을 선택해주세요.");
            return;
        }

        const newComp: GuiComponentDto = {
            type: newType,
            layout: { x: "0", y: "0", w: "200", h: "100" },
            // 초기값에 radius와 opacity 포함 (항상 JSON에 존재하도록)
            style: {
                background: "#333333",
                color: "#ffffff",
                radius: 0
            },
            order: 5000, // 필수 옵션: 그리기 순서
            group: 'main', // 필수 옵션: 그룹 (기본값 main)
            visible: true, // 기본값: 보이기
            enabled: true  // 기본값: 활성화
        };

        // Panel/Spinner가 아닌 경우에만 text 속성 추가
        if (newType !== 'panel' && newType !== 'spinner') {
            newComp.text = newType === 'button' ? 'Button' : newId;
        }

        // Spinner 전용 초기화
        if (newType === 'spinner') {
            delete newComp.style; // 스타일 제거
            newComp.meta = { color: '#00FF88', size: '48' };
        }

        setGui({
            ...gui,
            components: { ...gui.components, [newId]: newComp }
        });

        setSelectedId(newId);
        setIsAdding(false);
    };

    const removeComponent = (id: string) => {
        if (!confirm(`'${id}' 컴포넌트를 정말 삭제하시겠습니까?`)) return;
        const newComps = { ...gui.components };
        delete newComps[id];
        setGui({ ...gui, components: newComps });
        if (selectedId === id) setSelectedId(null);
    };

    const duplicateComponent = (id: string) => {
        if (!gui.components || !gui.components[id]) return;
        const sourceComp = gui.components[id];

        let newIdBase = `${id}_copy`;
        let newId = newIdBase;
        let counter = 1;
        while (gui.components[newId]) {
            newId = `${newIdBase}_${counter}`;
            counter++;
        }

        // Deep copy
        const newComp = JSON.parse(JSON.stringify(sourceComp));

        // Order는 단순 복제 (그룹 범위 로직은 updateComp 등에서 처리됨, 여기선 값만 복사)

        setGui({
            ...gui,
            components: {
                ...gui.components,
                [newId]: newComp
            }
        });
        setSelectedId(newId);
    };

    const renameComponent = (id: string) => {
        const newId = prompt("새로운 컴포넌트 ID를 입력하세요:", id);
        if (newId === null) return; // 취소
        if (!newId.trim()) {
            alert("유효한 ID를 입력해주세요.");
            return;
        }
        if (newId === id) return; // 변경 없음
        if (gui.components && gui.components[newId]) {
            alert("이미 존재하는 ID입니다.");
            return;
        }

        if (!gui.components) return;

        // 키 순서 보장을 위해 새로운 객체 생성
        const newComponents: Record<string, GuiComponentDto> = {};
        Object.keys(gui.components).forEach(key => {
            if (key === id) {
                newComponents[newId] = gui.components![key];
            } else {
                newComponents[key] = gui.components![key];
            }
        });

        // 텍스트 속성이 ID와 같았다면 함께 업데이트 (선택 사항)
        const renamedComp = newComponents[newId];
        if (renamedComp.text === id && renamedComp.type !== 'button') {
            renamedComp.text = newId;
        }

        setGui({ ...gui, components: newComponents });
        if (selectedId === id) setSelectedId(newId);
    };

    const updateComp = (field: keyof GuiComponentDto, value: any) => {
        if (!selectedId || !gui.components) return;
        const comp = gui.components[selectedId];
        if (!comp) return;

        const newComp = { ...comp };
        if (value === '' || value === null || value === undefined) {
            delete newComp[field];
        } else {
            // @ts-ignore
            newComp[field] = value;
        }

        setGui({
            ...gui,
            components: {
                ...gui.components,
                [selectedId]: newComp
            }
        });
    };

    const updateMeta = (field: string, value: any) => {
        const newMeta = { ...gui.meta };
        if (value === '' || value === null || value === undefined) {
            // @ts-ignore
            delete newMeta[field];
        } else {
            // @ts-ignore
            newMeta[field] = value;
        }

        setGui({
            ...gui,
            meta: newMeta
        });
    };

    const updateRootLayout = (field: string, value: number) => {
        setGui({
            ...gui,
            layout: { ...gui.layout, [field]: value }
        });
    };

    const updateLayout = (field: keyof GuiLayout, value: string) => {
        if (!selectedId || !gui.components) return;
        const comp = gui.components[selectedId];

        const newLayout = { ...comp.layout };
        if (value === '') {
            delete newLayout[field];
        } else {
            // Clamping Validation
            const numVal = parseInt(value, 10);
            if (!isNaN(numVal) && !value.toString().endsWith('%')) {
                const rootW = gui.layout?.width || 1100;
                const rootH = gui.layout?.height || 700;
                const currentX = parseInt(newLayout.x || '0', 10);
                const currentY = parseInt(newLayout.y || '0', 10);
                const currentW = parseInt(newLayout.w || '200', 10);
                const currentH = parseInt(newLayout.h || '50', 10);

                let clampedVal = numVal;

                if (field === 'x') {
                    // x range: 0 ~ rootW - w
                    clampedVal = Math.max(0, Math.min(numVal, rootW - currentW));
                } else if (field === 'y') {
                    // y range: 0 ~ rootH - h
                    clampedVal = Math.max(0, Math.min(numVal, rootH - currentH));
                } else if (field === 'w') {
                    // w range: 0 ~ rootW - x
                    clampedVal = Math.max(0, Math.min(numVal, rootW - currentX));
                } else if (field === 'h') {
                    // h range: 0 ~ rootH - y
                    clampedVal = Math.max(0, Math.min(numVal, rootH - currentY));
                }
                newLayout[field] = clampedVal.toString();
            } else {
                newLayout[field] = value;
            }
        }

        setGui({
            ...gui,
            components: {
                ...gui.components,
                [selectedId]: {
                    ...comp,
                    layout: newLayout
                }
            }
        });
    };

    const updateStyle = (field: keyof GuiStyle, value: any) => {
        if (!selectedId || !gui.components) return;
        const comp = gui.components[selectedId];
        const currentStyle = { ...comp.style };

        // fontId와 fontFamily는 빈 문자열도 유효값으로 처리 (입력창 활성화 상태 유지를 위해)
        if ((value === '' && field !== 'fontId' && field !== 'fontFamily') || value === null || value === undefined || (typeof value === 'number' && isNaN(value))) {
            // @ts-ignore
            delete currentStyle[field];
        } else {
            // @ts-ignore
            currentStyle[field] = value;
        }

        let newComp = { ...comp, style: currentStyle };

        // Auto Hover Logic: If hover is enabled, remove onHover/onHoverExit events
        if (field === 'hover' && value === true) {
            const newEvents = { ...newComp.events };
            delete newEvents.onHover;
            delete newEvents.onHoverExit;
            newComp = { ...newComp, events: newEvents };
        }

        setGui({
            ...gui,
            components: {
                ...gui.components,
                [selectedId]: newComp
            }
        });
    };

    const updateAppear = (field: string, value: any) => {
        if (!selectedId || !gui.components) return;
        const comp = gui.components[selectedId];

        // type이 'none'이면 appear 객체 삭제
        if (field === 'type' && value === 'none') {
            const newComp = { ...comp };
            delete newComp.appear;
            setGui({ ...gui, components: { ...gui.components, [selectedId]: newComp } });
            return;
        }

        const currentAppear = comp.appear ? { ...comp.appear } : {};

        // 첫 생성 시 기본값
        if (!currentAppear.type) {
            currentAppear.type = 'fade';
            currentAppear.durationMs = 300;
            currentAppear.delayMs = 0;
        }

        // @ts-ignore
        currentAppear[field] = value;

        // 슬라이드가 아니면 direction 제거
        if (currentAppear.type !== 'slide') {
            delete currentAppear.direction;
        } else if (!currentAppear.direction && field === 'type' && value === 'slide') {
            // 슬라이드로 변경 시 direction 기본값
            currentAppear.direction = 'left';
        }

        setGui({
            ...gui,
            components: {
                ...gui.components,
                [selectedId]: {
                    ...comp,
                    appear: currentAppear
                }
            }
        });
    };

    const handleStyleModeChange = (mode: 'color' | 'image') => {
        setStyleMode(mode);
        if (!selectedId || !gui.components) return;

        const comp = gui.components[selectedId];
        const currentStyle = { ...comp.style };

        if (mode === 'color') {
            delete currentStyle.image;
            delete currentStyle.imageFit;
        } else {
            delete currentStyle.background;
            delete currentStyle.color;
            delete currentStyle.fontSize;
            // 이미지 모드 진입 시 imageFit 기본값 설정
            if (!currentStyle.imageFit) {
                currentStyle.imageFit = 'cover';
            }
        }

        setGui({
            ...gui,
            components: {
                ...gui.components,
                [selectedId]: {
                    ...comp,
                    style: currentStyle
                }
            }
        });
    };

    // 이벤트 내 특정 액션 업데이트
    const updateEventAction = (eventType: 'onClick' | 'onHover' | 'onHoverExit', index: number, field: keyof GuiAction | 'params.key', value: any) => {
        if (!selectedId || !gui.components) return;
        const comp = gui.components[selectedId];
        const currentActions = comp.events?.[eventType] || [];
        const newActions = [...currentActions];

        if (!newActions[index]) return;

        // params 내부 업데이트 처리
        if (field === 'action') {
            // 액션 타입 변경 시 params 초기화
            const newActionType = value as string;
            let initialParams: any = {};

            if (newActionType === 'setVisibility') {
                initialParams = { visible: 'true' };
            } else if (newActionType === 'setEnabled') {
                initialParams = { enabled: 'true' };
            } else if (newActionType === 'callLauncherFunction') {
                // 기본값 설정 (필요 시)
            }

            newActions[index] = { ...newActions[index], action: newActionType, params: initialParams };
        } else if (field === 'params.key') {
            // value expects { key: string, val: string }
            const currentParams = newActions[index].params || {};
            newActions[index] = {
                ...newActions[index],
                params: { ...currentParams, [value.key]: value.val }
            };
        } else if (field === 'params') {
            // params 전체 교체
            newActions[index] = { ...newActions[index], params: value };
        } else {
            // 일반 필드 업데이트
            newActions[index] = { ...newActions[index], [field]: value };
        }

        const newEvents = { ...comp.events, [eventType]: newActions };

        setGui({
            ...gui,
            components: {
                ...gui.components,
                [selectedId]: { ...comp, events: newEvents }
            }
        });
    };

    // 타겟 업데이트 로직 (MultiSelect 용)
    const updateEventActionTargets = (eventType: 'onClick' | 'onHover' | 'onHoverExit', index: number, selectedValues: string[]) => {
        if (!selectedId || !gui.components) return;
        const comp = gui.components[selectedId];
        const currentActions = comp.events?.[eventType] || [];
        const newActions = [...currentActions];

        if (!newActions[index]) return;

        // 그룹과 개별 타겟 분리
        const groups = selectedValues.filter(v => TARGET_GROUPS.includes(v));
        const targets = selectedValues.filter(v => !TARGET_GROUPS.includes(v));

        // 로직: 가장 마지막에 선택된 그룹을 우선시하거나, 그룹이 있으면 targetGroup에 할당.
        // 요구사항: 중복 선택 가능.
        // 기존 구조: targetGroup (string) | target (string[])
        // 변경된 구조 지원: targetGroup은 단일 문자열이므로, 여러 그룹 선택 시 마지막 그룹만 적용하거나 제약 필요.
        // 여기서는 "마지막으로 선택된 그룹"을 유효 그룹으로 처리하고, 나머지는 타겟 리스트로 처리.
        // 하지만 그룹과 컴포넌트가 섞일 수 있는 구조라면, targetGroup 필드는 하나만 가질 수 있음.

        // 전략: 
        // 1. 선택된 값 중 그룹이 있다면 마지막 그룹을 `targetGroup`으로 설정.
        // 2. 선택된 값 중 컴포넌트 ID들은 `target` 배열로 설정.
        // 3. 만약 사용자가 그룹을 여러개 선택했다면? -> 현재 스키마상 targetGroup은 string이므로 하나만 가능.
        //    (UI에서 이를 인지시키거나 마지막 것만 적용)

        const lastGroup = groups.length > 0 ? groups[groups.length - 1] : undefined;

        if (lastGroup) {
            newActions[index].targetGroup = lastGroup;
        } else {
            delete newActions[index].targetGroup;
        }

        if (targets.length > 0) {
            newActions[index].target = targets;
        } else {
            delete newActions[index].target;
        }

        const newEvents = { ...comp.events, [eventType]: newActions };
        setGui({
            ...gui,
            components: {
                ...gui.components,
                [selectedId]: { ...comp, events: newEvents }
            }
        });
    };



    // 애니메이션 관리 헬퍼
    const addAnimation = () => {
        if (!selectedId || !gui.components) return;
        const comp = gui.components[selectedId];
        const currentAnims = comp.animations || {};

        let idx = 1;
        while (currentAnims[`anim_${idx}`]) idx++;
        const newName = `anim_${idx}`;

        const newAnims = {
            ...currentAnims,
            [newName]: {
                style: { background: '#ffffff' }
            }
        };

        const newComp = { ...comp, animations: newAnims };
        setGui({ ...gui, components: { ...gui.components, [selectedId]: newComp } });
    };

    const removeAnimation = (name: string) => {
        if (!selectedId || !gui.components) return;
        const comp = gui.components[selectedId];
        const newAnims = { ...comp.animations };
        delete newAnims[name];

        const newComp = { ...comp, animations: newAnims };
        setGui({ ...gui, components: { ...gui.components, [selectedId]: newComp } });
    };

    const updateAnimationName = (oldName: string, newName: string) => {
        if (!selectedId || !gui.components || !newName.trim()) return;
        const comp = gui.components[selectedId];
        const newAnims = { ...comp.animations };

        if (newAnims[newName]) {
            alert("이미 존재하는 이름입니다.");
            return;
        }

        const animData = newAnims[oldName];
        delete newAnims[oldName];
        newAnims[newName] = animData;

        const newComp = { ...comp, animations: newAnims };
        setGui({ ...gui, components: { ...gui.components, [selectedId]: newComp } });
    };

    const updateAnimationStyle = (animName: string, field: keyof GuiStyle, value: any) => {
        if (!selectedId || !gui.components) return;
        const comp = gui.components[selectedId];
        const anim = comp.animations?.[animName];
        if (!anim) return;

        // --- Type Validation Logic ---
        const type = comp.type;
        let isAllowed = true;

        if (type === 'image') {
            // Image: Allow only image-related props (and generic logic if needed, but per plan: remove text/bg/radius/opacity)
            if (['color', 'fontSize', 'fontWeight', 'underline', 'strike', 'fontId', 'fontFamily', 'background', 'radius', 'stroke'].includes(field)) {
                isAllowed = false;
            }
        } else if (type === 'label') {
            // Label: Allow text/bg/radius/stroke/opacity. Block image.
            if (['image', 'imageFit'].includes(field)) isAllowed = false;
        } else if (type === 'bar') {
            // Bar: Block text/image/opacity/stroke.
            if (['text', 'fontSize', 'fontWeight', 'fontId', 'fontFamily', 'image', 'imageFit', 'underline', 'strike', 'stroke'].includes(field)) isAllowed = false;
            // Variant specific
            if (comp.variant === 'circular') {
                if (field === 'radius') isAllowed = false;
            }
        } else if (type === 'panel') {
            // Panel: Block text
            if (field === 'text') isAllowed = false;
        }

        if (!isAllowed) return;
        // -----------------------------

        const newStyle = { ...anim.style, [field]: value };
        if (value === '' || value === undefined) delete newStyle[field]; // @ts-ignore

        const newAnims = {
            ...comp.animations,
            [animName]: { ...anim, style: newStyle }
        };

        setGui({ ...gui, components: { ...gui.components, [selectedId]: { ...comp, animations: newAnims } } });
    };

    const updateAnimationLayout = (animName: string, field: keyof GuiLayout, value: string) => {
        if (!selectedId || !gui.components) return;
        const comp = gui.components[selectedId];
        const anim = comp.animations?.[animName];
        if (!anim) return;

        const curStyle = anim.style || {};
        const curLayout = curStyle.layout || {};
        const newLayout = { ...curLayout, [field]: value };
        if (value === '') delete newLayout[field]; // @ts-ignore

        const newStyle = { ...curStyle, layout: newLayout };

        const newAnims = {
            ...comp.animations,
            [animName]: { ...anim, style: newStyle }
        };
        setGui({ ...gui, components: { ...gui.components, [selectedId]: { ...comp, animations: newAnims } } });
    };

    const updateAnimationTransition = (animName: string, targetProp: 'background' | 'layout', field: 'type' | 'duration', value: any) => {
        if (!selectedId || !gui.components) return;
        const comp = gui.components[selectedId];
        const anim = comp.animations?.[animName];
        if (!anim) return;

        const curTrans = anim.transitions || {};
        const targetTrans = curTrans[targetProp] || { type: 'instant', duration: 0 };

        let newTargetTrans = { ...targetTrans };

        if (field === 'type') {
            newTargetTrans.type = value;
        } else if (field === 'duration') {
            newTargetTrans.duration = parseInt(value) || 0;
        }

        // 기존 transitions 복사 후 허용되지 않는 키(opacity 등) 제거 및 새 값 적용
        const newTransitions: Record<string, GuiTransition> = { ...curTrans };

        // 확실한 정화를 위해 background와 layout 외의 키는 모두 제거
        const allowedKeys = ['background', 'layout'];
        Object.keys(newTransitions).forEach(key => {
            if (!allowedKeys.includes(key)) {
                // @ts-ignore
                delete newTransitions[key];
            }
        });

        // 즉시(instant)일 경우 JSON에서 해당 항목 제거
        if (newTargetTrans.type === 'instant') {
            // @ts-ignore
            delete newTransitions[targetProp];
        } else {
            // @ts-ignore
            newTransitions[targetProp] = newTargetTrans;
        }

        // transitions 객체가 비어있으면 아예 제거
        const newAnims = {
            ...comp.animations,
            [animName]: {
                ...anim,
                transitions: Object.keys(newTransitions).length > 0 ? newTransitions : undefined
            }
        };

        // transitions가 undefined가 되면 해당 키 제거
        if (!newAnims[animName].transitions) {
            delete newAnims[animName].transitions;
        }

        setGui({ ...gui, components: { ...gui.components, [selectedId]: { ...comp, animations: newAnims } } });
    };

    const addEventAction = (eventType: 'onClick' | 'onHover' | 'onHoverExit') => {
        if (!selectedId || !gui.components) return;
        const comp = gui.components[selectedId];
        const currentActions = comp.events?.[eventType] || [];

        // 기본 액션 추가
        const newAction: GuiAction = { action: 'setVisibility', params: { visible: 'true' } };
        const newActions = [...currentActions, newAction];

        const newEvents = { ...comp.events, [eventType]: newActions };
        setGui({
            ...gui,
            components: {
                ...gui.components,
                [selectedId]: { ...comp, events: newEvents }
            }
        });
    };

    const removeEventAction = (eventType: 'onClick' | 'onHover' | 'onHoverExit', index: number) => {
        if (!selectedId || !gui.components) return;
        const comp = gui.components[selectedId];
        const currentActions = comp.events?.[eventType] || [];

        const newActions = currentActions.filter((_, i) => i !== index);
        const newEvents = { ...comp.events, [eventType]: newActions };

        // 빈 배열이면 키 삭제 로직은 복잡해지니 일단 빈 배열 허용하거나 나중에 정리
        if (newActions.length === 0) {
            delete newEvents[eventType];
        }

        setGui({
            ...gui,
            components: {
                ...gui.components,
                [selectedId]: { ...comp, events: newEvents }
            }
        });
    };

    const selectedComp = selectedId && gui.components ? gui.components[selectedId] : null;



    return (
        <div className="flex flex-col h-full bg-gray-800 text-sm overflow-hidden border-r border-gray-700 relative">

            <div className="p-4 bg-gray-900 border-b border-gray-700 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <h2 className="font-bold text-lg text-white">컴포넌트 목록</h2>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setModalMode('import')}
                        className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-3 py-1 rounded flex items-center gap-1 shadow-sm transition-colors"
                        title="JSON 가져오기"
                    >
                        <Upload size={16} />
                    </button>
                    <button
                        onClick={() => { setExportFilename(`${gui.meta?.themeName || 'gui'}.json`); setModalMode('export'); }}
                        className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-3 py-1 rounded flex items-center gap-1 shadow-sm transition-colors"
                        title="JSON 내보내기"
                    >
                        <Download size={16} />
                    </button>
                    <div className="w-px h-6 bg-gray-700 mx-1"></div>
                    <button onClick={() => setIsSettingsOpen(true)} className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-3 py-1 rounded flex items-center gap-1 shadow-sm transition-colors" title="전체 설정">
                        <Settings size={16} />
                    </button>
                    <button onClick={openAddModal} className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded flex items-center gap-1 shadow-md transition-colors">
                        <Plus size={16} /> 추가
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-auto flex">
                <div className="w-1/3 bg-gray-800 border-r border-gray-700 overflow-y-auto">
                    {Object.entries(gui.components || {}).map(([id, comp]) => (
                        <div
                            key={id}
                            onClick={() => setSelectedId(id)}
                            className={`p-3 cursor-pointer border-b border-gray-700 flex justify-between items-center group transition-colors
                ${selectedId === id ? 'bg-blue-900/40 border-l-4 border-l-blue-500' : 'hover:bg-gray-700'}
              `}
                        >
                            <div className="truncate pr-2">
                                <div className={`font-medium ${selectedId === id ? 'text-blue-200' : 'text-gray-300'} flex items-center gap-1`}>
                                    {id}
                                    {COMPONENT_CONSTRAINTS[id]?.lockedFields && COMPONENT_CONSTRAINTS[id].lockedFields.length > 0 && <Lock size={10} className="text-gray-500" />}
                                </div>
                                <div className="text-gray-500 text-xs mt-0.5 uppercase tracking-wider">{comp.type}</div>
                            </div>
                            {!COMPONENT_CONSTRAINTS[id]?.lockedFields.includes('id') && (
                                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); duplicateComponent(id); }}
                                        className="text-gray-600 hover:text-green-400 p-1 rounded hover:bg-gray-600 mr-1"
                                        title="복제"
                                    >
                                        <Copy size={14} />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); renameComponent(id); }}
                                        className="text-gray-600 hover:text-yellow-400 p-1 rounded hover:bg-gray-600 mr-1"
                                        title="ID 수정"
                                    >
                                        <Edit size={14} />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); removeComponent(id); }}
                                        className="text-gray-600 hover:text-red-400 p-1 rounded hover:bg-gray-600"
                                        title="삭제"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                    {Object.keys(gui.components || {}).length === 0 && (
                        <div className="p-8 text-center text-gray-500 italic">
                            아직 컴포넌트가 없습니다.<br />"추가" 버튼을 눌러 시작하세요.
                        </div>
                    )}
                </div>

                <div className="flex-1 bg-gray-800 p-4 overflow-y-auto custom-scrollbar">
                    {selectedComp ? (
                        <div className="space-y-8 animate-in fade-in duration-300">
                            {/* 기본 정보 */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 pb-2 border-b border-gray-700">
                                    <div className="w-2 h-6 bg-blue-500 rounded-full"></div>
                                    <h3 className="text-blue-400 font-bold text-base">기본 정보 (General)</h3>
                                </div>

                                {/* ID & Type */}
                                <div className="grid grid-cols-2 gap-4 bg-gray-900/50 p-3 rounded border border-gray-700">
                                    <div>
                                        <span className="block text-gray-500 text-[10px] font-bold uppercase tracking-wider mb-0.5">ID</span>
                                        <div className="text-white font-mono font-medium truncate" title={selectedId || ''}>{selectedId}</div>
                                    </div>
                                    <div>
                                        <span className="block text-gray-500 text-[10px] font-bold uppercase tracking-wider mb-0.5">타입 (Type)</span>
                                        <div className="text-blue-300 font-mono font-medium uppercase">{selectedComp.type}</div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4">
                                    {/* Group Input */}
                                    <div>
                                        <HelpLabel
                                            label="그룹 (Group)"
                                            description="컴포넌트의 그룹을 정하는것이며 이벤트에서 그룹을통해 다른컴포넌트들을 동시에 제어할수있습니다."
                                        />
                                        <select
                                            value={selectedComp.group || 'main'}
                                            onChange={(e) => {
                                                const newGroup = e.target.value;
                                                // 그룹 변경 시 Order 자동 조정
                                                // 현재 값이 범위 내에 있다면 유지, 아니면 min 값으로 설정
                                                const range = GROUP_RANGES[newGroup] || GROUP_RANGES['main'];
                                                const currentOrder = selectedComp.order || 0;

                                                let newOrder = currentOrder;
                                                if (currentOrder < range.min || currentOrder > range.max) {
                                                    newOrder = range.min;
                                                }

                                                // updateComp 호출 대신 직접 구현 (두 필드 동시 업데이트 필요)
                                                if (selectedId && gui.components) {
                                                    const newComp = { ...selectedComp, group: newGroup, order: newOrder };
                                                    setGui({
                                                        ...gui,
                                                        components: { ...gui.components, [selectedId]: newComp }
                                                    });
                                                }
                                            }}
                                            disabled={selectedId ? COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes('group') : false}
                                            className={`w-full bg-gray-700 text-white p-2.5 rounded border border-gray-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all ${selectedId && COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes('group') ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        >
                                            <option value="bg">Background (10000)</option>
                                            <option value="main">Main (5000~9999)</option>
                                            <option value="setting">Setting (1000~4999)</option>
                                            <option value="loading">Loading (0~999)</option>
                                        </select>
                                    </div>

                                    {/* Order Input */}
                                    <div>
                                        <HelpLabel
                                            label="순서 (Order)"
                                            description={`컴포넌트가 배치되는 순서(Z-Index)입니다.\n'낮은 값'이 가장 '앞'으로 옵니다 (Lower=Front).\n\n- Loading: 0 ~ 999 (로딩/최상단)\n- Setting: 1000 ~ 4999 (설정)\n- Main: 5000 ~ 9999 (메인)\n- BG: 10000 (배경/최하단)`}
                                        />
                                        <input
                                            type="number"
                                            min={GROUP_RANGES[selectedComp.group || 'main']?.min || 0}
                                            max={GROUP_RANGES[selectedComp.group || 'main']?.max || 9999}
                                            className="w-full bg-gray-700 text-white p-2.5 rounded border border-gray-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                                            value={selectedComp.order ?? 0}
                                            onChange={(e) => {
                                                // 입력 중에는 제한 없이 업데이트
                                                let val = parseInt(e.target.value) || 0;
                                                updateComp('order', val);
                                            }}
                                            onBlur={(e) => {
                                                // 입력 완료 시점에 범위 제한
                                                const range = GROUP_RANGES[selectedComp.group || 'main'] || GROUP_RANGES['main'];
                                                let val = parseInt(e.target.value) || 0;
                                                val = Math.max(range.min, Math.min(val, range.max));
                                                updateComp('order', val);
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    const range = GROUP_RANGES[selectedComp.group || 'main'] || GROUP_RANGES['main'];
                                                    const target = e.currentTarget as HTMLInputElement;
                                                    let val = parseInt(target.value) || 0;
                                                    val = Math.max(range.min, Math.min(val, range.max));
                                                    updateComp('order', val);
                                                    target.blur();
                                                }
                                            }}
                                            placeholder={`${GROUP_RANGES[selectedComp.group || 'main']?.min || 0} ~ ${GROUP_RANGES[selectedComp.group || 'main']?.max || 999}`}
                                        />
                                    </div>

                                    {/* Variant Selector for Bar */}
                                    {selectedComp.type === 'bar' && (
                                        <div>
                                            <label className="block text-gray-400 mb-1.5 text-xs font-semibold uppercase">변형 (Variant)</label>
                                            <select
                                                className="w-full bg-gray-700 text-white p-2.5 rounded border border-gray-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                                                value={selectedComp.variant || ''}
                                                onChange={(e) => updateComp('variant', e.target.value)}
                                            >
                                                <option value="">기본 (Default)</option>
                                                <option value="circular">원형 (Circular)</option>
                                            </select>
                                        </div>
                                    )}

                                    {/* Text Content (Exclude for panel, image, bar, spinner) */}
                                    {!['panel', 'image', 'bar', 'spinner'].includes(selectedComp.type) && (
                                        <div>
                                            <label className="block text-gray-400 mb-1.5 text-xs font-semibold uppercase">텍스트 내용</label>
                                            <input
                                                type="text"
                                                className="w-full bg-gray-700 text-white p-2.5 rounded border border-gray-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                                                value={selectedComp.text || ''}
                                                onChange={(e) => updateComp('text', e.target.value)}
                                                placeholder="텍스트 입력..."
                                            />
                                        </div>
                                    )}

                                    {/* Flags */}
                                    <div className="flex gap-6 pt-2">
                                        <label className="flex items-center gap-2 cursor-pointer select-none group">
                                            <input
                                                type="checkbox"
                                                className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500 focus:ring-offset-gray-800"
                                                checked={selectedComp.visible !== false}
                                                onChange={(e) => updateComp('visible', e.target.checked)}
                                            />
                                            <span className="text-gray-300 group-hover:text-white text-sm transition-colors">보이기 (Visible)</span>
                                            <HelpIcon description={`화면에 컴포넌트를 표시할지 설정합니다.\n\n체크 해제 시 컴포넌트는 존재하지만 화면에는 나타나지 않습니다(Hidden).\n\n* 초기 설정값이며, 추후 이벤트를 통해 동적으로 제어할 수 있습니다.`} />
                                        </label>

                                        {/* Enabled (Exclude for panel) */}
                                        {selectedComp.type !== 'panel' && (
                                            <label className="flex items-center gap-2 cursor-pointer select-none group">
                                                <input
                                                    type="checkbox"
                                                    className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500 focus:ring-offset-gray-800"
                                                    checked={selectedComp.enabled !== false}
                                                    onChange={(e) => updateComp('enabled', e.target.checked)}
                                                />
                                                <span className="text-gray-300 group-hover:text-white text-sm transition-colors">활성화 (Enabled)</span>
                                                <HelpIcon description={`컴포넌트의 기능 동작 여부를 결정합니다.\n\n비활성화(체크 해제) 시 클릭, 호버 이벤트 등 사용자와의 상호작용이 차단됩니다. (숨겨지지는 않습니다)\n\n* 초기 설정값이며, 추후 이벤트를 통해 변경할 수 있습니다.`} />
                                            </label>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* 레이아웃 */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 pb-2 border-b border-gray-700">
                                    <div className="w-2 h-6 bg-green-500 rounded-full"></div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-green-400 font-bold text-base">레이아웃 (Layout)</h3>
                                        <HelpIcon description="컴포넌트의 위치와 크기를 조절할수있습니다" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <LayoutInput
                                        label="X 좌표"
                                        description="컴포넌트의 가로위치입니다"
                                        value={selectedComp.layout?.x || '0'}
                                        onChange={(val) => updateLayout('x', val)}
                                        axis="x"
                                        limit={gui.layout?.width || 1000}
                                    />
                                    <LayoutInput
                                        label="Y 좌표"
                                        description="컴포넌트의 세로위치입니다"
                                        value={selectedComp.layout?.y || '0'}
                                        onChange={(val) => updateLayout('y', val)}
                                        axis="y"
                                        limit={gui.layout?.height || 1000}
                                    />
                                    <LayoutInput
                                        label="너비 (Width)"
                                        description="컴포넌트의 가로크기입니다"
                                        value={selectedComp.layout?.w || '0'}
                                        onChange={(val) => updateLayout('w', val)}
                                        limit={gui.layout?.width || 1000}
                                        allowAuto={true}
                                    />
                                    <LayoutInput
                                        label="높이 (Height)"
                                        description="컴포넌트의 세로크기입니다"
                                        value={selectedComp.layout?.h || '0'}
                                        onChange={(val) => updateLayout('h', val)}
                                        limit={gui.layout?.height || 1000}
                                        allowAuto={true}
                                    />
                                </div>

                                {/* 스피너 전용 옵션 (Spinner Options) */}
                                {selectedComp.type === 'spinner' && (
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-2 pb-2 border-b border-gray-700">
                                            <div className="w-2 h-6 bg-teal-500 rounded-full"></div>
                                            <h3 className="text-teal-400 font-bold text-base">스피너 설정 (Spinner Options)</h3>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-gray-400 mb-1.5 text-xs font-semibold uppercase">색상 (Color)</label>
                                                <div className="flex gap-2 h-9">
                                                    <input
                                                        type="color"
                                                        className="w-8 h-full p-0 border-0 bg-transparent cursor-pointer"
                                                        value={selectedComp.meta?.color || '#00FF88'}
                                                        onChange={(e) => {
                                                            const newMeta = { ...selectedComp.meta, color: e.target.value };
                                                            updateComp('meta', newMeta);
                                                        }}
                                                    />
                                                    <input
                                                        type="text"
                                                        className="flex-1 bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-teal-500 outline-none uppercase"
                                                        value={selectedComp.meta?.color || ''}
                                                        onChange={(e) => {
                                                            const newMeta = { ...selectedComp.meta, color: e.target.value };
                                                            updateComp('meta', newMeta);
                                                        }}
                                                        placeholder="#00FF88"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-gray-400 mb-1.5 text-xs font-semibold uppercase">크기 (Size px)</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    className="w-full bg-gray-700 text-white p-2.5 rounded border border-gray-600 focus:border-teal-500 outline-none"
                                                    value={selectedComp.meta?.size || '48'}
                                                    onChange={(e) => {
                                                        const newMeta = { ...selectedComp.meta, size: e.target.value };
                                                        updateComp('meta', newMeta);
                                                    }}
                                                    placeholder="48"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}


                                {/* 등장/퇴장 연출 (Appear) */}

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between pb-2 border-b border-gray-700">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-6 bg-orange-500 rounded-full"></div>
                                            <h3 className="text-orange-400 font-bold text-base">등장 효과 (Appear)</h3>
                                            <HelpIcon description="컴포넌트가 나타날때의 효과입니다" />
                                        </div>
                                        {selectedComp.appear?.type && selectedComp.appear.type !== 'none' && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onPreviewAppear?.(selectedId!, 'appear', selectedComp.appear);
                                                }}
                                                className="p-1 hover:bg-gray-700 rounded text-orange-400 transition-colors"
                                                title="효과 미리보기"
                                            >
                                                <Play size={14} fill="currentColor" />
                                            </button>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        {/* Type Selection */}
                                        <div>
                                            <HelpLabel
                                                label="효과 타입 (Type)"
                                                description={`fade : 컴포넌트가 서서히 나타나고 서서히 사라집니다\nslide : 컴포넌트가 지정한 방향으로 슬라이드되며 나타납니다. 사라질때는 그냥 사라집니다`}
                                            />
                                            <div className="flex bg-gray-700 rounded p-1">
                                                {['none', 'fade', 'slide'].map((t) => (
                                                    <button
                                                        key={t}
                                                        onClick={() => updateAppear('type', t)}
                                                        className={`flex-1 py-1 text-xs rounded transition-colors ${(selectedComp.appear?.type || 'none') === t
                                                            ? 'bg-orange-500 text-white font-bold shadow'
                                                            : 'text-gray-400 hover:text-gray-200'
                                                            }`}
                                                    >
                                                        {t === 'none' ? '없음' : t === 'fade' ? 'Fade' : 'Slide'}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Details (Conditional) */}
                                        {selectedComp.appear?.type && selectedComp.appear.type !== 'none' && (
                                            <div className="bg-gray-700/30 p-3 rounded border border-gray-700 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div>
                                                        <label className="block text-gray-400 mb-1 text-xs font-semibold uppercase">지연 (Delay ms)</label>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-orange-500 outline-none"
                                                            value={selectedComp.appear.delayMs || 0}
                                                            onChange={(e) => updateAppear('delayMs', parseInt(e.target.value) || 0)}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-gray-400 mb-1 text-xs font-semibold uppercase">지속 (Duration ms)</label>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-orange-500 outline-none"
                                                            value={selectedComp.appear.durationMs || 300}
                                                            onChange={(e) => updateAppear('durationMs', parseInt(e.target.value) || 0)}
                                                        />
                                                    </div>
                                                </div>

                                                {selectedComp.appear.type === 'slide' && (
                                                    <div>
                                                        <label className="block text-gray-400 mb-1 text-xs font-semibold uppercase">방향 (Direction)</label>
                                                        <select
                                                            className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-orange-500 outline-none"
                                                            value={selectedComp.appear.direction || 'left'}
                                                            onChange={(e) => updateAppear('direction', e.target.value)}
                                                        >
                                                            <option value="left">왼쪽에서 (Left)</option>
                                                            <option value="right">오른쪽에서 (Right)</option>
                                                            <option value="up">위에서 (Up)</option>
                                                            <option value="down">아래에서 (Down)</option>
                                                        </select>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                            </div>

                            {/* 스타일 - 스피너 제외 */}
                            {selectedComp.type !== 'spinner' && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between pb-2 border-b border-gray-700">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-6 bg-purple-500 rounded-full"></div>
                                            <h3 className="text-purple-400 font-bold text-base">스타일 (Style)</h3>
                                        </div>
                                        {/* 스타일 모드 선택지 (JSON에 저장 안됨) */}
                                        {/* 스타일 모드 선택지 (JSON에 저장 안됨) - 라벨/이미지/바는 모드 선택 불필요 */}
                                        {!['label', 'image', 'bar'].includes(selectedComp.type) && (
                                            <select
                                                className="bg-gray-700 text-white text-xs p-1 rounded border border-gray-600 focus:border-purple-500 outline-none"
                                                value={styleMode}
                                                onChange={(e) => handleStyleModeChange(e.target.value as 'color' | 'image')}
                                            >
                                                <option value="color">색상 (Color)</option>
                                                <option value="image">이미지 (Image)</option>
                                            </select>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        {/* 공통 속성: 꼭짓점 라운드 (이미지/바 제외) & 투명도 & 테두리(원형바) */}
                                        {selectedComp.type !== 'image' && selectedComp.type !== 'bar' && (
                                            <div>
                                                <label className="block text-gray-400 mb-1.5 text-xs font-semibold uppercase">꼭짓점 라운드</label>
                                                <input type="number" min="0" className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-purple-500 outline-none"
                                                    value={selectedComp.style?.radius || ''} onChange={(e) => updateStyle('radius', Math.max(0, parseInt(e.target.value) || 0))} />
                                            </div>
                                        )}
                                        {selectedComp.type === 'bar' && selectedComp.variant === 'circular' && (
                                            <div>
                                                <label className="block text-gray-400 mb-1.5 text-xs font-semibold uppercase">테두리 두께 (Stroke)</label>
                                                <input type="number" min="0" className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-purple-500 outline-none"
                                                    value={selectedComp.style?.stroke || ''} onChange={(e) => updateStyle('stroke', Math.max(0, parseInt(e.target.value) || 0))} />
                                            </div>
                                        )}
                                        {selectedComp.type !== 'bar' && selectedComp.type !== 'image' && (
                                            <div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Auto Hover Checkbox - 버튼만 지원 */}
                                    {selectedComp.type === 'button' && (
                                        <div className="pt-2 border-t border-gray-700">
                                            <label className="flex items-center gap-2 cursor-pointer select-none group">
                                                <input
                                                    type="checkbox"
                                                    className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-purple-500 focus:ring-purple-500 focus:ring-offset-gray-800"
                                                    checked={selectedComp.style?.hover || false}
                                                    onChange={(e) => updateStyle('hover', e.target.checked)}
                                                />
                                                <span className="text-gray-300 group-hover:text-white text-xs font-bold transition-colors">자동 Hover 효과 (Automatic Hover)</span>
                                                <HelpIcon description={`체크 시 Hover 효과가 자동으로 적용됩니다.\n\n* 주의: 이 기능을 켜면 기존의 수동 Hover 이벤트(onHover, onHoverExit) 설정은 제거되고 비활성화됩니다.`} />
                                            </label>
                                        </div>
                                    )}


                                    {/* 모드별 조건부 렌더링 (이미지 타입은 항상 이미지 모드, 바는 항상 컬러 모드) */}
                                    {((styleMode === 'color' && selectedComp.type !== 'image') || selectedComp.type === 'bar') ? (
                                        <div>
                                            <div className="flex items-center justify-between mb-1.5">
                                                <label className="text-gray-400 text-xs font-semibold uppercase">배경 색상 (Background)</label>
                                                {/* 투명 체크박스 추가 */}
                                                <label className="flex items-center gap-1.5 cursor-pointer select-none group">
                                                    <input
                                                        type="checkbox"
                                                        className="w-3.5 h-3.5 rounded border-gray-600 bg-gray-700 text-purple-500 focus:ring-purple-500 focus:ring-offset-gray-800"
                                                        checked={selectedComp.style?.background === undefined}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                // 투명 체크 -> background 삭제 (undefined로 설정하여 updateStyle에서 삭제 유도)
                                                                updateStyle('background', undefined);
                                                            } else {
                                                                // 투명 해제 -> 기본값 복원
                                                                updateStyle('background', '#333333');
                                                            }
                                                        }}
                                                    />
                                                    <span className={`text-[10px] ${selectedComp.style?.background === undefined ? 'text-purple-400 font-bold' : 'text-gray-500 group-hover:text-gray-300'}`}>투명 (Transparent)</span>
                                                </label>
                                            </div>
                                            <div className="flex gap-2 h-8">
                                                <input
                                                    type="color"
                                                    className={`w-8 h-full p-0 border-0 bg-transparent cursor-pointer ${selectedComp.style?.background === undefined ? 'opacity-30 cursor-not-allowed' : ''}`}
                                                    value={selectedComp.style?.background || '#000000'}
                                                    onChange={(e) => updateStyle('background', e.target.value)}
                                                    disabled={selectedComp.style?.background === undefined}
                                                />
                                                <input
                                                    type="text"
                                                    className={`flex-1 bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-purple-500 outline-none uppercase ${selectedComp.style?.background === undefined ? 'opacity-50 text-gray-500 cursor-not-allowed' : ''}`}
                                                    value={selectedComp.style?.background || 'TRANSPARENT'}
                                                    onChange={(e) => updateStyle('background', e.target.value)}
                                                    placeholder="#333333"
                                                    disabled={selectedComp.style?.background === undefined}
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="space-y-3">
                                                <div>
                                                    <label className="block text-gray-400 mb-1.5 text-xs font-semibold uppercase">이미지 경로 (Image Source)</label>
                                                    <ImageUploadInput
                                                        value={selectedComp.style?.image || ''}
                                                        onChange={(val) => updateStyle('image', val)}
                                                        onUpload={onImageUpload}
                                                        placeholder="이미지 경로 / 에셋 이름"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-gray-400 mb-1.5 text-xs font-semibold uppercase">이미지 맞춤 (Image Fit)</label>
                                                    <select
                                                        className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-purple-500 outline-none"
                                                        value={selectedComp.style?.imageFit || 'cover'}
                                                        onChange={(e) => updateStyle('imageFit', e.target.value)}
                                                    >
                                                        <option value="cover">꽉 채우기 (Cover)</option>
                                                        <option value="contain">비율 유지 (Contain)</option>
                                                        <option value="stretch">늘리기 (Stretch)</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {selectedComp.type !== 'panel' && selectedComp.type !== 'image' && (
                                        <div className="border-t border-gray-700 pt-4 mt-4 space-y-4">
                                            <div className="space-y-3">
                                                {/* 글자 색상 (바는 진행/전경 색상) */}
                                                <div>
                                                    <label className="block text-gray-400 mb-1.5 text-xs font-semibold uppercase">
                                                        {selectedComp.type === 'bar' ? '진행/전경 색상 (Color)' : '글자 색상 (Text Color)'}
                                                    </label>
                                                    <div className="flex gap-2 h-8">
                                                        <input
                                                            type="color"
                                                            className="w-8 h-full p-0 border-0 bg-transparent cursor-pointer"
                                                            value={selectedComp.style?.color || '#ffffff'}
                                                            onChange={(e) => updateStyle('color', e.target.value)}
                                                        />
                                                        <input
                                                            type="text"
                                                            className="flex-1 bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-purple-500 outline-none uppercase"
                                                            value={selectedComp.style?.color || ''}
                                                            onChange={(e) => updateStyle('color', e.target.value)}
                                                            placeholder="#FFFFFF"
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* 폰트 설정 (바는 텍스트 미지원) */}
                                            {selectedComp.type !== 'bar' && (
                                                <div className="flex gap-3">
                                                    <div className="flex-[7]">
                                                        <div className="flex items-center gap-1 mb-1.5 relative">
                                                            <label className="text-gray-400 text-xs font-semibold uppercase">폰트 (Font)</label>
                                                            <button
                                                                onClick={() => setIsFontInfoOpen(!isFontInfoOpen)}
                                                                className="text-gray-400 hover:text-white cursor-pointer"
                                                                title="폰트 설정 도움말"
                                                            >
                                                                ⓘ
                                                            </button>
                                                            {isFontInfoOpen && (
                                                                <div className="absolute left-0 top-6 w-48 bg-black bg-opacity-90 text-white text-xs p-2 rounded shadow-lg z-10 border border-gray-600">
                                                                    미리보기 창에서는 폰트가 바뀌지 않습니다. (폰트파일 없음 이슈)
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <select
                                                                className="w-[90px] bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-purple-500 outline-none cursor-pointer text-sm"
                                                                value={selectedComp.style?.fontId !== undefined ? 'id' : (selectedComp.style?.fontFamily !== undefined ? 'system' : 'none')}
                                                                onChange={(e) => {
                                                                    const mode = e.target.value;
                                                                    if (!selectedId || !gui.components) return;
                                                                    const comp = gui.components[selectedId];
                                                                    const newStyle = { ...comp.style };

                                                                    if (mode === 'id') {
                                                                        delete newStyle.fontFamily;
                                                                        newStyle.fontId = '';
                                                                    } else if (mode === 'system') {
                                                                        delete newStyle.fontId;
                                                                        newStyle.fontFamily = '';
                                                                    } else {
                                                                        delete newStyle.fontId;
                                                                        delete newStyle.fontFamily;
                                                                    }

                                                                    setGui({
                                                                        ...gui,
                                                                        components: {
                                                                            ...gui.components,
                                                                            [selectedId]: {
                                                                                ...comp,
                                                                                style: newStyle
                                                                            }
                                                                        }
                                                                    });
                                                                }}
                                                            >
                                                                <option value="none">None</option>
                                                                <option value="id">ID</option>
                                                                <option value="system">System</option>
                                                            </select>
                                                            {selectedComp.style?.fontId !== undefined ? (
                                                                <input
                                                                    type="text"
                                                                    className="flex-1 bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-purple-500 outline-none"
                                                                    value={selectedComp.style.fontId || ''}
                                                                    onChange={(e) => updateStyle('fontId', e.target.value)}
                                                                    placeholder="폰트파일 이름을 적어주세요"
                                                                />
                                                            ) : selectedComp.style?.fontFamily !== undefined ? (
                                                                <input
                                                                    type="text"
                                                                    className="flex-1 bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-purple-500 outline-none"
                                                                    value={selectedComp.style?.fontFamily || ''}
                                                                    onChange={(e) => updateStyle('fontFamily', e.target.value)}
                                                                    placeholder="윈도우 기본폰트의 폰트명을 입력해주세요"
                                                                />
                                                            ) : (
                                                                <input
                                                                    type="text"
                                                                    className="flex-1 bg-gray-800 text-gray-500 p-2 rounded border border-gray-700 outline-none cursor-not-allowed"
                                                                    disabled
                                                                    placeholder="폰트 설정 없음"
                                                                />
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex-[3]">
                                                        <label className="block text-gray-400 mb-1.5 text-xs font-semibold uppercase truncate">크기 (Size)</label>
                                                        <input
                                                            type="number"
                                                            className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-purple-500 outline-none"
                                                            value={selectedComp.style?.fontSize || ''}
                                                            onChange={(e) => updateStyle('fontSize', parseFloat(e.target.value) || 14)}
                                                            placeholder="14"
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            {/* 텍스트 꾸미기 - 바는 미지원 */}
                                            {selectedComp.type !== 'bar' && (
                                                <div className="flex gap-6 border-t border-gray-700 pt-3">
                                                    <label className="flex items-center gap-2 cursor-pointer select-none group">
                                                        <input
                                                            type="checkbox"
                                                            className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-purple-500 focus:ring-purple-500 focus:ring-offset-gray-800"
                                                            checked={selectedComp.style?.fontWeight === 'bold'}
                                                            onChange={(e) => updateStyle('fontWeight', e.target.checked ? 'bold' : 'normal')}
                                                        />
                                                        <span className="text-gray-300 group-hover:text-white text-sm transition-colors font-bold">Bold</span>
                                                    </label>

                                                    <label className="flex items-center gap-2 cursor-pointer select-none group">
                                                        <input
                                                            type="checkbox"
                                                            className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-purple-500 focus:ring-purple-500 focus:ring-offset-gray-800"
                                                            checked={!!selectedComp.style?.underline}
                                                            onChange={(e) => updateStyle('underline', e.target.checked)}
                                                        />
                                                        <span className="text-gray-300 group-hover:text-white text-sm transition-colors underline">Underline</span>
                                                    </label>

                                                    <label className="flex items-center gap-2 cursor-pointer select-none group">
                                                        <input
                                                            type="checkbox"
                                                            className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-purple-500 focus:ring-purple-500 focus:ring-offset-gray-800"
                                                            checked={!!selectedComp.style?.strike}
                                                            onChange={(e) => updateStyle('strike', e.target.checked)}
                                                        />
                                                        <span className="text-gray-300 group-hover:text-white text-sm transition-colors line-through">Strike</span>
                                                    </label>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                </div>
                            )}


                            {/* 이벤트 (Events) - 버튼만 지원 */}
                            {selectedComp.type === 'button' && (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 pb-2 border-b border-gray-700">
                                        <div className="w-2 h-6 bg-yellow-500 rounded-full"></div>
                                        <h3 className="text-yellow-400 font-bold text-base">이벤트 (Events)</h3>
                                        <HelpIcon description={`클릭 : 컴포넌트를 클릭할때 실행되는 옵션입니다 id 또는 group 를 지정하고 행동을 전환할수있습니다\n호버진입 : 마우스가 컴포넌트위로 올라갈때 발생하는 이벤트입니다 \n호버해제 : 마우스가 컴포넌트를 빠져나갈때 발생하는 이벤트입니다`} />
                                    </div>

                                    {/* Event Type Tabs */}
                                    <div className="flex p-1 bg-gray-900 rounded-lg select-none">
                                        <button
                                            onClick={() => setActiveEventType('onClick')}
                                            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${activeEventType === 'onClick'
                                                ? 'bg-yellow-500 text-black shadow'
                                                : 'text-gray-400 hover:text-gray-200'
                                                }`}
                                        >
                                            클릭 (Click)
                                        </button>
                                        <button
                                            onClick={() => setActiveEventType('onHover')}
                                            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${activeEventType === 'onHover'
                                                ? 'bg-yellow-500 text-black shadow'
                                                : 'text-gray-400 hover:text-gray-200'
                                                }`}
                                        >
                                            호버 진입 (Hover)
                                        </button>
                                        <button
                                            onClick={() => setActiveEventType('onHoverExit')}
                                            className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${activeEventType === 'onHoverExit'
                                                ? 'bg-yellow-500 text-black shadow'
                                                : 'text-gray-400 hover:text-gray-200'
                                                }`}
                                        >
                                            호버 해제 (Exit)
                                        </button>
                                    </div>

                                    {/* Active Event Actions List */}
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <label className="text-gray-400 text-xs font-semibold uppercase">
                                                {activeEventType === 'onClick' && '클릭 시 액션 목록'}
                                                {activeEventType === 'onHover' && '호버 시 액션 목록'}
                                                {activeEventType === 'onHoverExit' && '호버 해제 시 액션 목록'}
                                                {selectedId && COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) && <span className="ml-2 text-red-400 text-[10px] flex items-center gap-1 inline-flex"><Lock size={10} /> 잠김 (Locked)</span>}
                                            </label>
                                            {selectedId && !COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) && (
                                                <button
                                                    onClick={() => addEventAction(activeEventType)}
                                                    className="text-yellow-500 hover:text-yellow-400 text-xs flex items-center gap-1"
                                                >
                                                    <Plus size={12} /> 액션 추가
                                                </button>
                                            )}
                                        </div>

                                        {(() => {
                                            const isHoverEvent = activeEventType === 'onHover' || activeEventType === 'onHoverExit';
                                            const isAutoHoverEnabled = selectedComp.style?.hover === true;
                                            const isDisabled = isHoverEvent && isAutoHoverEnabled;

                                            if (isDisabled) {
                                                return (
                                                    <div className="bg-yellow-500/10 border border-yellow-500/50 rounded p-4 text-center animate-in fade-in duration-300">
                                                        <p className="text-yellow-200 text-sm font-bold mb-1">⚠️ 자동 Hover 효과 활성화됨</p>
                                                        <p className="text-yellow-400/80 text-xs">
                                                            '자동 Hover 효과'가 켜져 있어 수동 이벤트 설정이 비활성화되었습니다.<br />
                                                            이벤트를 직접 설정하려면 스타일 탭에서 옵션을 해제하세요.
                                                        </p>
                                                    </div>
                                                );
                                            }

                                            return (selectedComp.events?.[activeEventType] || []).map((action, idx) => (
                                                <div key={idx} className="bg-gray-700/50 p-3 rounded border border-gray-600 space-y-3 relative group">

                                                    {/* Action Type Selector */}
                                                    <div className="flex gap-2">
                                                        <select
                                                            className={`flex-1 bg-gray-700 text-white p-2 text-xs rounded border border-gray-500 outline-none focus:border-yellow-500 ${selectedId && COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                            value={action.action}
                                                            onChange={(e) => updateEventAction(activeEventType, idx, 'action', e.target.value)}
                                                            disabled={selectedId ? COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) : false}
                                                        >
                                                            {ACTION_TYPES.map(t => (
                                                                <option key={t.value} value={t.value}>{t.label}</option>
                                                            ))}
                                                        </select>
                                                        {selectedId && !COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) && (
                                                            <button
                                                                onClick={() => removeEventAction(activeEventType, idx)}
                                                                className="text-gray-500 hover:text-red-400 p-1"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* Dynamic Inputs based on Action Type */}
                                                    {action.action === 'setVisibility' && (
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <div>
                                                                <label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">대상 (Targets)</label>
                                                                <MultiSelect
                                                                    options={[
                                                                        ...TARGET_GROUPS.map(g => ({ label: g, value: g, type: 'group' as const })),
                                                                        ...Object.keys(gui.components || {}).map(id => ({ label: id, value: id, type: 'component' as const }))
                                                                    ]}
                                                                    value={[
                                                                        ...(action.targetGroup ? [action.targetGroup] : []),
                                                                        ...(action.target || [])
                                                                    ]}
                                                                    onChange={(vals) => updateEventActionTargets(activeEventType, idx, vals)}
                                                                    placeholder="대상 선택..."
                                                                    disabled={selectedId ? COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) : false}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">값 (Visible)</label>
                                                                <select
                                                                    className={`w-full bg-gray-600 text-white p-1.5 rounded text-xs border border-gray-500 outline-none focus:border-yellow-500 ${selectedId && COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                                    value={action.params?.visible || 'true'}
                                                                    onChange={(e) => updateEventAction(activeEventType, idx, 'params', { visible: e.target.value })}
                                                                    disabled={selectedId ? COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) : false}
                                                                >
                                                                    <option value="true">True (Show)</option>
                                                                    <option value="false">False (Hide)</option>
                                                                    <option value="toggle">Toggle</option>
                                                                </select>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {action.action === 'setEnabled' && (
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <div>
                                                                <label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">대상 (Targets)</label>
                                                                <MultiSelect
                                                                    options={[
                                                                        ...TARGET_GROUPS.map(g => ({ label: g, value: g, type: 'group' as const })),
                                                                        ...Object.keys(gui.components || {}).map(id => ({ label: id, value: id, type: 'component' as const }))
                                                                    ]}
                                                                    value={[
                                                                        ...(action.targetGroup ? [action.targetGroup] : []),
                                                                        ...(action.target || [])
                                                                    ]}
                                                                    onChange={(vals) => updateEventActionTargets(activeEventType, idx, vals)}
                                                                    placeholder="대상 선택..."
                                                                    disabled={selectedId ? COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) : false}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">값 (Enabled)</label>
                                                                <select
                                                                    className={`w-full bg-gray-600 text-white p-1.5 rounded text-xs border border-gray-500 outline-none focus:border-yellow-500 ${selectedId && COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                                    value={action.params?.enabled || 'true'}
                                                                    onChange={(e) => updateEventAction(activeEventType, idx, 'params', { enabled: e.target.value })}
                                                                    disabled={selectedId ? COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) : false}
                                                                >
                                                                    <option value="true">True (Enable)</option>
                                                                    <option value="false">False (Disable)</option>
                                                                    <option value="toggle">Toggle</option>
                                                                </select>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {action.action === 'playAnimation' && (
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <div>
                                                                <label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">대상 (Targets)</label>
                                                                <MultiSelect
                                                                    options={[
                                                                        ...TARGET_GROUPS.map(g => ({ label: g, value: g, type: 'group' as const })),
                                                                        ...Object.keys(gui.components || {}).map(id => ({ label: id, value: id, type: 'component' as const }))
                                                                    ]}
                                                                    value={[
                                                                        ...(action.targetGroup ? [action.targetGroup] : []),
                                                                        ...(action.target || [])
                                                                    ]}
                                                                    onChange={(vals) => updateEventActionTargets(activeEventType, idx, vals)}
                                                                    placeholder="대상 선택..."
                                                                    disabled={selectedId ? COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) : false}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">애니메이션 이름</label>
                                                                {/* 애니메이션 목록 추출 로직 */}
                                                                {(() => {
                                                                    // 1. 선택된 대상들 확인
                                                                    const targetIds = action.target || [];
                                                                    // 그룹 선택 시 해당 그룹의 모든 컴포넌트 포함? (너무 많을 수 있음 -> 일단 개별 타겟 위주로)
                                                                    // 현재 로직: 직접 지정된 target들에 있는 애니메이션들의 합집합(Union)을 보여줌.

                                                                    let availableAnims: string[] = [];

                                                                    if (targetIds.length > 0) {
                                                                        targetIds.forEach(tid => {
                                                                            const tComp = gui.components?.[tid];
                                                                            if (tComp && tComp.animations) {
                                                                                Object.keys(tComp.animations).forEach(anim => {
                                                                                    if (!availableAnims.includes(anim)) availableAnims.push(anim);
                                                                                });
                                                                            }
                                                                        });
                                                                    } else if (action.targetGroup) {
                                                                        // 그룹인 경우, 해당 그룹에 속한 컴포넌트들의 애니메이션을 모두 긁어오기
                                                                        Object.values(gui.components || {}).filter(c => c.group === action.targetGroup).forEach(c => {
                                                                            if (c.animations) {
                                                                                Object.keys(c.animations).forEach(anim => {
                                                                                    if (!availableAnims.includes(anim)) availableAnims.push(anim);
                                                                                });
                                                                            }
                                                                        });
                                                                    }

                                                                    return (
                                                                        <div className="flex gap-1">
                                                                            <select
                                                                                className={`flex-1 bg-gray-600 text-white p-1.5 rounded text-xs border border-gray-500 outline-none focus:border-yellow-500 ${selectedId && COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                                                value={action.params?.name || ''}
                                                                                onChange={(e) => updateEventAction(activeEventType, idx, 'params', { name: e.target.value })}
                                                                                disabled={selectedId ? COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) : false}
                                                                            >
                                                                                <option value="">선택하세요...</option>
                                                                                {availableAnims.map(anim => (
                                                                                    <option key={anim} value={anim}>{anim}</option>
                                                                                ))}
                                                                            </select>
                                                                            {/* Fallback for manual input if needed? User asked for dropdown selector mainly. */}
                                                                        </div>
                                                                    );
                                                                })()}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {action.action === 'callLauncherFunction' && (
                                                        <div>
                                                            <label className="text-gray-500 text-[10px] font-bold uppercase mb-1 block">함수 선택 (Function)</label>
                                                            <select
                                                                className={`w-full bg-gray-600 text-white p-1.5 rounded text-xs border border-gray-500 outline-none focus:border-yellow-500 ${selectedId && COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                                value={action.params?.function || LAUNCHER_FUNCTIONS[0]}
                                                                onChange={(e) => updateEventAction(activeEventType, idx, 'params', { function: e.target.value })}
                                                                disabled={selectedId ? COMPONENT_CONSTRAINTS[selectedId]?.lockedFields.includes(`events.${activeEventType}`) : false}
                                                            >
                                                                {LAUNCHER_FUNCTIONS.map(f => (
                                                                    <option key={f} value={f}>{f}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    )}
                                                </div>
                                            ));
                                        })()}


                                        {(selectedComp.events?.[activeEventType]?.length || 0) === 0 && (
                                            <div className="text-gray-500 text-xs text-center py-2 border border-dashed border-gray-700 rounded">
                                                등록된 액션이 없습니다.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* 애니메이션 (Animations) */}
                            {['button', 'label', 'image'].includes(selectedComp.type) && (
                                <div className="space-y-4 pt-4 border-t border-gray-700">
                                    <div className="flex justify-between items-center pb-2 border-b border-gray-700">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-6 bg-purple-500 rounded-full"></div>
                                            <h3 className="text-purple-400 font-bold text-base">애니메이션 (Animations)</h3>
                                            <HelpIcon description="이벤트에서 사용할수있으며 여러가지 값을 재조정 할수있습니다" />
                                        </div>
                                        <button onClick={addAnimation} className="text-purple-400 hover:text-purple-300 text-xs flex items-center gap-1">
                                            <Plus size={14} /> 추가
                                        </button>
                                    </div>

                                    {Object.entries(selectedComp.animations || {}).map(([animName, animData]) => (
                                        <div key={animName} className="bg-gray-700/50 p-3 rounded border border-gray-600 space-y-3">
                                            <div className="flex justify-between items-center mb-2">
                                                <input
                                                    type="text"
                                                    className="bg-transparent text-purple-300 font-bold text-sm outline-none border-b border-transparent focus:border-purple-500 w-full mr-2"
                                                    defaultValue={animName}
                                                    onBlur={(e) => {
                                                        if (e.target.value !== animName) {
                                                            updateAnimationName(animName, e.target.value);
                                                        }
                                                    }}
                                                />
                                                <button
                                                    onClick={() => onPreviewAnimation?.(selectedId!, animName)}
                                                    className="text-gray-400 hover:text-green-400 p-1"
                                                    title="미리보기 (Play)"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                                                </button>
                                                <button onClick={() => removeAnimation(animName)} className="text-gray-500 hover:text-red-400">
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>

                                            {/* Style Editor */}
                                            <div className="space-y-4 pl-2 border-l-2 border-purple-500/30">
                                                <h4 className="text-gray-400 text-xs font-semibold uppercase mb-2">목표 스타일 (종료값) (End State)</h4>

                                                {/* 1. General Style (Color, Radius, Opacity, Stroke) - Only if NOT Image Mode or if properties coexist, OR if it IS an Image Type (to show Opacity) */}
                                                {(!selectedComp.style?.image || selectedComp.type === 'image') && (
                                                    <div className="space-y-2">
                                                        <div className="grid grid-cols-2 gap-2">
                                                            {/* Background Color - 이미지 타입 제외 */}
                                                            {selectedComp.type !== 'image' && (
                                                                <div>
                                                                    <label className="text-[10px] text-gray-500 block mb-1">배경색 (Background)</label>
                                                                    <div className="flex gap-1 h-6">
                                                                        <input type="color" className="w-5 h-full p-0 border-0 bg-transparent cursor-pointer"
                                                                            value={animData.style?.background || '#000000'}
                                                                            onChange={(e) => updateAnimationStyle(animName, 'background', e.target.value)}
                                                                        />
                                                                        <input type="text" className="flex-1 min-w-0 bg-gray-800 text-[10px] text-white px-1 rounded outline-none"
                                                                            value={animData.style?.background || ''}
                                                                            onChange={(e) => updateAnimationStyle(animName, 'background', e.target.value)}
                                                                            placeholder="#HEX"
                                                                        />
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {/* Radius - 이미지/바 제외 */}
                                                            {selectedComp.type !== 'image' && selectedComp.type !== 'bar' && (
                                                                <div>
                                                                    <label className="text-[10px] text-gray-500 block mb-1">모서리 둥글게 (Radius)</label>
                                                                    <input type="number" min="0" className="w-full bg-gray-800 text-white text-xs p-1 rounded outline-none"
                                                                        value={animData.style?.radius ?? ''}
                                                                        onChange={(e) => updateAnimationStyle(animName, 'radius', parseFloat(e.target.value))}
                                                                        placeholder="px"
                                                                    />
                                                                </div>
                                                            )}

                                                        </div>
                                                    </div>
                                                )}

                                                {/* 2. Image Settings (If Component has Image or User wants to animate Image) */}
                                                {/* 2. Image Settings (If Component has Image or User wants to animate Image) - 라벨/바는 이미지 미지원 */}
                                                {!['label', 'bar'].includes(selectedComp.type) && (
                                                    <div className="space-y-2">
                                                        <div className="flex items-center justify-between">
                                                            <label className="text-[10px] text-gray-500 font-bold uppercase">이미지 설정 (Image)</label>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <ImageUploadInput
                                                                value={animData.style?.image || ''}
                                                                onChange={(val) => updateAnimationStyle(animName, 'image', val)}
                                                                onUpload={onImageUpload}
                                                                placeholder="이미지 경로 / 에셋 이름"
                                                            />
                                                            <select className="w-full bg-gray-800 text-white text-[10px] p-1.5 rounded outline-none"
                                                                value={animData.style?.imageFit || ''}
                                                                onChange={(e) => updateAnimationStyle(animName, 'imageFit', e.target.value)}
                                                            >
                                                                <option value="">원본 비율 (Match Original)</option>
                                                                <option value="cover">꽉 채우기 (Cover)</option>
                                                                <option value="contain">비율 유지 (Contain)</option>
                                                                <option value="stretch">늘리기 (Stretch)</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* 3. Text & Font Settings */}
                                                <div className="space-y-2">
                                                    <label className="text-[10px] text-gray-500 font-bold uppercase block">텍스트 및 폰트 (Text & Font)</label>

                                                    {/* Text Content */}
                                                    <input type="text" className="w-full bg-gray-800 text-white text-[10px] p-1.5 rounded outline-none mb-1"
                                                        value={animData.style?.text || ''}
                                                        onChange={(e) => updateAnimationStyle(animName, 'text', e.target.value)}
                                                        placeholder="변경할 텍스트 내용 (선택)"
                                                    />

                                                    <div className="grid grid-cols-2 gap-2">
                                                        {/* Color */}
                                                        <div>
                                                            <label className="text-[10px] text-gray-500 block mb-1">텍스트 색상</label>
                                                            <div className="flex gap-1 h-6">
                                                                <input type="color" className="w-5 h-full p-0 border-0 bg-transparent cursor-pointer"
                                                                    value={animData.style?.color || '#ffffff'}
                                                                    onChange={(e) => updateAnimationStyle(animName, 'color', e.target.value)}
                                                                />
                                                                <input type="text" className="flex-1 min-w-0 bg-gray-800 text-[10px] text-white px-1 rounded outline-none"
                                                                    value={animData.style?.color || ''}
                                                                    onChange={(e) => updateAnimationStyle(animName, 'color', e.target.value)}
                                                                    placeholder="#HEX"
                                                                />
                                                            </div>
                                                        </div>
                                                        {/* Font Size */}
                                                        <div>
                                                            <label className="text-[10px] text-gray-500 block mb-1">크기 (Size)</label>
                                                            <input type="number" className="w-full bg-gray-800 text-white text-[10px] p-1 rounded outline-none"
                                                                value={animData.style?.fontSize ?? ''}
                                                                onChange={(e) => updateAnimationStyle(animName, 'fontSize', parseFloat(e.target.value))}
                                                                placeholder="px"
                                                            />
                                                        </div>
                                                        {/* Font Weight - Font Family REMOVED as requested */}
                                                        <div>
                                                            <label className="text-[10px] text-gray-500 block mb-1">굵기 (Weight)</label>
                                                            <select className="w-full bg-gray-800 text-white text-[10px] p-1.5 rounded outline-none"
                                                                value={animData.style?.fontWeight || ''}
                                                                onChange={(e) => updateAnimationStyle(animName, 'fontWeight', e.target.value)}
                                                            >
                                                                <option value="">선택 안함</option>
                                                                <option value="normal">일반 (Normal)</option>
                                                                <option value="bold">굵게 (Bold)</option>
                                                            </select>
                                                        </div>
                                                        {/* Decoration Flags */}
                                                        <div className="flex items-center gap-2 justify-end pt-5">
                                                            <label className={`text-[10px] cursor-pointer select-none px-1.5 py-0.5 rounded border border-gray-600 ${animData.style?.underline ? 'bg-purple-500/30 text-purple-200 border-purple-500' : 'text-gray-400'}`} title="밑줄 (Underline)">
                                                                <input type="checkbox" className="hidden"
                                                                    checked={animData.style?.underline || false}
                                                                    onChange={(e) => updateAnimationStyle(animName, 'underline', e.target.checked)}
                                                                /> U
                                                            </label>
                                                            <label className={`text-[10px] cursor-pointer select-none px-1.5 py-0.5 rounded border border-gray-600 ${animData.style?.strike ? 'bg-purple-500/30 text-purple-200 border-purple-500' : 'text-gray-400'}`} title="취소선 (Strike)">
                                                                <input type="checkbox" className="hidden"
                                                                    checked={animData.style?.strike || false}
                                                                    onChange={(e) => updateAnimationStyle(animName, 'strike', e.target.checked)}
                                                                /> S
                                                            </label>
                                                        </div>
                                                        {/* Opacity (NEW) */}
                                                        {/* Opacity Removed */}
                                                    </div>
                                                </div>

                                                {/* 4. Layout Settings */}
                                                <div>
                                                    <label className="text-[10px] text-gray-500 block mb-2 font-bold uppercase">레이아웃 (목표값)</label>
                                                    <div className="grid grid-cols-2 gap-2">
                                                        <LayoutInput
                                                            label="X 좌표"
                                                            description="목표 X 위치"
                                                            value={animData.style?.layout?.x || '0'}
                                                            onChange={(val) => updateAnimationLayout(animName, 'x', val)}
                                                            axis="x"
                                                            limit={gui.layout?.width || 1000}
                                                        />
                                                        <LayoutInput
                                                            label="Y 좌표"
                                                            description="목표 Y 위치"
                                                            value={animData.style?.layout?.y || '0'}
                                                            onChange={(val) => updateAnimationLayout(animName, 'y', val)}
                                                            axis="y"
                                                            limit={gui.layout?.height || 1000}
                                                        />
                                                        <LayoutInput
                                                            label="너비"
                                                            description="목표 너비"
                                                            value={animData.style?.layout?.w || '0'}
                                                            onChange={(val) => updateAnimationLayout(animName, 'w', val)}
                                                            limit={gui.layout?.width || 1000}
                                                            allowAuto={true}
                                                        />
                                                        <LayoutInput
                                                            label="높이"
                                                            description="목표 높이"
                                                            value={animData.style?.layout?.h || '0'}
                                                            onChange={(val) => updateAnimationLayout(animName, 'h', val)}
                                                            limit={gui.layout?.height || 1000}
                                                            allowAuto={true}
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Transition Editor */}
                                            <div className="space-y-2 pl-2 border-l-2 border-blue-500/30 pt-2 mt-4">
                                                <h4 className="text-gray-400 text-xs font-semibold uppercase mb-1">전이 효과 (Transitions) <span className="normal-case font-normal text-gray-500 text-[10px] ml-1">(보간 설정)</span></h4>

                                                {/* Background Transition */}
                                                <div className="grid grid-cols-[3fr_4fr_3fr] gap-1 items-center">
                                                    <span className="text-[10px] text-gray-400">배경 (Background)</span>
                                                    <select className="bg-gray-800 text-white text-[10px] p-1 rounded outline-none"
                                                        value={animData.transitions?.background?.type || 'instant'}
                                                        onChange={(e) => updateAnimationTransition(animName, 'background', 'type', e.target.value)}
                                                    >
                                                        <option value="instant">즉시 (Instant)</option>
                                                        <option value="fade">페이드 (Fade)</option>
                                                    </select>
                                                    <div className="relative">
                                                        <input type="number" className="w-full bg-gray-800 text-white text-[10px] p-1 rounded outline-none pr-4 text-right disabled:opacity-50 disabled:cursor-not-allowed"
                                                            value={animData.transitions?.background?.duration || 0}
                                                            onChange={(e) => updateAnimationTransition(animName, 'background', 'duration', e.target.value)}
                                                            disabled={!animData.transitions?.background || animData.transitions.background.type === 'instant'}
                                                        />
                                                        <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[9px] text-gray-500">ms</span>
                                                    </div>
                                                </div>

                                                {/* Layout Transition */}
                                                <div className="grid grid-cols-[3fr_4fr_3fr] gap-1 items-center">
                                                    <span className="text-[10px] text-gray-400">레이아웃 (Layout)</span>
                                                    <select className="bg-gray-800 text-white text-[10px] p-1 rounded outline-none"
                                                        value={animData.transitions?.layout?.type || 'instant'}
                                                        onChange={(e) => updateAnimationTransition(animName, 'layout', 'type', e.target.value)}
                                                    >
                                                        <option value="instant">즉시 (Instant)</option>
                                                        <option value="slide">슬라이드 (Slide)</option>
                                                    </select>
                                                    <div className="relative">
                                                        <input type="number" className="w-full bg-gray-800 text-white text-[10px] p-1 rounded outline-none pr-4 text-right disabled:opacity-50 disabled:cursor-not-allowed"
                                                            value={animData.transitions?.layout?.duration || 0}
                                                            onChange={(e) => updateAnimationTransition(animName, 'layout', 'duration', e.target.value)}
                                                            disabled={!animData.transitions?.layout || animData.transitions.layout.type === 'instant'}
                                                        />
                                                        <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[9px] text-gray-500">ms</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    {Object.keys(selectedComp.animations || {}).length === 0 && (
                                        <div className="text-gray-500 text-xs text-center py-4 border border-dashed border-gray-700 rounded">
                                            등록된 애니메이션이 없습니다.
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-50">
                            <div className="text-6xl mb-4">👈</div>
                            <p>목록에서 컴포넌트를 선택하거나</p>
                            <p className="text-sm">"추가" 버튼을 눌러보세요.</p>
                        </div>
                    )}
                </div>


                {isAdding && (
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        {/* ... (기존 Add Modal) ... */}
                        <div className="bg-gray-800 border border-gray-600 shadow-2xl rounded-lg w-full max-w-sm overflow-hidden animate-in zoom-in duration-200">
                            <div className="bg-gray-900 p-4 border-b border-gray-700 flex justify-between items-center">
                                <h3 className="text-white font-bold">새 컴포넌트 추가</h3>
                                <button onClick={() => setIsAdding(false)} className="text-gray-400 hover:text-white">
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-gray-400 mb-1 text-sm">컴포넌트 ID (고유해야 함)</label>
                                    <input
                                        type="text"
                                        className="w-full bg-gray-700 text-white p-3 rounded border border-gray-600 focus:border-blue-500 outline-none"
                                        placeholder="예: play_button"
                                        value={newId}
                                        onChange={(e) => setNewId(e.target.value)}
                                        autoFocus
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-400 mb-1 text-sm">컴포넌트 타입</label>
                                    <select
                                        className="w-full bg-gray-700 text-white p-3 rounded border border-gray-600 focus:border-blue-500 outline-none"
                                        value={newType}
                                        onChange={(e) => setNewType(e.target.value)}
                                    >
                                        {COMPONENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="p-4 bg-gray-900/50 flex justify-end gap-2 border-t border-gray-700">
                                <button onClick={() => setIsAdding(false)} className="px-4 py-2 rounded text-gray-300 hover:bg-gray-700">취소</button>
                                <button onClick={handleCreate} className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-500 font-medium">생성</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Settings Modal (NEW) */}
                {isSettingsOpen && (
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-gray-800 border border-gray-600 shadow-2xl rounded-lg w-full max-w-sm overflow-hidden animate-in zoom-in duration-200">
                            <div className="bg-gray-900 p-4 border-b border-gray-700 flex justify-between items-center">
                                <h3 className="text-white font-bold flex items-center gap-2"><Settings size={18} /> GUI 설정</h3>
                                <button onClick={() => setIsSettingsOpen(false)} className="text-gray-400 hover:text-white">
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <label className="block text-gray-400 mb-1 text-xs font-bold uppercase">작성자 (Author)</label>
                                        <input
                                            type="text"
                                            className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-blue-500 outline-none"
                                            value={gui.meta?.author || ''}
                                            onChange={(e) => updateMeta('author', e.target.value)}
                                            placeholder="이름 입력"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-gray-400 mb-1 text-xs font-bold uppercase">버전 (Version)</label>
                                        <input
                                            type="number"
                                            className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-blue-500 outline-none"
                                            value={gui.meta?.version || 1}
                                            onChange={(e) => updateMeta('version', parseInt(e.target.value) || 1)}
                                        />
                                    </div>
                                </div>

                                <div className="border-t border-gray-700 pt-4">
                                    <h4 className="text-gray-300 font-bold mb-3 text-sm">기본 창 크기 (Window Size)</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-gray-400 mb-1 text-xs font-bold uppercase">너비 (Width)</label>
                                            <input
                                                type="number"
                                                className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-blue-500 outline-none"
                                                value={gui.layout?.width || 1100}
                                                onChange={(e) => updateRootLayout('width', parseInt(e.target.value) || 1100)}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-gray-400 mb-1 text-xs font-bold uppercase">높이 (Height)</label>
                                            <input
                                                type="number"
                                                className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-blue-500 outline-none"
                                                value={gui.layout?.height || 700}
                                                onChange={(e) => updateRootLayout('height', parseInt(e.target.value) || 700)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="p-4 bg-gray-900/50 flex justify-end gap-2 border-t border-gray-700">
                                <button onClick={() => setIsSettingsOpen(false)} className="px-6 py-2 rounded bg-blue-600 text-white hover:bg-blue-500 font-medium w-full">완료</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Import Modal */}
                <Modal isOpen={modalMode === 'import'} onClose={() => setModalMode('none')} title="설정 가져오기 (Import)">
                    <div className="space-y-4">
                        <div className="p-8 border-2 border-dashed border-gray-600 rounded-lg text-center hover:border-blue-500 transition-colors cursor-pointer relative bg-gray-800/50">
                            <input type="file" accept=".json" onChange={handleImportFile} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
                            <div className="flex flex-col items-center gap-2">
                                <Upload className="text-gray-400" size={32} />
                                <p className="text-sm font-bold text-gray-200">파일 선택</p>
                                <p className="text-xs text-gray-500">JSON 파일을 여기에 드래그하거나 클릭하세요</p>
                            </div>
                        </div>
                    </div>
                </Modal>

                {/* Export Modal */}
                <Modal isOpen={modalMode === 'export'} onClose={() => setModalMode('none')} title="설정 내보내기 (Export)">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-400 mb-1">파일 이름</label>
                            <input
                                type="text"
                                value={exportFilename}
                                onChange={(e) => setExportFilename(e.target.value)}
                                className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-blue-500 outline-none placeholder-gray-500"
                                placeholder="gui.json"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-400 mb-1">미리보기 (Preview)</label>
                            <div className="bg-black/50 p-2 rounded border border-gray-700 h-32 overflow-auto text-[10px] text-gray-400 font-mono scrollbar-thin scrollbar-thumb-gray-600">
                                {JSON.stringify(gui, null, 2)}
                            </div>
                        </div>
                        <button onClick={handleExport} className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded font-bold transition-colors shadow-lg">
                            다운로드 (Download)
                        </button>
                    </div>
                </Modal>

            </div>
        </div >
    );
}
