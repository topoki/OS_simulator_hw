
/* =========================================
   CPU Scheduling Simulator
   FCFS / SJF / Round Robin
========================================= */


/* =========================================
   1. 全域資料
========================================= */

// 儲存所有程序
let processes = [];

// 程序顏色
const processColors = [
    "#55C7A0",
    "#77B8E8",
    "#E9B86C",
    "#B69AE5",
    "#E88FA4",
    "#72C7C7"
];


/* =========================================
   2. 取得 HTML 元素
========================================= */

const processIdInput = document.getElementById("processId");
const arrivalTimeInput = document.getElementById("arrivalTime");
const burstTimeInput = document.getElementById("burstTime");

const addProcessBtn = document.getElementById("addProcessBtn");
const clearProcessBtn = document.getElementById("clearProcessBtn");
const runBtn = document.getElementById("runBtn");

const processTable = document.getElementById("processTable");
const processCount = document.getElementById("processCount");

const quantumContainer = document.getElementById("quantumContainer");
const timeQuantumInput = document.getElementById("timeQuantum");

const ganttChart = document.getElementById("ganttChart");
const resultTable = document.getElementById("resultTable");

const averageWaitingTime = document.getElementById("averageWaitingTime");
const averageTurnaroundTime = document.getElementById("averageTurnaroundTime");
const totalExecutionTime = document.getElementById("totalExecutionTime");


/* =========================================
   3. 新增程序
========================================= */

function addProcess() {

    // 取得使用者輸入的資料
    const pid = processIdInput.value.trim();
    const arrival = Number(arrivalTimeInput.value);
    const burst = Number(burstTimeInput.value);

    // 檢查輸入是否正確
    if (pid === "") {
        alert("請輸入 Process ID！");
        return;
    }

    if (
        arrivalTimeInput.value.trim() === "" ||
        !Number.isInteger(arrival) ||
        arrival < 0
    ) {
        alert("Arrival Time 必須是大於或等於 0 的整數！");
        return;
    }

    if (
        burstTimeInput.value.trim() === "" ||
        !Number.isInteger(burst) ||
        burst <= 0
    ) {
        alert("Burst Time 必須是大於 0 的整數！");
        return;
    }

    // 檢查 PID 是否重複
    const duplicate = processes.some(
        process => process.pid.toLowerCase() === pid.toLowerCase()
    );

    if (duplicate) {
        alert("Process ID 不可以重複！");
        return;
    }

    // 建立程序物件
    const newProcess = {
        pid: pid,
        arrival: arrival,
        burst: burst
    };

    // 加入程序陣列
    processes.push(newProcess);

    // 更新畫面
    renderProcessTable();

    // 清空 PID，方便輸入下一筆
    processIdInput.value = "";

    // 自動產生下一個建議 PID
    processIdInput.placeholder = "請輸入下一個 ID";

}


/* =========================================
   4. 顯示程序列表
========================================= */

