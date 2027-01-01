
// ===============================
// 1. 取得 HTML 元素
// ===============================

const referenceStringInput =
    document.getElementById("referenceString");

const frameCountInput =
    document.getElementById("frameCount");

const startBtn =
    document.getElementById("startBtn");

const resetBtn =
    document.getElementById("resetBtn");

const nextStepBtn =
    document.getElementById("nextStepBtn");

const currentPosition =
    document.getElementById("currentPosition");

const currentPage =
    document.getElementById("currentPage");

const currentResult =
    document.getElementById("currentResult");

const frameDisplay =
    document.getElementById("frameDisplay");

const resultTable =
    document.getElementById("resultTable");

const pageHits =
    document.getElementById("pageHits");

const pageFaults =
    document.getElementById("pageFaults");

const hitRate =
    document.getElementById("hitRate");

const faultRate =
    document.getElementById("faultRate");

// FIFO 與 LRU 比較區塊
const compareBtn = document.getElementById("compareBtn");

const compareFIFOHits = document.getElementById("compareFIFOHits");
const compareLRUHits = document.getElementById("compareLRUHits");

const compareFIFOFaults = document.getElementById("compareFIFOFaults");
const compareLRUFaults = document.getElementById("compareLRUFaults");

const compareFIFOHitRate = document.getElementById("compareFIFOHitRate");
const compareLRUHitRate = document.getElementById("compareLRUHitRate");

const compareFIFOFaultRate = document.getElementById("compareFIFOFaultRate");
const compareLRUFaultRate = document.getElementById("compareLRUFaultRate");

const comparisonResult = document.getElementById("comparisonResult");


// ===============================
// 2. 初始化變數
// ===============================

// 儲存使用者輸入的參考字串
let referencePages = [];

// 儲存頁框數量
let frameCount = 3;

// 儲存目前頁框內容
let frames = [];

// 目前執行到第幾個步驟
let currentStep = 0;

// Page Hit 次數
let hitCount = 0;

// Page Fault 次數
let faultCount = 0;

// 儲存 FIFO / LRU 執行模式
let selectedAlgorithm = "FIFO";

// 是否正在模擬
let isRunning = false;


// ===============================
// 3. 取得使用者選擇的演算法
// ===============================

function getSelectedAlgorithm() {

    const selected = document.querySelector(
        'input[name="algorithm"]:checked'
    );

    return selected ? selected.value : "FIFO";
}


// ===============================
// 4. 重設模擬器
// ===============================

function resetSimulation() {

    referencePages = [];
    frames = [];
    lruOrder = [];
    currentStep = 0;
    hitCount = 0;
    faultCount = 0;
    isRunning = false;

    currentPosition.textContent = "0 / 0";
    currentPage.textContent = "-";
    currentResult.textContent = "等待執行";

    frameDisplay.textContent = "尚未開始模擬。";

    resultTable.innerHTML = "";

    pageHits.textContent = "0";
    pageFaults.textContent = "0";
    hitRate.textContent = "0%";
    faultRate.textContent = "0%";

    nextStepBtn.disabled = true;
    startBtn.disabled = false;
}


// ===============================
// 5. 讀取使用者輸入
// ===============================

function readInput() {

    // 讀取 Reference String
    const input = referenceStringInput.value.trim();

    // 將逗號分隔的字串轉成數字陣列
    referencePages = input.split(",").map(function(page) {
        return Number(page.trim());
    });

    // 讀取 Frame 數量
    frameCount = Number(frameCountInput.value);

    // 檢查輸入是否正確
    if (
        input === "" ||
        referencePages.some(function(page) {
            return !Number.isInteger(page) || page < 0;
        })
    ) {
        alert("請輸入正確的 Reference String！");
        return false;
    }

    if (
        !Number.isInteger(frameCount) ||
        frameCount < 1 ||
        frameCount > 10
    ) {
        alert("Frame 數量必須介於 1 到 10！");
        return false;
    }

    return true;
}


// ===============================
// 6. 綁定重設按鈕
// ===============================

resetBtn.addEventListener("click", resetSimulation);



// ===============================
// 7. FIFO 演算法
// ===============================

