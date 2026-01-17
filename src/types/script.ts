export interface Panel {
  panelNumber: number;
  scene: string;
  dialogue?: string;
  narration?: string;
  visualElements: string[];
}

export interface Script {
  panels: Panel[];
  style: string;
}

export interface ScriptGenerationResult {
  script: Script;
  success: boolean;
  error?: string;
}