function renderProcessTable() {

    processTable.innerHTML = "";

    processes.forEach((process, index) => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(process.pid)}</td>
            <td>${process.arrival}</td>
            <td>${process.burst}</td>
            <td>
                <button
                    class="delete-button"
                    data-index="${index}"
                >
                    刪除
                </button>
            </td>
        `;

        processTable.appendChild(row);

    });

    // 更新程序數量
    processCount.textContent =
        `目前共有 ${processes.length} 個程序`;

    // 取得所有刪除按鈕
    const deleteButtons =
        document.querySelectorAll(".delete-button");

    // 為每個刪除按鈕設定事件
    deleteButtons.forEach(button => {

        button.addEventListener("click", function () {

            // 取得要刪除的程序索引
            const index = Number(this.dataset.index);

            // 從陣列中刪除該筆程序
            processes.splice(index, 1);

            // 重新顯示程序列表
            renderProcessTable();

        });

    });

}


/* =========================================
   5. HTML 文字安全處理
========================================= */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


/* =========================================
   6. 刪除程序
========================================= */

processTable.addEventListener("click", function(event) {

    if (event.target.classList.contains("delete-button")) {

        const index = Number(event.target.dataset.index);

        processes.splice(index, 1);

        renderProcessTable();

    }

});


/* =========================================
   7. 清空全部程序
========================================= */

clearProcessBtn.addEventListener("click", function() {

    if (processes.length === 0) {
        return;
    }

    if (confirm("確定要刪除全部程序嗎？")) {

        processes = [];

        renderProcessTable();

        resetResults();

    }

});


/* =========================================
   8. FCFS
   First Come First Served
   先到先服務
========================================= */

function FCFS() {

    // 依照抵達時間排序
    const sorted = [...processes].sort((a, b) => {

        return a.arrival - b.arrival ||
               processes.indexOf(a) - processes.indexOf(b);

    });

    let currentTime = 0;

    const gantt = [];
    const results = [];

    sorted.forEach(process => {

        // 如果 CPU 沒有程序可以執行
        if (currentTime < process.arrival) {

            gantt.push({
                pid: "IDLE",
                start: currentTime,
                end: process.arrival
            });

            currentTime = process.arrival;

        }

        // 記錄開始時間
        const startTime = currentTime;

        // 執行完整的 Burst Time
        currentTime += process.burst;

        // 記錄完成時間
        const completion = currentTime;

        // 計算 Turnaround Time
        const turnaround = completion - process.arrival;

        // 計算 Waiting Time
        const waiting = turnaround - process.burst;

        gantt.push({
            pid: process.pid,
            start: startTime,
            end: completion
        });

        results.push({
            pid: process.pid,
            arrival: process.arrival,
            burst: process.burst,
            completion: completion,
            turnaround: turnaround,
            waiting: waiting
        });

    });

    return {
        gantt: gantt,
        results: results,
        totalTime: currentTime
    };

}


/* =========================================
   9. SJF
   Shortest Job First
   非搶先式最短工作優先
========================================= */

function SJF() {

    // 複製程序，避免修改原始資料
    const remaining = processes.map(
        (process, index) => ({
            ...process,
            originalIndex: index
        })
    );

    let currentTime = 0;

    const gantt = [];
    const results = [];

    while (remaining.length > 0) {

        // 找出目前已抵達且尚未執行的程序
        const available = remaining.filter(
            process => process.arrival <= currentTime
        );

        // 如果沒有程序抵達
        if (available.length === 0) {

            // 找出最早抵達的程序
            const nextArrival = Math.min(
                ...remaining.map(process => process.arrival)
            );

            // 記錄 CPU 閒置時間
            gantt.push({
                pid: "IDLE",
                start: currentTime,
                end: nextArrival
            });

            currentTime = nextArrival;

            continue;

        }

        // 從已抵達的程序中選擇 Burst Time 最短者
        available.sort((a, b) => {

            return a.burst - b.burst ||
                   a.arrival - b.arrival ||
                   a.originalIndex - b.originalIndex;

        });

        const selected = available[0];

        // 開始執行
        const startTime = currentTime;

        // SJF 非搶先：一次執行完整個程序
        currentTime += selected.burst;

        const completion = currentTime;

        const turnaround =
            completion - selected.arrival;

        const waiting =
            turnaround - selected.burst;

        gantt.push({
            pid: selected.pid,
            start: startTime,
            end: completion
        });

        results.push({
            pid: selected.pid,
            arrival: selected.arrival,
            burst: selected.burst,
            completion: completion,
            turnaround: turnaround,
            waiting: waiting
        });

        // 移除已完成的程序
        const index = remaining.indexOf(selected);

        remaining.splice(index, 1);

    }

    return {
        gantt: gantt,
        results: results,
        totalTime: currentTime
    };

}


/* =========================================
   10. RR
   Round Robin
   循環輪替排程
========================================= */

function RR(quantum) {

    // 複製程序並記錄剩餘執行時間
    const remaining = processes.map(
        (process, index) => ({
            ...process,
            remaining: process.burst,
            originalIndex: index
        })
    );

    // 依照抵達時間排序
    const sorted = [...remaining].sort((a, b) => {

        return a.arrival - b.arrival ||
               a.originalIndex - b.originalIndex;

    });

    // Ready Queue
    const queue = [];

    const gantt = [];
    const results = [];

    let currentTime = 0;
    let nextIndex = 0;

    while (
        queue.length > 0 ||
        nextIndex < sorted.length
    ) {

        // 如果 Ready Queue 為空
        if (queue.length === 0) {

            // CPU 閒置到下一個程序抵達
            const nextArrival = sorted[nextIndex].arrival;

            if (currentTime < nextArrival) {

                gantt.push({
                    pid: "IDLE",
                    start: currentTime,
                    end: nextArrival
                });

                currentTime = nextArrival;

            }

            // 將已抵達的程序加入 Queue
            while (
                nextIndex < sorted.length &&
                sorted[nextIndex].arrival <= currentTime
            ) {

                queue.push(sorted[nextIndex]);

                nextIndex++;

            }

        }

        // 取出 Queue 第一個程序
        const currentProcess = queue.shift();

        // 記錄開始時間
        const startTime = currentTime;

        // 本次實際執行時間
        const executionTime = Math.min(
            quantum,
            currentProcess.remaining
        );

        // 更新時間
        currentTime += executionTime;

        // 更新剩餘時間
        currentProcess.remaining -= executionTime;

        // 記錄 Gantt Chart
        gantt.push({
            pid: currentProcess.pid,
            start: startTime,
            end: currentTime
        });

        // 將執行期間抵達的程序加入 Ready Queue
        while (
            nextIndex < sorted.length &&
            sorted[nextIndex].arrival <= currentTime
        ) {

            queue.push(sorted[nextIndex]);

            nextIndex++;

        }

        // 如果程序尚未完成，放回 Queue 尾端
        if (currentProcess.remaining > 0) {

            queue.push(currentProcess);

        } else {

            // 程序執行完成
            const completion = currentTime;

            const turnaround =
                completion - currentProcess.arrival;

            const waiting =
                turnaround - currentProcess.burst;

            results.push({
                pid: currentProcess.pid,
                arrival: currentProcess.arrival,
                burst: currentProcess.burst,
                completion: completion,
                turnaround: turnaround,
                waiting: waiting
            });

        }

    }

    return {
        gantt: gantt,
        results: results,
        totalTime: currentTime
    };

}


/* =========================================
   11. 繪製 Gantt Chart
========================================= */

function renderGanttChart(gantt) {

    ganttChart.innerHTML = "";

    // 建立時間軸
    const timeline = document.createElement("div");

    timeline.className = "gantt-timeline";

    gantt.forEach((item, index) => {

        const segment = document.createElement("div");

        segment.className = "gantt-segment";

        // 依照執行時間決定寬度
        const duration = item.end - item.start;

        segment.style.flex = `0 0 ${duration * 55}px`;

        // CPU 閒置區塊
        if (item.pid === "IDLE") {

            segment.classList.add("idle-segment");

        } else {

            const processIndex = processes.findIndex(
                process => process.pid === item.pid
            );

            segment.style.background =
                processColors[
                    processIndex % processColors.length
                ];

        }

        segment.innerHTML = `
            <strong>${escapeHTML(item.pid)}</strong>
            <span>${item.start} - ${item.end}</span>
        `;

        timeline.appendChild(segment);

    });

    ganttChart.appendChild(timeline);

}


/* =========================================
   12. 顯示排程結果
========================================= */

function renderResults(results) {

    resultTable.innerHTML = "";

    // 依照原始程序輸入順序顯示
    const orderedResults = processes.map(process => {

        return results.find(
            result => result.pid === process.pid
        );

    }).filter(Boolean);

    orderedResults.forEach(result => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(result.pid)}</td>
            <td>${result.arrival}</td>
            <td>${result.burst}</td>
            <td>${result.completion}</td>
            <td>${result.turnaround}</td>
            <td>${result.waiting}</td>
        `;

        resultTable.appendChild(row);

    });

    // 計算平均等待時間
    const totalWaiting = results.reduce(
        (sum, result) => sum + result.waiting,
        0
    );

    const avgWaiting =
        totalWaiting / results.length;

    // 計算平均周轉時間
    const totalTurnaround = results.reduce(
        (sum, result) => sum + result.turnaround,
        0
    );

    const avgTurnaround =
        totalTurnaround / results.length;

    averageWaitingTime.textContent =
        avgWaiting.toFixed(2);

    averageTurnaroundTime.textContent =
        avgTurnaround.toFixed(2);

}