function executeFIFO(page) {

    // 判斷頁面是否已經存在 Frame
    if (frames.includes(page)) {

        // 已存在，代表 Page Hit
        hitCount++;

        return "Hit";
    }

    // 不存在，代表 Page Fault
    faultCount++;

    // 如果 Frame 還有空位
    if (frames.length < frameCount) {

        // 直接放入頁面
        frames.push(page);

    } else {

        // 移除最早進入的頁面
        frames.shift();

        // 放入新頁面
        frames.push(page);
    }

    return "Fault";
}



// ===============================
// 8. LRU 演算法（正確版本）
// ===============================

// 記錄頁面最近使用順序
let lruOrder = [];

function executeLRU(page) {

    // 判斷頁面是否已經存在 Frame
    if (frames.includes(page)) {

        hitCount++;

        // 將目前使用的頁面移到最近使用的位置
        lruOrder = lruOrder.filter(function(item) {
            return item !== page;
        });

        lruOrder.push(page);

        return "Hit";
    }

    // Page Fault
    faultCount++;

    // Frame 還有空位
    if (frames.length < frameCount) {

        frames.push(page);

    } else {

        // 找出最久沒有使用的頁面
        const leastRecentlyUsed = lruOrder.shift();

        // 移除該頁面
        frames = frames.filter(function(item) {
            return item !== leastRecentlyUsed;
        });

        // 放入新頁面
        frames.push(page);
    }

    // 將新頁面記錄為最近使用
    lruOrder.push(page);

    return "Fault";
}


// ===============================
// 9. 更新 Frame 顯示
// ===============================

function updateFrameDisplay() {

    frameDisplay.innerHTML = "";

    for (let i = 0; i < frameCount; i++) {

        const frame = document.createElement("div");

        frame.className = "frame";

        const label = document.createElement("span");
        label.textContent = "Frame " + (i + 1);

        const value = document.createElement("strong");

        if (frames[i] !== undefined) {
            value.textContent = frames[i];
        } else {
            value.textContent = "-";
        }

        frame.appendChild(label);
        frame.appendChild(value);

        frameDisplay.appendChild(frame);
    }
}


// ===============================
// 10. 更新統計資料
// ===============================

function updateStatistics() {

    pageHits.textContent = hitCount;

    pageFaults.textContent = faultCount;

    const total = hitCount + faultCount;

    if (total === 0) {
        hitRate.textContent = "0%";
        faultRate.textContent = "0%";
        return;
    }

    const hitPercentage =
        (hitCount / total * 100).toFixed(2);

    const faultPercentage =
        (faultCount / total * 100).toFixed(2);

    hitRate.textContent = hitPercentage + "%";

    faultRate.textContent = faultPercentage + "%";
}


// ===============================
// 11. 新增執行紀錄
// ===============================

function addResultRow(step, page, result) {

    const row = document.createElement("tr");

    const stepCell = document.createElement("td");
    stepCell.textContent = step;

    const pageCell = document.createElement("td");
    pageCell.textContent = page;

    const frameCell = document.createElement("td");

    frameCell.textContent = frames
        .map(function(item) {
            return item;
        })
        .join(", ");

    const resultCell = document.createElement("td");
    resultCell.textContent = result;

    if (result === "Hit") {
        resultCell.className = "hit";
    } else {
        resultCell.className = "fault";
    }

    row.appendChild(stepCell);
    row.appendChild(pageCell);
    row.appendChild(frameCell);
    row.appendChild(resultCell);

    resultTable.appendChild(row);
}


// ===============================
// 12. 執行下一步
// ===============================

function executeNextStep() {

    // 所有頁面都執行完畢
    if (currentStep >= referencePages.length) {

        nextStepBtn.disabled = true;
        currentResult.textContent = "模擬完成";
        isRunning = false;

        return;
    }

    // 取得目前要存取的頁面
    const page = referencePages[currentStep];

    // 執行所選演算法
    let result;

    if (selectedAlgorithm === "FIFO") {
        result = executeFIFO(page);
    } else {
        result = executeLRU(page);
    }

    // 更新目前位置與頁面
    currentPosition.textContent =
        (currentStep + 1) + " / " + referencePages.length;

    currentPage.textContent = page;

    currentResult.textContent = result;

    // 更新畫面
    updateFrameDisplay();

    // 新增執行紀錄
    addResultRow(currentStep + 1, page, result);

    // 更新統計
    updateStatistics();

    // 前進到下一步
    currentStep++;

    // 判斷是否全部完成
    if (currentStep >= referencePages.length) {

        nextStepBtn.disabled = true;

        currentResult.textContent = "模擬完成";

        isRunning = false;
    }
}


