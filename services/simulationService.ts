import { SimulationFrame, VariableState, ArrayMemoryItem, ExampleScenario } from '../types';
import { CODE_BASIC, CODE_MULTIPLICATION, CODE_STARS, CODE_NARCISSISTIC, CODE_2D_ARRAY } from '../constants';

// Helper to create basic memory addresses
const addr = (base: number, offset: number) => `0x${(base + offset * 4).toString(16).toUpperCase()}`;

// Helper to find line number dynamically based on content
const findLine = (lines: string[], contentInfo: string): number => {
    const idx = lines.findIndex(line => line.includes(contentInfo));
    return idx !== -1 ? idx + 1 : 0;
};

// Helper to extract loop limit from code "i < 3" or "i <= rows"
const parseLoopLimit = (code: string, regex: RegExp, defaultVal: number): number => {
    const match = code.match(regex);
    return match ? parseInt(match[1]) : defaultVal;
};

export const generateBasicFrames = (code: string): SimulationFrame[] => {
  const frames: SimulationFrame[] = [];
  const lines = code.split('\n');
  let output: string[] = [];
  
  // Parse dynamic limits
  // Match "i < 3"
  const outerLimit = parseLoopLimit(code, /i\s*<\s*(\d+)/, 3);
  // Match "j < 2"
  const innerLimit = parseLoopLimit(code, /j\s*<\s*(\d+)/, 2);

  // Dynamic Line IDs
  const lineOuterStart = findLine(lines, 'for (int i');
  const lineInnerStart = findLine(lines, 'for (int j');
  const lineOutput = findLine(lines, 'cout <<');

  // Line 1: Loop start
  frames.push({
    lineId: lineOuterStart,
    variables: [{ name: 'i', value: 0, type: 'int', highlight: true }],
    output: [...output],
    explanation: '初始化外层循环变量 i = 0'
  });

  for (let i = 0; i < outerLimit; i++) {
    // Check condition i < outerLimit
    frames.push({
      lineId: lineOuterStart,
      variables: [{ name: 'i', value: i, type: 'int' }],
      output: [...output],
      explanation: `检查 i (${i}) < ${outerLimit}: 成立，进入循环体`
    });

    // Line 2: Inner loop init
    frames.push({
      lineId: lineInnerStart,
      variables: [{ name: 'i', value: i, type: 'int' }, { name: 'j', value: 0, type: 'int', highlight: true }],
      output: [...output],
      explanation: '初始化内层循环变量 j = 0'
    });

    for (let j = 0; j < innerLimit; j++) {
       // Check condition j < innerLimit
       frames.push({
        lineId: lineInnerStart,
        variables: [{ name: 'i', value: i, type: 'int' }, { name: 'j', value: j, type: 'int' }],
        output: [...output],
        explanation: `检查 j (${j}) < ${innerLimit}: 成立，进入内层循环体`
      });

      // Line 3: Output
      output.push(`i: ${i}, j: ${j}`);
      frames.push({
        lineId: lineOutput,
        variables: [{ name: 'i', value: i, type: 'int' }, { name: 'j', value: j, type: 'int' }],
        output: [...output],
        explanation: `执行输出语句`
      });

      // Inner update
      frames.push({
        lineId: lineInnerStart,
        variables: [{ name: 'i', value: i, type: 'int' }, { name: 'j', value: j + 1, type: 'int', highlight: true }],
        output: [...output],
        explanation: '内层循环更新: j++'
      });
    }

    // Inner loop fail check
    frames.push({
        lineId: lineInnerStart,
        variables: [{ name: 'i', value: i, type: 'int' }, { name: 'j', value: innerLimit, type: 'int' }],
        output: [...output],
        explanation: `检查 j (${innerLimit}) < ${innerLimit}: 不成立，退出内层循环`
    });

    // Outer update
    frames.push({
        lineId: lineOuterStart,
        variables: [{ name: 'i', value: i + 1, type: 'int', highlight: true }],
        output: [...output],
        explanation: '外层循环更新: i++'
    });
  }

  // Outer loop fail check
  frames.push({
    lineId: lineOuterStart,
    variables: [{ name: 'i', value: outerLimit, type: 'int' }],
    output: [...output],
    explanation: `检查 i (${outerLimit}) < ${outerLimit}: 不成立，程序结束`
  });

  return frames;
};