/* =========================================
   13. 清除結果
========================================= */

function resetResults() {

    ganttChart.innerHTML = `
        <div class="empty-message">
            請先輸入程序並執行排程
        </div>
    `;

    resultTable.innerHTML = "";

    averageWaitingTime.textContent = "--";

    averageTurnaroundTime.textContent = "--";

    totalExecutionTime.textContent = "--";

}


/* =========================================
   14. 執行排程
========================================= */

function runScheduling() {

    // 檢查是否有程序
    if (processes.length === 0) {

        alert("請至少新增一個程序！");

        return;

    }

    // 取得選擇的演算法
    const selectedAlgorithm = document.querySelector(
        'input[name="algorithm"]:checked'
    ).value;

    let result;

    // 根據使用者選擇執行演算法
    if (selectedAlgorithm === "FCFS") {

        result = FCFS();

    } else if (selectedAlgorithm === "SJF") {

        result = SJF();

    } else if (selectedAlgorithm === "RR") {

        const quantum = Number(timeQuantumInput.value);

        if (
            timeQuantumInput.value.trim() === "" ||
            !Number.isInteger(quantum) ||
            quantum <= 0
        ) {

            alert("Time Quantum 必須是大於 0 的整數！");

            return;

        }

        result = RR(quantum);

    }

    // 顯示 Gantt Chart
    renderGanttChart(result.gantt);

    // 顯示計算結果
    renderResults(result.results);

    // 顯示總執行時間（從時間 0 到最後完成）
    totalExecutionTime.textContent =
        result.totalTime;

}