// ===============================
// 13. 開始模擬
// ===============================

startBtn.addEventListener("click", function() {

    // 先清除上一輪資料
    resetSimulation();

    // 讀取使用者輸入
    if (!readInput()) {
        return;
    }

    // 取得使用者選擇的演算法
    selectedAlgorithm = getSelectedAlgorithm();

    // 初始化 Frame
    frames = [];

    // 初始化 LRU 使用順序
    lruOrder = [];

    // 初始化統計
    hitCount = 0;
    faultCount = 0;
    currentStep = 0;

    // 開始執行
    isRunning = true;

    // 顯示初始 Frame
    updateFrameDisplay();

    // 更新畫面
    currentPosition.textContent =
        "0 / " + referencePages.length;

    currentPage.textContent = "-";

    currentResult.textContent =
        selectedAlgorithm + " 模式準備完成";

    // 啟用下一步
    nextStepBtn.disabled = false;

    // 停用開始按鈕
    startBtn.disabled = true;

    // 比較 FIFO 與 LRU
function compareAlgorithms() {

    // 取得使用者輸入
    const input = referenceStringInput.value.trim();

    if (input === "") {
        alert("請先輸入 Reference String！");
        return;
    }

    const pages = input.split(",").map(page => Number(page.trim()));
    const capacity = Number(frameCountInput.value);

    // 驗證輸入
    if (
        pages.some(page => !Number.isInteger(page) || page < 0) ||
        !Number.isInteger(capacity) ||
        capacity < 1 ||
        capacity > 10
    ) {
        alert("請確認 Reference String 與 Frame 數量是否正確！");
        return;
    }

    // FIFO 計算
    function calculateFIFO() {
        let frames = [];
        let hits = 0;
        let faults = 0;

        pages.forEach(page => {

            if (frames.includes(page)) {
                hits++;
            } else {
                faults++;

                if (frames.length < capacity) {
                    frames.push(page);
                } else {
                    frames.shift();
                    frames.push(page);
                }
            }
        });

        return { hits, faults };
    }

    // LRU 計算
    function calculateLRU() {
        let frames = [];
        let lruOrder = [];
        let hits = 0;
        let faults = 0;

        pages.forEach(page => {

            if (frames.includes(page)) {
                hits++;

                lruOrder = lruOrder.filter(item => item !== page);
                lruOrder.push(page);

            } else {
                faults++;

                if (frames.length < capacity) {
                    frames.push(page);
                } else {
                    const oldest = lruOrder.shift();

                    frames = frames.filter(item => item !== oldest);
                    frames.push(page);
                }

                lruOrder.push(page);
            }
        });

        return { hits, faults };
    }

    // 執行兩種演算法
    const fifo = calculateFIFO();
    const lru = calculateLRU();

    // 計算百分比
    const total = pages.length;

    const fifoHitRate = (fifo.hits / total * 100).toFixed(2);
    const lruHitRate = (lru.hits / total * 100).toFixed(2);

    const fifoFaultRate = (fifo.faults / total * 100).toFixed(2);
    const lruFaultRate = (lru.faults / total * 100).toFixed(2);

    // 顯示 FIFO 結果
    compareFIFOHits.textContent = fifo.hits;
    compareFIFOFaults.textContent = fifo.faults;
    compareFIFOHitRate.textContent = fifoHitRate + "%";
    compareFIFOFaultRate.textContent = fifoFaultRate + "%";

    // 顯示 LRU 結果
    compareLRUHits.textContent = lru.hits;
    compareLRUFaults.textContent = lru.faults;
    compareLRUHitRate.textContent = lruHitRate + "%";
    compareLRUFaultRate.textContent = lruFaultRate + "%";

    // 顯示比較結論
    if (fifoHitRate > lruHitRate) {
        comparisonResult.textContent = "FIFO 的頁面命中率較高。";
    } else if (lruHitRate > fifoHitRate) {
        comparisonResult.textContent = "LRU 的頁面命中率較高。";
    } else {
        comparisonResult.textContent = "FIFO 與 LRU 的頁面命中率相同。";
    }
}

// 綁定比較按鈕
compareBtn.addEventListener("click", compareAlgorithms);

});


// ===============================
// 14. 綁定下一步按鈕
// ===============================

nextStepBtn.addEventListener("click", executeNextStep);
