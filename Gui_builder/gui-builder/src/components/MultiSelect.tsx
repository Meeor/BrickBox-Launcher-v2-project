import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';

interface Option {
    label: string;
    value: string;
    type?: 'group' | 'component';
}

interface MultiSelectProps {
    options: Option[];
    value: string[];
    onChange: (value: string[]) => void;
    placeholder?: string;
    disabled?: boolean;
}

export function MultiSelect({ options, value = [], onChange, placeholder = "선택...", disabled = false }: MultiSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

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

    const handleSelect = (optionValue: string) => {
        if (value.includes(optionValue)) {
            onChange(value.filter(v => v !== optionValue));
        } else {
            onChange([...value, optionValue]);
        }
    };

    const handleRemove = (e: React.MouseEvent, optionValue: string) => {
        e.stopPropagation();
        onChange(value.filter(v => v !== optionValue));
    };

    // 선택된 항목들의 라벨 표시
    const renderTriggerContent = () => {
        if (value.length === 0) {
            return <span className="text-gray-400">{placeholder}</span>;
        }

        // 공간 절약을 위해 2개까지만 표시하고 나머지는 "+N" 처리
        if (value.length > 2) {
            return (
                <div className="flex flex-wrap gap-1">
                    <span className="bg-blue-900 text-blue-200 px-1.5 py-0.5 rounded text-[10px] flex items-center gap-1">
                        {value.length}개 선택됨
                    </span>
                </div>
            );
        }

        return (
            <div className="flex flex-wrap gap-1">
                {value.map(val => {
                    const opt = options.find(o => o.value === val);
                    return (
                        <span key={val} className="bg-blue-900 text-blue-200 px-1.5 py-0.5 rounded text-[10px] flex items-center gap-1 max-w-[100px] truncate">
                            {opt ? opt.label : val}
                            <div
                                role="button"
                                onMouseDown={(e) => handleRemove(e, val)}
                                className="hover:text-white cursor-pointer"
                            >
                                <X size={10} />
                            </div>
                        </span>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="relative w-full" ref={containerRef}>
            <div
                className={`min-h-[30px] w-full bg-gray-600 text-white p-1.5 rounded text-xs border border-gray-500 cursor-pointer flex justify-between items-center ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => !disabled && setIsOpen(!isOpen)}
            >
                <div className="flex-1 flex flex-wrap gap-1">
                    {renderTriggerContent()}
                </div>
                <ChevronDown size={14} className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </div>

            {isOpen && (
                <div className="absolute top-full left-0 w-full mt-1 bg-gray-700 border border-gray-600 rounded shadow-lg max-h-60 overflow-y-auto z-[100] animate-in fade-in zoom-in-95 duration-100">
                    {options.length === 0 ? (
                        <div className="p-2 text-gray-400 text-xs text-center">옵션이 없습니다</div>
                    ) : (
                        options.map((opt) => {
                            const isSelected = value.includes(opt.value);
                            return (
                                <div
                                    key={opt.value}
                                    className={`px-2 py-1.5 text-xs hover:bg-gray-600 cursor-pointer flex items-center justify-between ${isSelected ? 'bg-blue-900/30 text-blue-200' : 'text-gray-300'}`}
                                    onClick={() => handleSelect(opt.value)}
                                >
                                    <div className="flex flex-col">
                                        <span className={opt.type === 'group' ? 'font-bold text-yellow-400' : ''}>
                                            {opt.label}
                                        </span>
                                        {opt.type === 'group' && <span className="text-[9px] text-gray-500">그룹 (Group)</span>}
                                    </div>
                                    {isSelected && <Check size={12} className="text-blue-400" />}
                                </div>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
}
