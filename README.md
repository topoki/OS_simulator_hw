# OS_simulator
# 作業系統互動式模擬器

## 專案展示網址
https://你的GitHub帳號.github.io/你的Repository名稱/](https://topoki.github.io/OS_simulator_hw/)

## 一、專案介紹

本專案是一個以HTML、CSS、JavaScript開發的作業系統互動式模擬器，主要目的是透過網頁操作將作業系統課程中較抽象的概念轉換成視覺化的模擬過程。
包含三個主要單元，分別為 CPU Scheduling（CPU 排程）、Process Synchronization（行程同步）以及 Page Replacement（頁面置換）。
使用者可以自行輸入測試資料，選擇不同演算法，並透過逐步執行的方式觀察每個步驟的變化，進一步理解各種演算法的運作原理與差異。

### 使用技術

- HTML：建立網頁結構。
- CSS：設計網頁介面與視覺效果。
- JavaScript：實作演算法與互動功能。
- GitHub：版本控制與專案管理。
- GitHub Pages：部署網頁模擬器。
- Live Server： 實時觀察網頁狀態

## 二、專案功能

### Task 1：CPU Scheduling（CPU 排程）

實作三種 CPU 排程演算法：

- FCFS（First Come First Served）
- SJF（Shortest Job First，Non-preemptive）
- RR（Round Robin）

主要功能：
- 自訂Process的Arrival Time與Burst Time。
- 新增及刪除Process。
- 自訂Round Robin的Time Quantum。
- 顯示Gantt Chart（甘特圖）。
- 計算Average Waiting Time（平均等待時間）。
- 計算Average Turnaround Time（平均周轉時間）。

### Task 2：Process Synchronization（行程同步）

模擬兩個 Thread 同時存取共享變數時可能發生的問題。

主要功能：
- 建立Thread 1與Thread 2。
- 顯示共享Counter的數值。
- 顯示各Thread暫存值。
- 支援No Lock與Mutex兩種模式。
- 透過LOAD、ADD、STORE等步驟觀察執行過程。
- 模擬Lost Update問題。
- 比較有無Mutex保護時的執行結果。

### Task 3：Page Replacement（頁面置換）

實作兩種頁面置換演算法：
- FIFO（First In First Out）
- LRU（Least Recently Used）

主要功能：
- 自訂Reference String。
- 自訂Frame數量。
- 逐步執行頁面置換過程。
- 顯示每個步驟的Frame狀態。
- 統計Page Hit與Page Fault。
- 計算Hit Rate與Fault Rate。
- 比較FIFO與LRU的執行結果。

## 三、操作說明

### 1. 開啟專案

可以直接透過 GitHub Pages 網址進入首頁，或下載專案後使用瀏覽器開啟根目錄的 `index.html`。

### 2. 使用 Task 1：CPU Scheduling

1. 進入 CPU Scheduling 頁面。
2. 輸入 Process ID、Arrival Time 與 Burst Time。
3. 按下新增按鈕，加入要執行的 Process。
4. 選擇 FCFS、SJF 或 RR。
5. 若選擇 RR，需設定 Time Quantum。
6. 按下執行按鈕，觀察甘特圖與統計結果。

### 3. 使用 Task 2：Process Synchronization

1. 進入 Process Synchronization 頁面。
2. 選擇 No Lock 或 Mutex 模式。
3. 按下開始按鈕。
4. 按下下一步，逐步觀察兩個 Thread 的執行過程。
5. 比較兩種模式下 Counter 的最終結果。

### 4. 使用 Task 3：Page Replacement

1. 進入 Page Replacement 頁面。
2. 輸入 Reference String，例如 `1, 2, 3, 1, 4, 2`。
3. 設定 Frame 數量，例如 `3`。
4. 選擇 FIFO 或 LRU。
5. 按下開始模擬，再按下一步觀察頁面置換過程。
6. 查看 Page Hit、Page Fault、Hit Rate 與 Fault Rate。
7. 按下比較 FIFO 與 LRU，觀察兩種演算法的效能差異。


## 四、測試紀錄與結果

本專案針對三個模擬器進行測試，透過不同輸入資料確認各項演算法與互動功能是否能正常運作。

### Task 1：CPU Scheduling 測試

#### 測試資料一

