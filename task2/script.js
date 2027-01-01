
// ==============================
// 取得 HTML 元素
// ==============================

const counterValue = document.getElementById("counterValue");

const temp1 = document.getElementById("temp1");
const temp2 = document.getElementById("temp2");

const status1 = document.getElementById("status1");
const status2 = document.getElementById("status2");

const executionLog = document.getElementById("executionLog");
const resultText = document.getElementById("resultText");

const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const nextStepBtn = document.getElementById("nextStepBtn");


// ==============================
// 模擬器基本資料
// ==============================

// 共享變數
let counter = 0;

// 兩個 Thread 的暫存值
let thread1Temp = null;
let thread2Temp = null;

// 目前執行到第幾個步驟
let currentStep = 0;

// 儲存執行步驟
let steps = [];

// 是否正在執行模擬
let isRunning = false;


// ==============================
// 更新畫面
// ==============================

function updateDisplay() {

    counterValue.textContent = counter;

    temp1.textContent =
        thread1Temp === null ? "-" : thread1Temp;

    temp2.textContent =
        thread2Temp === null ? "-" : thread2Temp;

}


// ==============================
// 重設模擬器
// ==============================

function resetSimulation() {

    counter = 0;

    thread1Temp = null;
    thread2Temp = null;

    currentStep = 0;
    steps = [];

    isRunning = false;

    status1.textContent = "等待中";
    status2.textContent = "等待中";

    executionLog.textContent = "尚未開始模擬。";

    resultText.textContent = "等待執行...";

    nextStepBtn.disabled = true;
    startBtn.disabled = false;

    updateDisplay();

}


// ==============================
// 綁定重設按鈕
// ==============================

resetBtn.addEventListener("click", resetSimulation);


// ==============================
// 建立 No Lock 執行流程
// ==============================

function createNoLockSteps() {

    return [
        {
            thread: 1,
            operation: "LOAD",
            description: "Thread 1 從 counter 讀取資料"
        },
        {
            thread: 2,
            operation: "LOAD",
            description: "Thread 2 從 counter 讀取資料"
        },
        {
            thread: 1,
            operation: "ADD",
            description: "Thread 1 將暫存值加 1"
        },
        {
            thread: 2,
            operation: "ADD",
            description: "Thread 2 將暫存值加 1"
        },
        {
            thread: 1,
            operation: "STORE",
            description: "Thread 1 將資料寫回 counter"
        },
        {
            thread: 2,
            operation: "STORE",
            description: "Thread 2 將資料寫回 counter"
        }
    ];

}


// ==============================
// 執行下一個步驟
// ==============================

function executeNextStep() {

    if (currentStep >= steps.length) {
        return;
    }

    const step = steps[currentStep];

    let threadTemp;

    if (step.thread === 1) {
        threadTemp = thread1Temp;
    } else {
        threadTemp = thread2Temp;
    }

    // LOAD：讀取共享變數
    if (step.operation === "LOAD") {

        if (step.thread === 1) {
            thread1Temp = counter;
            status1.textContent = "LOAD 完成";
        } else {
            thread2Temp = counter;
            status2.textContent = "LOAD 完成";
        }

    }

    // ADD：暫存值加 1
    else if (step.operation === "ADD") {

        if (step.thread === 1) {
            thread1Temp++;
            status1.textContent = "ADD 完成";
        } else {
            thread2Temp++;
            status2.textContent = "ADD 完成";
        }

    }

    // STORE：寫回共享變數
    else if (step.operation === "STORE") {

        if (step.thread === 1) {
            counter = thread1Temp;
            status1.textContent = "STORE 完成";
        } else {
            counter = thread2Temp;
            status2.textContent = "STORE 完成";
        }

    }


// LOCK：取得互斥鎖
else if (step.operation === "LOCK") {

    if (step.thread === 1) {
        status1.textContent = "已取得 Mutex 鎖";
    } else {
        status2.textContent = "已取得 Mutex 鎖";
    }

}

// UNLOCK：釋放互斥鎖
else if (step.operation === "UNLOCK") {

    if (step.thread === 1) {
        status1.textContent = "已釋放 Mutex 鎖";
    } else {
        status2.textContent = "已釋放 Mutex 鎖";
    }

}


    // 更新畫面
    updateDisplay();

    // 顯示執行紀錄
    executionLog.textContent +=
        `\n${currentStep + 1}. ${step.description}` +
        `\n操作：${step.operation}` +
        `\nCounter：${counter}`;

    currentStep++;

    // 判斷是否執行完畢
    if (currentStep >= steps.length) {

        isRunning = false;

        nextStepBtn.disabled = true;

        startBtn.disabled = false;

        resultText.textContent =
            `模擬完成！最終 Counter = ${counter}`;

    }

}


// ==============================
// 開始模擬
// ==============================

startBtn.addEventListener("click", function () {

    resetSimulation();

    const selectedMode =
    document.querySelector('input[name="mode"]:checked').value;

if (selectedMode === "mutex") {
    steps = createMutexSteps();
} else {
    steps = createNoLockSteps();
}

    isRunning = true;

    startBtn.disabled = true;

    nextStepBtn.disabled = false;

    executionLog.textContent =
    selectedMode === "mutex"
        ? "Mutex Lock 模式開始執行："
        : "No Lock 模式開始執行：";

});


// 下一步按鈕
nextStepBtn.addEventListener("click", executeNextStep);


// ==============================
// 建立 Mutex Lock 執行流程
// ==============================

function createMutexSteps() {

    return [
        {
            thread: 1,
            operation: "LOCK",
            description: "Thread 1 取得 Mutex 鎖"
        },
        {
            thread: 1,
            operation: "LOAD",
            description: "Thread 1 讀取 counter"
        },
        {
            thread: 1,
            operation: "ADD",
            description: "Thread 1 將暫存值加 1"
        },
        {
            thread: 1,
            operation: "STORE",
            description: "Thread 1 寫回 counter"
        },
        {
            thread: 1,
            operation: "UNLOCK",
            description: "Thread 1 釋放 Mutex 鎖"
        },
        {
            thread: 2,
            operation: "LOCK",
            description: "Thread 2 取得 Mutex 鎖"
        },
        {
            thread: 2,
            operation: "LOAD",
            description: "Thread 2 讀取 counter"
        },
        {
            thread: 2,
            operation: "ADD",
            description: "Thread 2 將暫存值加 1"
        },
        {
            thread: 2,
            operation: "STORE",
            description: "Thread 2 寫回 counter"
        },
        {
            thread: 2,
            operation: "UNLOCK",
            description: "Thread 2 釋放 Mutex 鎖"
        }
    ];

}