export const generateMultiplicationFrames = (code: string): SimulationFrame[] => {
  const frames: SimulationFrame[] = [];
  const lines = code.split('\n');
  let output: string[] = []; 
  let consoleLog: string[] = []; 

  // Parse limit "i <= 9" or "i <= 3"
  const maxI = parseLoopLimit(code, /i\s*<=\s*(\d+)/, 3); // Default to 3 if not found or complex

  // Dynamic Line IDs
  const lineOuter = findLine(lines, 'for (int i');
  const lineInner = findLine(lines, 'for (int j');
  const linePrint = findLine(lines, 'cout << j');
  const lineEndl = findLine(lines, 'cout << endl');

  // Init i
  frames.push({
    lineId: lineOuter,
    variables: [{ name: 'i', value: 1, type: 'int', highlight: true }],
    output: [...consoleLog],
    explanation: '外层循环开始: i = 1'
  });

  for (let i = 1; i <= maxI; i++) {
     frames.push({
        lineId: lineOuter,
        variables: [{ name: 'i', value: i, type: 'int' }],
        output: [...consoleLog, output.join('')],
        explanation: `检查 i (${i}) <= ${maxI}`
      });

      // Init j
      frames.push({
        lineId: lineInner,
        variables: [{ name: 'i', value: i, type: 'int' }, { name: 'j', value: 1, type: 'int', highlight: true }],
        output: [...consoleLog, output.join('')],
        explanation: '内层循环开始: j = 1'
      });

      for(let j=1; j<=i; j++) {
        // Print
        let res = `${j}*${i}=${i*j} `;
        output.push(res);
        
        frames.push({
            lineId: linePrint,
            variables: [
                { name: 'i', value: i, type: 'int' }, 
                { name: 'j', value: j, type: 'int' },
                { name: 'product', value: i*j, type: 'int', description: '计算结果' }
            ],
            output: [...consoleLog, output.join('')],
            explanation: `计算并输出: ${j} * ${i}`
        });

        // Update j
        frames.push({
            lineId: lineInner,
            variables: [{ name: 'i', value: i, type: 'int' }, { name: 'j', value: j+1, type: 'int', highlight: true }],
            output: [...consoleLog, output.join('')],
            explanation: 'j++'
        });
      }

      // Endline
      consoleLog.push(output.join(''));
      output = [];
      frames.push({
        lineId: lineEndl,
        variables: [{ name: 'i', value: i, type: 'int' }],
        output: [...consoleLog],
        explanation: '换行'
      });

      // Update i
      frames.push({
        lineId: lineOuter,
        variables: [{ name: 'i', value: i + 1, type: 'int', highlight: true }],
        output: [...consoleLog],
        explanation: 'i++'
      });
  }
  
  // Final check fail
  frames.push({
    lineId: lineOuter,
    variables: [{ name: 'i', value: maxI + 1, type: 'int' }],
    output: [...consoleLog],
    explanation: `检查 i (${maxI+1}) <= ${maxI}: 假，结束`
  });

  return frames;
};

export const generateStarFrames = (code: string): SimulationFrame[] => {
    const frames: SimulationFrame[] = [];
    const lines = code.split('\n');
    let output: string[] = []; 
    let lineBuffer = "";
    
    // Parse "int rows = 5;"
    const rows = parseLoopLimit(code, /int\s+rows\s*=\s*(\d+)/, 5);

    // Line IDs
    const lineRows = findLine(lines, 'int rows');
    const lineOuter = findLine(lines, 'for (int i');
    const lineInner = findLine(lines, 'for (int j');
    const linePrint = findLine(lines, 'cout << "*"');
    const lineEndl = findLine(lines, 'cout << endl');

    frames.push({ lineId: lineRows, variables: [{name: 'rows', value: rows, type: 'int'}], output: [], explanation: `定义 rows = ${rows}`});

    for(let i=1; i<=rows; i++) {
        frames.push({ lineId: lineOuter, variables: [{name: 'i', value: i, type: 'int', highlight: true}, {name: 'rows', value: rows, type: 'int'}], output: [...output, lineBuffer], explanation: `检查 i (${i}) <= ${rows}`});

        for(let j=1; j<=i; j++) {
            lineBuffer += "*";
            frames.push({
                lineId: linePrint,
                variables: [{name: 'i', value: i, type: 'int'}, {name: 'j', value: j, type: 'int', highlight: true}],
                output: [...output, lineBuffer],
                explanation: `打印星号 (j=${j})`
            });
             frames.push({
                lineId: lineInner,
                variables: [{name: 'i', value: i, type: 'int'}, {name: 'j', value: j+1, type: 'int', highlight: true}],
                output: [...output, lineBuffer],
                explanation: `内层变量 j++`
            });
        }
        
        output.push(lineBuffer);
        lineBuffer = "";
        frames.push({ lineId: lineEndl, variables: [{name: 'i', value: i, type: 'int'}], output: [...output], explanation: '换行'});
        frames.push({ lineId: lineOuter, variables: [{name: 'i', value: i+1, type: 'int', highlight: true}], output: [...output], explanation: '外层变量 i++'});
    }

    // Final exit frame
    frames.push({ 
        lineId: lineOuter, 
        variables: [{name: 'i', value: rows + 1, type: 'int'}, {name: 'rows', value: rows, type: 'int'}], 
        output: [...output], 
        explanation: `检查 i (${rows+1}) <= ${rows}: 假，循环结束`
    });

    return frames;
}

