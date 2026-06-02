// gui.json 스키마 정의

export interface GuiMeta {
    version?: number;
    author?: string;
    themeName?: string;
}

export interface GuiRootLayout {
    width?: number; // default 1100
    height?: number; // default 700
}

export interface GuiLayout {
    x?: string; // default "0"
    y?: string; // default "0"
    w?: string; // default "100%"
    h?: string; // default "100%"
}

export interface GuiStyle {
    background?: string;
    color?: string;
    radius?: number;
    image?: string;
    imageFit?: 'cover' | 'contain' | 'stretch' | string;
    stroke?: number;
    text?: string;
    layout?: GuiLayout;
    fontId?: string;
    fontFamily?: string;
    fontSize?: number;
    fontWeight?: string;
    underline?: boolean;
    strike?: boolean;
    transform?: string;
    hover?: boolean;
}

export interface GuiTransition {
    type?: string; // default "instant"
    duration?: number; // default 200
}

export interface GuiStateStyle {
    style?: GuiStyle;
    transitions?: Record<string, GuiTransition>;
}

export interface GuiComponentStates {
    hover?: GuiStateStyle;
    pressed?: GuiStateStyle;
    disabled?: GuiStateStyle;
}

export interface GuiAppear {
    type?: string; // default "fade"
    delayMs?: number; // default 0
    durationMs?: number; // default 300
    direction?: 'left' | 'right' | 'up' | 'down' | string;
}

export interface GuiAction {
    action: string;
    target?: string[];
    targetGroup?: string;
    params?: Record<string, string>;
}

export interface GuiEvents {
    onClick?: GuiAction[];
    onHover?: GuiAction[];
    onHoverExit?: GuiAction[];
}

export interface GuiComponentDto {
    id?: string;
    type: string; // default "panel"
    layout?: GuiLayout;
    style?: GuiStyle;
    states?: GuiComponentStates;
    appear?: GuiAppear;
    events?: GuiEvents;
    animations?: Record<string, GuiStateStyle>;
    visible?: boolean; // default true
    enabled?: boolean; // default true
    group?: string;
    text?: string;
    variant?: string;
    meta?: Record<string, string>;
    order?: number; // default 0
}

export interface GuiDocument {
    meta?: GuiMeta;
    layout?: GuiRootLayout;
    components?: Record<string, GuiComponentDto>;
}