| Process | Arrival Time | Burst Time |
|---|---:|---:|
| P1 | 0 | 5 |
| P2 | 1 | 3 |
| P3 | 2 | 1 |

測試結果：

| 演算法 | Average Waiting Time |
|---|---:|
| FCFS | 3.33 |
| SJF | 2.67 |
| RR（Quantum = 2） | 3.33 |

結果分析：

在此組測試中，SJF 的平均等待時間最低，因為它會優先執行目前已到達且 Burst Time 較短的 Process。

#### 測試資料二

| Process | Arrival Time | Burst Time |
|---|---:|---:|
| P1 | 2 | 3 |
| P2 | 5 | 2 |
| P3 | 5 | 1 |

測試結果：

| 演算法 | Average Waiting Time |
|---|---:|
| FCFS | 0.67 |
| SJF | 0.33 |
| RR（Quantum = 2） | 0.67 |

結果分析：

此組測試包含 CPU 閒置時間，可以觀察不同 Process 到達時間對排程結果的影響。測試結果中 SJF 的平均等待時間最低。

### Task 2：Process Synchronization 測試

#### 測試資料一：No Lock

| 項目 | 數值 |
|---|---:|
| 初始 Counter | 0 |
| Thread 數量 | 2 |
| 最終 Counter | 1 |

結果分析：

在沒有 Mutex 保護的情況下，兩個 Thread 可能同時讀取相同的共享變數數值，並各自進行加一操作。當其中一個 Thread 寫入結果後，另一個 Thread 再寫入自己的結果，便可能覆蓋前一次更新，產生 Lost Update 問題。

#### 測試資料二：Mutex

| 項目 | 數值 |
|---|---:|
| 初始 Counter | 0 |
| Thread 數量 | 2 |
| 最終 Counter | 2 |

結果分析：

使用 Mutex 鎖定共享資源後，兩個 Thread 必須依序執行操作，避免同時修改共享變數，因此最終 Counter 能正確增加至 2。

### Task 3：Page Replacement 測試

#### 測試資料一

- Reference String：`1, 2, 3, 1, 4, 2`
- Frame 數量：3

測試結果：

| 比較項目 | FIFO | LRU |
|---|---:|---:|
| Page Hit | 2 | 1 |
| Page Fault | 4 | 5 |
| Hit Rate | 33.33% | 16.67% |
| Fault Rate | 66.67% | 83.33% |

結果分析：

在此組測試中，FIFO 的 Page Hit 為 2 次，而 LRU 為 1 次，因此 FIFO 的命中率較高。

#### 測試資料二

- Reference String：`1, 2, 3, 4, 1, 2, 5`
- Frame 數量：3

測試結果：

| 比較項目 | FIFO | LRU |
|---|---:|---:|
| Page Hit | 0 | 0 |
| Page Fault | 7 | 7 |
| Hit Rate | 0.00% | 0.00% |
| Fault Rate | 100.00% | 100.00% |

結果分析：

在此組測試中，兩種演算法都沒有發生 Page Hit，因為需要再次使用的頁面在被使用前已經遭到置換，因此兩者的 Page Fault 數量相同。

### 測試總結

透過以上測試，可以確認三個模擬器皆能根據使用者輸入執行對應的演算法，並正確顯示執行過程與統計結果。

不同演算法在不同測試資料下可能產生不同結果，因此透過互動式模擬，可以更清楚地理解各演算法的特性與差異。


## 七、AI 使用說明

### 使用工具

- AI 工具：ChatGPT
- 開發工具：Visual Studio Code
- 程式語言：HTML、CSS、JavaScript

### AI 協助內容

本專案在開發過程中使用 ChatGPT 作為學習與程式開發的輔助工具，主要協助以下項目：

1. 協助規劃網頁架構與 HTML、CSS、JavaScript 的程式設計。
3. 協助實作 FCFS、SJF、RR、FIFO 與 LRU 等演算法。
4. 協助設計逐步執行功能及統計結果的顯示方式。
5. 協助檢查程式錯誤、分析測試結果與改善使用者介面。


## 八、參考資料

1. 作業系統課程教材與課堂講義。
2. MDN Web Docs：https://developer.mozilla.org/
3. JavaScript Guide：https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide
4. GitHub Docs：https://docs.github.com/
5. ChatGPT：https://chatgpt.com/