export const generateNarcissisticFrames = (code: string): SimulationFrame[] => {
    const frames: SimulationFrame[] = [];
    const lines = code.split('\n');
    let output: string[] = [];
    
    // Parse range "int i = 150; i <= 154"
    const start = parseLoopLimit(code, /for\s*\(\s*int\s*i\s*=\s*(\d+)/, 150);
    const end = parseLoopLimit(code, /i\s*<=\s*(\d+)/, 154);

    // Line IDs
    const lineLoop = findLine(lines, 'for (int i');
    const lineH = findLine(lines, 'int h =');
    const lineT = findLine(lines, 'int t =');
    const lineU = findLine(lines, 'int u =');
    const lineSum = findLine(lines, 'int sum =');
    const lineIf = findLine(lines, 'if (sum ==');
    const linePrint = findLine(lines, 'cout << i');

    for (let i = start; i <= end; i++) {
        let h = Math.floor(i / 100);
        let t = Math.floor((i / 10) % 10);
        let u = i % 10;
        let sum = Math.pow(h,3) + Math.pow(t,3) + Math.pow(u,3);

        frames.push({
            lineId: lineLoop,
            variables: [{name: 'i', value: i, type: 'int', highlight: true}],
            output: [...output],
            explanation: `检查数字 i = ${i}`
        });

        frames.push({
            lineId: lineH,
            variables: [{name: 'i', value: i, type: 'int'}, {name: 'h', value: h, type: 'int', highlight: true}],
            output: [...output],
            explanation: `分离百位: ${i} / 100 = ${h}`
        });
        
        frames.push({
            lineId: lineT,
            variables: [{name: 'i', value: i, type: 'int'}, {name: 'h', value: h, type: 'int'}, {name: 't', value: t, type: 'int', highlight: true}],
            output: [...output],
            explanation: `分离十位: (${i} / 10) % 10 = ${t}`
        });

        frames.push({
            lineId: lineU,
            variables: [{name: 'i', value: i, type: 'int'}, {name: 'h', value: h, type: 'int'}, {name: 't', value: t, type: 'int'}, {name: 'u', value: u, type: 'int', highlight: true}],
            output: [...output],
            explanation: `分离个位: ${i} % 10 = ${u}`
        });

        frames.push({
            lineId: lineSum,
            variables: [
                {name: 'i', value: i, type: 'int'}, 
                {name: 'sum', value: sum, type: 'int', highlight: true, description: `${h}³+${t}³+${u}³`},
                {name: 'h', value: h, type: 'int'}, {name: 't', value: t, type: 'int'}, {name: 'u', value: u, type: 'int'}
            ],
            output: [...output],
            explanation: `计算立方和: ${h*h*h} + ${t*t*t} + ${u*u*u} = ${sum}`
        });

        frames.push({
            lineId: lineIf,
            variables: [{name: 'i', value: i, type: 'int'}, {name: 'sum', value: sum, type: 'int'}],
            output: [...output],
            explanation: `比较: ${sum} == ${i} ? ${sum === i ? '是' : '否'}`
        });

        if (sum === i) {
             output.push(`${i} 是水仙花数`);
             frames.push({
                lineId: linePrint,
                variables: [{name: 'i', value: i, type: 'int'}, {name: 'sum', value: sum, type: 'int'}],
                output: [...output],
                explanation: `输出结果`
            });
        }
    }
    return frames;
}

export const generateArrayFrames = (code: string): SimulationFrame[] => {
    const frames: SimulationFrame[] = [];
    const lines = code.split('\n');
    let output: string[] = [];
    let lineBuffer = "";

    // Line IDs
    const lineArr = findLine(lines, 'int arr');
    const lineOuter = findLine(lines, 'for (int i');
    const lineInner = findLine(lines, 'for (int j');
    const linePrint = findLine(lines, 'cout << arr');
    const lineEndl = findLine(lines, 'cout << endl');

    // Currently hardcoded to 3x3 array in visualizer logic for simplicity,
    // but parsing could be added if needed.
    const arr = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9]
    ];
    
    // Create initial memory state
    const createMemoryState = (currI: number | null, currJ: number | null): ArrayMemoryItem[] => {
        const mem: ArrayMemoryItem[] = [];
        const baseAddr = 0x7FFF0000;
        for(let r=0; r<3; r++) {
            for(let c=0; c<3; c++) {
                mem.push({
                    address: addr(baseAddr, r*3 + c),
                    index: `[${r}][${c}]`,
                    value: arr[r][c],
                    isAccessing: (currI === r && currJ === c)
                });
            }
        }
        return mem;
    }

    frames.push({
        lineId: lineArr,
        variables: [],
        output: [],
        memoryGrid: { rows: 3, cols: 3, data: createMemoryState(null, null) },
        explanation: '初始化 3x3 二维数组'
    });

    for(let i=0; i<3; i++) {
        frames.push({
            lineId: lineOuter,
            variables: [{name: 'i', value: i, type: 'int', highlight: true}],
            output: [...output, lineBuffer],
            memoryGrid: { rows: 3, cols: 3, data: createMemoryState(null, null) },
            explanation: `外层循环 i=${i} (行)`
        });

        for(let j=0; j<3; j++) {
            frames.push({
                lineId: lineInner,
                variables: [{name: 'i', value: i, type: 'int'}, {name: 'j', value: j, type: 'int', highlight: true}],
                output: [...output, lineBuffer],
                memoryGrid: { rows: 3, cols: 3, data: createMemoryState(null, null) }, // Not accessing yet, just set j
                explanation: `内层循环 j=${j} (列)`
            });

            frames.push({
                lineId: linePrint,
                variables: [{name: 'i', value: i, type: 'int'}, {name: 'j', value: j, type: 'int'}, {name: 'val', value: arr[i][j], type: 'int', description: `arr[${i}][${j}]`} ],
                output: [...output, lineBuffer + `${arr[i][j]} `],
                memoryGrid: { rows: 3, cols: 3, data: createMemoryState(i, j) }, // Accessing now
                explanation: `访问数组 arr[${i}][${j}]`
            });
            lineBuffer += `${arr[i][j]} `;
        }
        
        output.push(lineBuffer);
        lineBuffer = "";
        frames.push({
             lineId: lineEndl,
             variables: [{name: 'i', value: i, type: 'int'}],
             output: [...output],
             memoryGrid: { rows: 3, cols: 3, data: createMemoryState(null, null) },
             explanation: '换行'
        });
    }

    return frames;
}

export const SCENARIOS: Record<string, ExampleScenario> = {
    'basic': { id: 'basic', title: '基本概念', description: '嵌套循环的基本执行流程', code: CODE_BASIC, generateFrames: generateBasicFrames },
    'multiplication': { id: 'multiplication', title: '九九乘法表', description: '经典行列生成算法', code: CODE_MULTIPLICATION, generateFrames: generateMultiplicationFrames },
    'stars': { id: 'stars', title: '星号图案', description: '生成直角三角形', code: CODE_STARS, generateFrames: generateStarFrames },
    'narcissistic': { id: 'narcissistic', title: '水仙花数', description: '数字位分离与算法 (演示: 150-154)', code: CODE_NARCISSISTIC, generateFrames: generateNarcissisticFrames },
    'array': { id: 'array', title: '内存与数组', description: '2D数组遍历与内存地址演示', code: CODE_2D_ARRAY, generateFrames: generateArrayFrames }
};