/* =========================================
   15. 切換 RR 設定顯示
========================================= */

function updateQuantumVisibility() {

    const selectedAlgorithm = document.querySelector(
        'input[name="algorithm"]:checked'
    ).value;

    if (selectedAlgorithm === "RR") {

        quantumContainer.style.display = "flex";

    } else {

        quantumContainer.style.display = "none";

    }

}


/* =========================================
   16. 綁定按鈕事件
========================================= */

// 新增程序
addProcessBtn.addEventListener("click", addProcess);

// 執行排程
runBtn.addEventListener("click", runScheduling);

// 切換演算法
document.querySelectorAll(
    'input[name="algorithm"]'
).forEach(radio => {

    radio.addEventListener(
        "change",
        updateQuantumVisibility
    );

});


/* =========================================
   17. 初始化
========================================= */

// 預設隱藏 Time Quantum
updateQuantumVisibility();

// 初始化程序列表
renderProcessTable();

// 初始化結果
resetResults();

// 清空所有行程
clearProcessBtn.addEventListener("click", function () {
    if (processes.length === 0) {
        alert("目前沒有行程可以清空！");
        return;
    }

    const confirmClear = confirm("確定要清空所有行程嗎？");

    if (confirmClear) {
        processes = [];
        renderProcessTable();
    }
});