export const CODE_BASIC = `// 基本嵌套循环演示
for (int i = 0; i < 3; ++i) { 
    for (int j = 0; j < 2; ++j) {
        cout << "i: " << i << ", j: " << j << endl;
    }
}`;

export const CODE_MULTIPLICATION = `// 打印九九乘法表
for (int i = 1; i <= 9; ++i) { 
    for (int j = 1; j <= i; ++j) {
        cout << j << "*" << i << "=" << i * j << " ";
    }
    cout << endl; 
}`;

export const CODE_STARS = `// 打印直角三角形
int rows = 5;
for (int i = 1; i <= rows; ++i) {
    for (int j = 1; j <= i; ++j) {
        cout << "*";
    }
    cout << endl;
}`;

export const CODE_NARCISSISTIC = `// 查找水仙花数 (演示范围: 150-154)
for (int i = 150; i <= 154; ++i) {
    int h = i / 100;       // 百位
    int t = (i / 10) % 10; // 十位
    int u = i % 10;        // 个位
    
    int sum = h*h*h + t*t*t + u*u*u;
    
    if (sum == i) {
        cout << i << " 是水仙花数" << endl;
    }
}`;

export const CODE_2D_ARRAY = `// 2D数组遍历与内存演示
int arr[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
for (int i = 0; i < 3; ++i) {
    for (int j = 0; j < 3; ++j) {
        cout << arr[i][j] << " ";
    }
    cout << endl;
}`;
