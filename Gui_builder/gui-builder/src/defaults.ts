import type { GuiComponentDto } from './types';

// Component Constraint Interface
export interface ComponentConstraint {
    lockedFields: string[]; // Fields that cannot be edited (e.g., 'id', 'type', 'events.onClick')
}

// Default Components (Initial State)
export const DEFAULT_COMPONENTS: Record<string, GuiComponentDto> = {
    "backgroundPanel": {
        "type": "panel",
        "layout": {
            "x": "center",
            "y": "center",
            "w": "auto",
            "h": "auto"
        },
        "style": {
            "background": "#94e4ff",
            "color": "#ffffff",
            "radius": 0
        },
        "order": 10000,
        "group": "bg",
        "visible": true,
        "enabled": true
    },
    "play": {
        "type": "button",
        "layout": {
            "x": "406",
            "y": "434",
            "w": "288",
            "h": "62"
        },
        "style": {
            "background": "#00cc33",
            "color": "#ffffff",
            "radius": 0,
            "fontWeight": "normal",
            "fontSize": 37
        },
        "order": 5100,
        "group": "main",
        "visible": true,
        "enabled": true,
        "text": "PLAY",
        "events": {
            "onClick": [
                {
                    "action": "callLauncherFunction",
                    "params": {
                        "function": "startGame"
                    }
                },
                {
                    "action": "setEnabled",
                    "params": {
                        "enabled": "false"
                    },
                    "targetGroup": "main"
                },
                {
                    "action": "setVisibility",
                    "params": {
                        "visible": "true"
                    },
                    "targetGroup": "loading"
                }
            ],
            "onHover": [
                {
                    "action": "playAnimation",
                    "params": {
                        "name": "hover_in"
                    },
                    "target": [
                        "play"
                    ]
                }
            ],
            "onHoverExit": [
                {
                    "action": "playAnimation",
                    "params": {
                        "name": "hover_out"
                    },
                    "target": [
                        "play"
                    ]
                }
            ]
        },
        "animations": {
            "hover_in": {
                "style": {
                    "background": "#008f24"
                }
            },
            "hover_out": {
                "style": {
                    "background": "#00cc33"
                }
            }
        },
        "appear": {
            "type": "fade",
            "durationMs": 700,
            "delayMs": 100
        }
    },
    "settingbutton": {
        "type": "button",
        "layout": {
            "x": "450",
            "y": "520",
            "w": "202",
            "h": "60"
        },
        "style": {
            "background": "#1100ff",
            "color": "#ffffff",
            "radius": 0
        },
        "order": 5200,
        "group": "main",
        "visible": true,
        "enabled": true,
        "text": "setting",
        "events": {
            "onHoverExit": [
                {
                    "action": "playAnimation",
                    "params": {
                        "name": "setting_button_hover_out"
                    },
                    "target": [
                        "settingbutton"
                    ]
                }
            ],
            "onHover": [
                {
                    "action": "playAnimation",
                    "params": {
                        "name": "setting_button_hover_in"
                    },
                    "target": [
                        "settingbutton"
                    ]
                }
            ],
            "onClick": [
                {
                    "action": "setVisibility",
                    "params": {
                        "visible": "true"
                    },
                    "targetGroup": "setting"
                },
                {
                    "action": "setEnabled",
                    "params": {
                        "enabled": "true"
                    },
                    "targetGroup": "setting"
                },
                {
                    "action": "setEnabled",
                    "params": {
                        "enabled": "false"
                    },
                    "targetGroup": "main"
                }
            ]
        },
        "animations": {
            "setting_button_hover_in": {
                "style": {
                    "background": "#0a0099"
                }
            },
            "setting_button_hover_out": {
                "style": {
                    "background": "#1100ff"
                }
            }
        }
    },
    "text": {
        "type": "label",
        "layout": {
            "x": "center",
            "y": "160",
            "w": "606",
            "h": "100"
        },
        "style": {
            "color": "#000000",
            "radius": 0,
            "fontSize": 41,
            "fontWeight": "bold"
        },
        "order": 5300,
        "group": "main",
        "visible": true,
        "enabled": true,
        "text": "기본 GUI화면입니다. "
    },
    "setting_panel": {
        "type": "panel",
        "layout": {
            "x": "center",
            "y": "center",
            "w": "auto",
            "h": "auto"
        },
        "style": {
            "background": "#333333",
            "color": "#ffffff",
            "radius": 0
        },
        "order": 4999,
        "group": "setting",
        "visible": false,
        "enabled": true
    },
    "setting_1": {
        "type": "button",
        "layout": {
            "x": "center",
            "y": "126",
            "w": "40%",
            "h": "9%"
        },
        "style": {
            "background": "#1b93b1",
            "color": "#ffffff",
            "radius": 0,
            "fontSize": 22
        },
        "order": 4990,
        "group": "setting",
        "visible": false,
        "enabled": false,
        "events": {
            "onClick": [
                {
                    "action": "callLauncherFunction",
                    "params": {
                        "function": "handleRamSettings"
                    }
                }
            ],
            "onHover": [
                {
                    "action": "playAnimation",
                    "params": {
                        "name": "hover_in"
                    },
                    "target": [
                        "setting_1"
                    ]
                }
            ],
            "onHoverExit": [
                {
                    "action": "playAnimation",
                    "params": {
                        "name": "hover_out"
                    },
                    "target": [
                        "setting_1"
                    ]
                }
            ]
        },
        "text": "RAM 설정",
        "animations": {
            "hover_in": {
                "style": {
                    "background": "#1bb4da"
                }
            },
            "hover_out": {
                "style": {
                    "background": "#1b93b1"
                }
            }
        }
    },
    "setting_2": {
        "type": "button",
        "layout": {
            "x": "center",
            "y": "218",
            "w": "40%",
            "h": "9%"
        },
        "style": {
            "background": "#1b93b1",
            "color": "#ffffff",
            "radius": 0,
            "fontSize": 22
        },
        "order": 4980,
        "group": "setting",
        "visible": false,
        "enabled": false,
        "events": {
            "onClick": [
                {
                    "action": "callLauncherFunction",
                    "params": {
                        "function": "reloadServerConfig"
                    }
                }
            ],
            "onHover": [
                {
                    "action": "playAnimation",
                    "params": {
                        "name": "hover_in"
                    },
                    "target": [
                        "setting_2"
                    ]
                }
            ],
            "onHoverExit": [
                {
                    "action": "playAnimation",
                    "params": {
                        "name": "hover_out"
                    },
                    "target": [
                        "setting_2"
                    ]
                }
            ]
        },
        "text": "서버설정 다시불러오기",
        "animations": {
            "hover_in": {
                "style": {
                    "background": "#23b3d7"
                }
            },
            "hover_out": {
                "style": {
                    "background": "#1b93b1"
                }
            }
        }
    },
    "setting_3": {
        "type": "button",
        "layout": {
            "x": "center",
            "y": "center",
            "w": "40%",
            "h": "9%"
        },
        "style": {
            "background": "#1b93b1",
            "color": "#ffffff",
            "radius": 0,
            "fontSize": 22
        },
        "order": 4970,
        "group": "setting",
        "visible": false,
        "enabled": false,
        "events": {
            "onClick": [
                {
                    "action": "callLauncherFunction",
                    "params": {
                        "function": "partialClean"
                    }
                }
            ],
            "onHover": [
                {
                    "action": "playAnimation",
                    "params": {
                        "name": "hover_in"
                    },
                    "target": [
                        "setting_3"
                    ]
                }
            ],
            "onHoverExit": [
                {
                    "action": "playAnimation",
                    "params": {
                        "name": "hover_out"
                    },
                    "target": [
                        "setting_3"
                    ]
                }
            ]
        },
        "animations": {
            "hover_in": {
                "style": {
                    "background": "#23b3d7"
                }
            },
            "hover_out": {
                "style": {
                    "background": "#1b93b1"
                }
            }
        },
        "text": "모드/리소스팩/쉐이더팩 청소"
    },
    "setting_4": {
        "type": "button",
        "layout": {
            "x": "center",
            "y": "415",
            "w": "40%",
            "h": "9%"
        },
        "style": {
            "background": "#b11b1b",
            "color": "#ffffff",
            "radius": 0,
            "fontSize": 22
        },
        "order": 4960,
        "group": "setting",
        "visible": false,
        "enabled": false,
        "events": {
            "onClick": [
                {
                    "action": "callLauncherFunction",
                    "params": {
                        "function": "fullClean"
                    }
                }
            ],
            "onHover": [
                {
                    "action": "playAnimation",
                    "params": {
                        "name": "hover_in"
                    },
                    "target": [
                        "setting_4"
                    ]
                }
            ],
            "onHoverExit": [
                {
                    "action": "playAnimation",
                    "params": {
                        "name": "hover_out"
                    },
                    "target": [
                        "setting_4"
                    ]
                }
            ]
        },
        "animations": {
            "hover_in": {
                "style": {
                    "background": "#db1f1f"
                }
            },
            "hover_out": {
                "style": {
                    "background": "#b11b1b"
                }
            }
        },
        "text": "전체 데이터 삭제"
    },
    "setting_5": {
        "type": "button",
        "layout": {
            "x": "center",
            "y": "510",
            "w": "40%",
            "h": "9%"
        },
        "style": {
            "background": "#ad8005",
            "color": "#ffffff",
            "radius": 0,
            "fontSize": 22
        },
        "order": 4950,
        "group": "setting",
        "visible": false,
        "enabled": false,
        "events": {
            "onClick": [
                {
                    "action": "callLauncherFunction",
                    "params": {
                        "function": "logout"
                    }
                }
            ],
            "onHover": [
                {
                    "action": "playAnimation",
                    "params": {
                        "name": "hover_in"
                    },
                    "target": [
                        "setting_5"
                    ]
                }
            ],
            "onHoverExit": [
                {
                    "action": "playAnimation",
                    "params": {
                        "name": "hover_out"
                    },
                    "target": [
                        "setting_5"
                    ]
                }
            ]
        },
        "animations": {
            "hover_in": {
                "style": {
                    "background": "#d59e07"
                }
            },
            "hover_out": {
                "style": {
                    "background": "#ad8005"
                }
            }
        },
        "text": "로그아웃"
    },
    "setting_exit": {
        "type": "button",
        "layout": {
            "x": "890",
            "y": "32",
            "w": "130",
            "h": "96"
        },
        "style": {
            "color": "#ffffff",
            "radius": 0,
            "fontSize": 45
        },
        "order": 4940,
        "group": "setting",
        "visible": false,
        "enabled": false,
        "text": "X",
        "events": {
            "onClick": [
                {
                    "action": "setVisibility",
                    "params": {
                        "visible": "false"
                    },
                    "targetGroup": "setting"
                },
                {
                    "action": "setEnabled",
                    "params": {
                        "enabled": "false"
                    },
                    "targetGroup": "setting"
                },
                {
                    "action": "setEnabled",
                    "params": {
                        "enabled": "true"
                    },
                    "targetGroup": "main"
                }
            ]
        }
    },

    "loadingBar": {
        "type": "bar",
        "layout": {
            "x": "center",
            "y": "70%",
            "w": "880",
            "h": "47"
        },
        "style": {
            "background": "#333333",
            "color": "#ff00f7"
        },
        "order": 100,
        "group": "loading",
        "visible": false,
        "enabled": true,
        "appear": {
            "type": "fade",
            "durationMs": 600,
            "delayMs": 300
        }
    },
    "loadingText": {
        "type": "label",
        "layout": {
            "x": "center",
            "y": "61%",
            "w": "auto",
            "h": "39"
        },
        "style": {
            "color": "#000000",
            "radius": 0,
            "fontSize": 10,
            "fontWeight": "bold"
        },
        "order": 110,
        "group": "loading",
        "visible": false,
        "enabled": true,
        "text": "진행도"
    }
};

// Constraints Definition
export const COMPONENT_CONSTRAINTS: Record<string, ComponentConstraint> = {
    "backgroundPanel": { lockedFields: ['id', 'group', 'events.onClick'] },
    "play": { lockedFields: ['id', 'group', 'events.onClick'] },
    "settingbutton": { lockedFields: ['id', 'group', 'events.onClick'] },
    "text": { lockedFields: [] },
    "setting_panel": { lockedFields: ['id', 'group', 'events.onClick'] },
    "setting_1": { lockedFields: ['id', 'group', 'events.onClick'] },
    "setting_2": { lockedFields: ['id', 'group', 'events.onClick'] },
    "setting_3": { lockedFields: ['id', 'group', 'events.onClick'] },
    "setting_4": { lockedFields: ['id', 'group', 'events.onClick'] },
    "setting_5": { lockedFields: ['id', 'group', 'events.onClick'] },
    "setting_exit": { lockedFields: ['id', 'group', 'events.onClick'] },
    "loadingBar": { lockedFields: ['id', 'group', 'events.onClick'] },
    "loadingText": { lockedFields: ['id', 'group', 'events.onClick'] }
};
