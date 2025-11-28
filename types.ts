export interface VariableState {
  name: string;
  value: string | number;
  type: 'int' | 'string' | 'bool' | 'array';
  description?: string;
  highlight?: boolean; // If true, visualizer emphasizes this change
}

export interface ArrayMemoryItem {
  address: string;
  index: string; // e.g., "[0][1]"
  value: number | null;
  isAccessing: boolean; // Is the loop currently looking at this?
}

export interface SimulationFrame {
  lineId: number; // The line of code currently executing
  variables: VariableState[];
  output: string[]; // Console output lines
  memoryGrid?: {
    rows: number;
    cols: number;
    data: ArrayMemoryItem[];
  };
  explanation: string; // Brief text explaining what happened
}

export interface ExampleScenario {
  id: string;
  title: string;
  description: string;
  code: string;
  generateFrames: (code: string) => SimulationFrame[];
}